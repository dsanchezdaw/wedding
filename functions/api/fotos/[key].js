import { esAdmin, json } from '../../_lib/auth.js'

const KEY_VALIDA = /^[a-z0-9]+-[a-z0-9]+\.(jpg|png|gif|webp)$/

export async function onRequestGet({ request, env, params }) {
  const key = String(params.key)
  if (!KEY_VALIDA.test(key)) return new Response('No encontrada', { status: 404 })

  const objeto = await env.FOTOS.get(key, { onlyIf: request.headers })
  if (!objeto) return new Response('No encontrada', { status: 404 })

  const headers = new Headers()
  objeto.writeHttpMetadata(headers)
  headers.set('ETag', objeto.httpEtag)
  headers.set('Cache-Control', 'public, max-age=600')
  headers.set('X-Content-Type-Options', 'nosniff')
  if (new URL(request.url).searchParams.has('download')) {
    headers.set('Content-Disposition', `attachment; filename="boda-${key}"`)
  }
  // Si el navegador ya tiene la foto (If-None-Match), R2 devuelve el objeto sin cuerpo.
  if (!('body' in objeto)) return new Response(null, { status: 304, headers })
  return new Response(objeto.body, { headers })
}

export async function onRequestDelete({ request, env, params }) {
  if (!(await esAdmin(request, env))) return json({ error: 'No autorizado.' }, 401)
  const key = String(params.key)
  if (!KEY_VALIDA.test(key)) return json({ error: 'Foto no válida.' }, 400)
  await env.FOTOS.delete(key)
  return new Response(null, { status: 204 })
}
