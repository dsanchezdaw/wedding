import { esAdmin, json } from '../../_lib/auth.js'

export async function onRequestGet({ request, env }) {
  return (await esAdmin(request, env)) ? json({ ok: true }) : json({ error: 'Sin sesión.' }, 401)
}
