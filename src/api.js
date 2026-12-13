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

export const borrarFoto = (key) => pedir(`/api/fotos/${key}`, { method: 'DELETE' })

export const comprobarSesion = () => pedir('/api/admin/session')

export const iniciarSesion = (usuario, clave) =>
  pedir('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ usuario, clave }),
  })

export const cerrarSesion = () => pedir('/api/admin/logout', { method: 'POST' })
