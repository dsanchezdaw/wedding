import { json } from '../../_lib/auth.js'

const MAX_BYTES = 25 * 1024 * 1024 // 25 MB por foto

// Se detecta el formato por el contenido real del archivo, no por lo que declare el navegador.
function detectarFormato(b) {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { ext: 'jpg', tipo: 'image/jpeg' }
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return { ext: 'png', tipo: 'image/png' }
  if (b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x38) return { ext: 'gif', tipo: 'image/gif' }
  if (
    b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 &&
    b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50
  ) return { ext: 'webp', tipo: 'image/webp' }
  return null
}

// Lista pública (la usa el carrusel y el panel de administración).
export async function onRequestGet({ env }) {
  const fotos = []
  let cursor
  do {
    const r = await env.FOTOS.list({ limit: 1000, cursor })
    for (const o of r.objects) {
      fotos.push({ key: o.key, url: `/api/fotos/${o.key}`, subida: o.uploaded.toISOString(), tamano: o.size })
    }
    cursor = r.truncated ? r.cursor : undefined
  } while (cursor)
  fotos.sort((a, b) => b.subida.localeCompare(a.subida))
  return json({ fotos })
}

export async function onRequestPost({ request, env }) {
  const form = await request.formData().catch(() => null)
  const archivo = form?.get('foto')
  if (!archivo || typeof archivo === 'string') return json({ error: 'No se ha recibido ninguna foto.' }, 400)
  if (archivo.size > MAX_BYTES) return json({ error: 'La foto pesa demasiado (máximo 25 MB).' }, 413)

  const bytes = await archivo.arrayBuffer()
  const formato = detectarFormato(new Uint8Array(bytes.slice(0, 12)))
  if (!formato) return json({ error: 'Formato no admitido. Usa JPG, PNG, WebP o GIF.' }, 415)

  const key = `${Date.now().toString(36)}-${crypto.randomUUID().slice(0, 8)}.${formato.ext}`
  await env.FOTOS.put(key, bytes, {
    httpMetadata: { contentType: formato.tipo },
    customMetadata: { nombre: String(archivo.name || '').slice(0, 100) },
  })
  return json({ foto: { key, url: `/api/fotos/${key}` } }, 201)
}
