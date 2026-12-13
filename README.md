# Web de boda · Salidas

React + Vite en el front, y Cloudflare Pages Functions + R2 para las fotos.

## Estructura de la API (`functions/`)

| Ruta | Quién | Qué hace |
|---|---|---|
| `GET /api/fotos` | público | lista las fotos (carrusel y panel) |
| `POST /api/fotos` | público | sube una foto (JPG/PNG/WebP/GIF, máx. 25 MB) o un vídeo MP4/MOV/WebM (máx. 250 MB, por fragmentos) |
| `GET /api/fotos/:key` | público | sirve fotos y vídeos (`?download=1` fuerza descarga; admite rangos para reproducir vídeos) |
| `DELETE /api/fotos/:key` | admin | elimina la foto |
| `POST /api/admin/login` · `logout` · `GET session` | admin | sesión por cookie firmada (8 h) |

El panel de administración está en **`/captains`**.

## Puesta en marcha en Cloudflare

1. **R2**: en el dashboard, R2 → *Create bucket* (por ejemplo `web-boda-fotos`). Deja el bucket privado: las fotos se sirven a través de la API.
2. Pon el nombre de tu bucket en `wrangler.toml` (`bucket_name`).
3. **Pages**: Workers & Pages → *Create* → *Pages* → conecta el repositorio.
   Build command `npm run build`, output directory `dist`.
4. **Secretos** (Settings → Variables and Secrets, o `npx wrangler pages secret put NOMBRE`):
   - `ADMIN_USER`: usuario del panel
   - `ADMIN_PASSWORD`: contraseña (larga)
   - `SESSION_SECRET`: cadena aleatoria larga (`openssl rand -hex 32`)
5. Despliega. El binding `FOTOS` sale de `wrangler.toml`.

## Desarrollo local

```bash
npm install
cp .dev.vars.example .dev.vars   # usuario/clave de prueba
npm run dev:api                  # API + R2 simulado en :8788
npm run dev                      # web en :5173 (proxy de /api -> :8788)
```

## Fechas y textos

Todo está en `src/data.js`, dentro de `fotos`: fecha de apertura de subida (`desde`),
fecha del botón "Descargar recuerdos" (`recuerdos.desde`) y a dónde lleva (`recuerdos.url`).
