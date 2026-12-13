import { esAdmin, json } from '../../_lib/auth.js'

const KEY_VALIDA = /^[a-z0-9]+-[a-z0-9]+\.(jpg|png|gif|webp|mp4|mov|webm)$/

export async function onRequestGet({ request, env, params }) {
  const key = String(params.key)
  if (!KEY_VALIDA.test(key)) return new Response('No encontrada', { status: 404 })

  const coincidencia = request.headers.get('Range')?.match(/^bytes=(\d+)-(\d*)$|^bytes=-(\d+)$/)
  const objeto = await env.FOTOS.get(key, {
    onlyIf: request.headers,
    range: coincidencia
      ? coincidencia[1]
        ? {
            offset: Number(coincidencia[1]),
            ...(coincidencia[2] ? { length: Number(coincidencia[2]) - Number(coincidencia[1]) + 1 } : {}),
          }
        : { suffix: Number(coincidencia[3]) }
      : undefined,
  })
  if (!objeto) return new Response('No encontrada', { status: 404 })

  const headers = new Headers()
  objeto.writeHttpMetadata(headers)
  headers.set('ETag', objeto.httpEtag)
  headers.set('Cache-Control', 'public, max-age=600')
  headers.set('X-Content-Type-Options', 'nosniff')
  headers.set('Accept-Ranges', 'bytes')
  if (new URL(request.url).searchParams.has('download')) {
    headers.set('Content-Disposition', `attachment; filename="boda-${key}"`)
  }
  // Si el navegador ya tiene la foto (If-None-Match), R2 devuelve el objeto sin cuerpo.
  if (!('body' in objeto)) return new Response(null, { status: 304, headers })
  if (objeto.range) {
    const inicio = objeto.range.offset ?? objeto.size - objeto.range.length
    const fin = inicio + objeto.range.length - 1
    headers.set('Content-Range', `bytes ${inicio}-${fin}/${objeto.size}`)
    headers.set('Content-Length', String(objeto.range.length))
    return new Response(objeto.body, { status: 206, headers })
  }
  headers.set('Content-Length', String(objeto.size))
  return new Response(objeto.body, { headers })
}

export async function onRequestDelete({ request, env, params }) {
  if (!(await esAdmin(request, env))) return json({ error: 'No autorizado.' }, 401)
  const key = String(params.key)
  if (!KEY_VALIDA.test(key)) return json({ error: 'Archivo no válido.' }, 400)
  await env.FOTOS.delete(key)
  return new Response(null, { status: 204 })
}
