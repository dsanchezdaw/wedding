// Utilidades compartidas por las funciones de la API (no es una ruta: no exporta onRequest*).
const enc = new TextEncoder()
const COOKIE = 'captains_sesion'
const DURACION = 60 * 60 * 8 // 8 horas

export const json = (datos, status = 200, headers = {}) =>
  new Response(JSON.stringify(datos), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers },
  })

const b64url = (buf) =>
  btoa(String.fromCharCode(...new Uint8Array(buf)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')

async function firmar(env, datos) {
  const clave = await crypto.subtle.importKey(
    'raw',
    enc.encode(env.SESSION_SECRET),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  return b64url(await crypto.subtle.sign('HMAC', clave, enc.encode(datos)))
}

// Comparación en tiempo constante (se comparan los hashes de ambos textos).
export async function iguales(a, b) {
  const [ha, hb] = await Promise.all([
    crypto.subtle.digest('SHA-256', enc.encode(String(a))),
    crypto.subtle.digest('SHA-256', enc.encode(String(b))),
  ])
  const x = new Uint8Array(ha)
  const y = new Uint8Array(hb)
  let diff = 0
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i]
  return diff === 0
}

export const adminConfigurado = (env) => Boolean(env.ADMIN_USER && env.ADMIN_PASSWORD && env.SESSION_SECRET)

export async function credencialesValidas(env, usuario, clave) {
  const [u, c] = await Promise.all([iguales(usuario, env.ADMIN_USER), iguales(clave, env.ADMIN_PASSWORD)])
  return u && c
}

export async function cookieDeSesion(env, request) {
  const exp = Math.floor(Date.now() / 1000) + DURACION
  const valor = `${exp}.${await firmar(env, String(exp))}`
  const segura = new URL(request.url).protocol === 'https:' ? '; Secure' : ''
  return `${COOKIE}=${valor}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${DURACION}${segura}`
}

export const cookieCaducada = () => `${COOKIE}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0`

export async function esAdmin(request, env) {
  if (!adminConfigurado(env)) return false
  const cookies = request.headers.get('Cookie') || ''
  const valor = cookies
    .split(';')
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${COOKIE}=`))
    ?.slice(COOKIE.length + 1)
  if (!valor) return false
  const [exp, firma] = valor.split('.')
  if (!exp || !firma || Number(exp) < Date.now() / 1000) return false
  return iguales(firma, await firmar(env, exp))
}
