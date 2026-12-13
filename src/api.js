async function pedir(url, opciones) {
  let r
  try {
    r = await fetch(url, opciones)
  } catch {
    throw new Error('Sin conexión. Inténtalo de nuevo.')
  }
  if (!r.ok) {
    const datos = await r.json().catch(() => null)
    const error = new Error(datos?.error || 'Algo ha fallado. Inténtalo de nuevo.')
    error.status = r.status
    throw error
  }
  return r.status === 204 ? null : r.json()
}

export const listarFotos = () => pedir('/api/fotos')

export function subirFoto(archivo) {
  const form = new FormData()
  form.append('foto', archivo)
  return pedir('/api/fotos', { method: 'POST', body: form })
}

const VIDEO_CHUNK_BYTES = 8 * 1024 * 1024
const MAX_VIDEO_BYTES = 250 * 1024 * 1024
const EXTENSIONES_VIDEO = new Set(['mp4', 'mov', 'webm'])

export function esVideo(archivo) {
  return archivo.type.startsWith('video/') || EXTENSIONES_VIDEO.has(archivo.name.split('.').pop()?.toLowerCase())
}

export async function subirVideo(archivo, alProgresar) {
  if (archivo.size > MAX_VIDEO_BYTES) throw new Error('El vídeo pesa demasiado (máximo 250 MB).')

  const { key, uploadId } = await pedir('/api/fotos?accion=iniciar', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nombre: archivo.name, tamano: archivo.size }),
  })
  const partes = []
  const totalPartes = Math.ceil(archivo.size / VIDEO_CHUNK_BYTES)

  try {
    for (let i = 0; i < totalPartes; i++) {
      const params = new URLSearchParams({ accion: 'parte', key, uploadId, numero: String(i + 1) })
      const parte = await pedir(`/api/fotos?${params}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/octet-stream' },
        body: archivo.slice(i * VIDEO_CHUNK_BYTES, (i + 1) * VIDEO_CHUNK_BYTES),
      })
      partes.push(parte)
      alProgresar(Math.round(((i + 1) / totalPartes) * 100))
    }

    const params = new URLSearchParams({ accion: 'finalizar', key, uploadId })
    return await pedir(`/api/fotos?${params}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ partes }),
    })
  } catch (error) {
    const params = new URLSearchParams({ accion: 'cancelar', key, uploadId })
    await pedir(`/api/fotos?${params}`, { method: 'POST' }).catch(() => null)
    throw error
  }
}

export const borrarFoto = (key) => pedir(`/api/fotos/${key}`, { method: 'DELETE' })

export const comprobarSesion = () => pedir('/api/admin/session')

export const iniciarSesion = (usuario, clave) =>
  pedir('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ usuario, clave }),
  })

export const cerrarSesion = () => pedir('/api/admin/logout', { method: 'POST' })
