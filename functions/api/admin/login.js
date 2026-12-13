import { adminConfigurado, cookieDeSesion, credencialesValidas, json } from '../../_lib/auth.js'

export async function onRequestPost({ request, env }) {
  if (!adminConfigurado(env)) {
    return json({ error: 'El acceso de administración no está configurado en el servidor.' }, 500)
  }
  const cuerpo = await request.json().catch(() => ({}))
  const ok = await credencialesValidas(env, cuerpo.usuario ?? '', cuerpo.clave ?? '')
  if (!ok) {
    await new Promise((r) => setTimeout(r, 600)) // frena la fuerza bruta
    return json({ error: 'Usuario o contraseña incorrectos.' }, 401)
  }
  return json({ ok: true }, 200, { 'Set-Cookie': await cookieDeSesion(env, request) })
}
