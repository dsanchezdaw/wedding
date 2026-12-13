import { json } from '../../_lib/auth.js'

const MAX_FOTO_BYTES = 25 * 1024 * 1024
const MAX_VIDEO_BYTES = 250 * 1024 * 1024
const VIDEO_CHUNK_BYTES = 8 * 1024 * 1024
const MAX_VIDEO_PARTS = Math.ceil(MAX_VIDEO_BYTES / VIDEO_CHUNK_BYTES)
const VIDEO_TYPES = { mp4: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm' }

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

function detectarVideo(b, ext) {
  if (ext === 'webm' && b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3) return true
  if (ext !== 'webm' && b.length >= 12 && b[4] === 0x66 && b[5] === 0x74 && b[6] === 0x79 && b[7] === 0x70) {
    const marca = String.fromCharCode(...b.slice(8, 12))
    return ext === 'mov' ? marca === 'qt  ' : marca !== 'qt  '
  }
  return false
}

function claveVideoValida(key) {
  return /^[a-z0-9]+-[a-z0-9]+\.(mp4|mov|webm)$/.test(key)
}

// Lista pública (la usa el carrusel y el panel de administración).
export async function onRequestGet({ env }) {
  const fotos = []
  let cursor
  do {
    const r = await env.FOTOS.list({ limit: 1000, cursor })
    for (const o of r.objects) {
      const ext = o.key.split('.').pop()
      fotos.push({
        key: o.key,
        url: `/api/fotos/${o.key}`,
        subida: o.uploaded.toISOString(),
        tamano: o.size,
        tipo: o.httpMetadata?.contentType || VIDEO_TYPES[ext] || 'image/*',
      })
    }
    cursor = r.truncated ? r.cursor : undefined
  } while (cursor)
  fotos.sort((a, b) => b.subida.localeCompare(a.subida))
  return json({ fotos })
}

export async function onRequestPost({ request, env }) {
  const accion = new URL(request.url).searchParams.get('accion')
  if (accion) return gestionarVideo({ request, env, accion })

  const form = await request.formData().catch(() => null)
  const archivo = form?.get('foto')
  if (!archivo || typeof archivo === 'string') return json({ error: 'No se ha recibido ninguna foto.' }, 400)
  if (archivo.size > MAX_FOTO_BYTES) return json({ error: 'La foto pesa demasiado (máximo 25 MB).' }, 413)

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

async function gestionarVideo({ request, env, accion }) {
  if (accion === 'iniciar') {
    const datos = await request.json().catch(() => null)
    const nombre = String(datos?.nombre || '')
    const ext = nombre.split('.').pop()?.toLowerCase()
    if (!ext || !VIDEO_TYPES[ext]) return json({ error: 'Formato no admitido. Usa MP4, MOV o WebM.' }, 415)
    if (!Number.isSafeInteger(datos?.tamano) || datos.tamano < 1 || datos.tamano > MAX_VIDEO_BYTES) {
      return json({ error: 'El vídeo debe pesar como máximo 250 MB.' }, 413)
    }

    const key = `${Date.now().toString(36)}-${crypto.randomUUID().slice(0, 8)}.${ext}`
    const upload = await env.FOTOS.createMultipartUpload(key, {
      httpMetadata: { contentType: VIDEO_TYPES[ext] },
      customMetadata: { nombre: nombre.slice(0, 100) },
    })
    return json({ key, uploadId: upload.uploadId }, 201)
  }

  const params = new URL(request.url).searchParams
  const key = params.get('key') || ''
  const uploadId = params.get('uploadId') || ''
  if (!claveVideoValida(key) || !uploadId) return json({ error: 'Subida no válida.' }, 400)
  const upload = env.FOTOS.resumeMultipartUpload(key, uploadId)

  if (accion === 'parte') {
    const numero = Number(params.get('numero'))
    if (!Number.isInteger(numero) || numero < 1 || numero > MAX_VIDEO_PARTS) {
      return json({ error: 'Fragmento no válido.' }, 400)
    }
    const bytes = await request.arrayBuffer()
    if (!bytes.byteLength || bytes.byteLength > VIDEO_CHUNK_BYTES) {
      return json({ error: 'Tamaño de fragmento no válido.' }, 413)
    }
    if (numero === MAX_VIDEO_PARTS && bytes.byteLength > MAX_VIDEO_BYTES - VIDEO_CHUNK_BYTES * (MAX_VIDEO_PARTS - 1)) {
      return json({ error: 'El vídeo pesa demasiado (máximo 250 MB).' }, 413)
    }
    if (numero === 1 && !detectarVideo(new Uint8Array(bytes.slice(0, 12)), key.split('.').pop())) {
      await upload.abort()
      return json({ error: 'El contenido no coincide con un vídeo MP4, MOV o WebM válido.' }, 415)
    }
    const parte = await upload.uploadPart(numero, bytes)
    return json({ partNumber: parte.partNumber, etag: parte.etag })
  }

  if (accion === 'finalizar') {
    const datos = await request.json().catch(() => null)
    const partes = datos?.partes
    if (
      !Array.isArray(partes) ||
      partes.length < 1 ||
      partes.length > MAX_VIDEO_PARTS ||
      partes.some((parte, i) =>
        parte?.partNumber !== i + 1 ||
        typeof parte.etag !== 'string' ||
        !/^[\x21-\x7e]{1,256}$/.test(parte.etag)
      )
    ) return json({ error: 'La lista de fragmentos no es válida.' }, 400)

    const objeto = await upload.complete(partes)
    if (objeto.size > MAX_VIDEO_BYTES) {
      await env.FOTOS.delete(key)
      return json({ error: 'El vídeo pesa demasiado (máximo 250 MB).' }, 413)
    }
    return json({ foto: { key, url: `/api/fotos/${key}` } }, 201)
  }

  if (accion === 'cancelar') {
    await upload.abort()
    return new Response(null, { status: 204 })
  }

  return json({ error: 'Acción no válida.' }, 400)
}
