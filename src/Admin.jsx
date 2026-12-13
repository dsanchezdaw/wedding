import { useEffect, useState } from 'react'
import { borrarFoto, cerrarSesion, comprobarSesion, iniciarSesion, listarFotos } from './api'

function Login({ alEntrar }) {
  const [usuario, setUsuario] = useState('')
  const [clave, setClave] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function enviar(e) {
    e.preventDefault()
    setEnviando(true)
    setError('')
    try {
      await iniciarSesion(usuario, clave)
      alEntrar()
    } catch (err) {
      setError(err.message)
      setEnviando(false)
    }
  }

  return (
    <form className="cap-login" onSubmit={enviar}>
      <span className="cap-etiqueta">Acceso restringido</span>
      <h1>Cabina de capitanes</h1>
      <label>
        Usuario
        <input value={usuario} onChange={(e) => setUsuario(e.target.value)} autoComplete="username" required />
      </label>
      <label>
        Contraseña
        <input type="password" value={clave} onChange={(e) => setClave(e.target.value)} autoComplete="current-password" required />
      </label>
      {error && <p className="cap-error" role="alert">{error}</p>}
      <button type="submit" className="btn-fotos" disabled={enviando}>
        {enviando ? 'Entrando…' : 'Entrar'}
      </button>
    </form>
  )
}

function Panel({ alSalir }) {
  const [fotos, setFotos] = useState(null)
  const [error, setError] = useState('')
  const [confirmando, setConfirmando] = useState(null)
  const [borrando, setBorrando] = useState(null)

  useEffect(() => {
    listarFotos()
      .then((d) => setFotos(d.fotos))
      .catch((err) => setError(err.message))
  }, [])

  async function eliminar(key) {
    setBorrando(key)
    setError('')
    try {
      await borrarFoto(key)
      setFotos((actuales) => actuales.filter((f) => f.key !== key))
      setConfirmando(null)
    } catch (err) {
      if (err.status === 401) return alSalir()
      setError(err.message)
    }
    setBorrando(null)
  }

  async function salir() {
    await cerrarSesion().catch(() => null)
    alSalir()
  }

  return (
    <div className="cap-panel">
      <header className="cap-cabecera">
        <div>
          <span className="cap-etiqueta">Cabina de capitanes</span>
          <h1>Fotos subidas{fotos && <small> · {fotos.length}</small>}</h1>
        </div>
        <button type="button" className="btn-recuerdos" onClick={salir}>Cerrar sesión</button>
      </header>

      {error && <p className="cap-error" role="alert">{error}</p>}
      {fotos === null && !error && <p className="cap-vacio">Cargando…</p>}
      {fotos?.length === 0 && <p className="cap-vacio">Todavía no hay fotos.</p>}

      <ul className="cap-grid">
        {fotos?.map((f) => (
          <li key={f.key} className="cap-foto">
            {f.tipo?.startsWith('video/') ? (
              <video src={f.url} controls preload="metadata" />
            ) : (
              <a href={f.url} target="_blank" rel="noreferrer">
                <img src={f.url} alt="" loading="lazy" decoding="async" />
              </a>
            )}
            <div className="cap-meta">
              {new Date(f.subida).toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' })}
              {' · '}
              {(f.tamano / 1024 / 1024).toFixed(1)} MB
            </div>
            <div className="cap-acciones">
              <a className="cap-btn" href={`${f.url}?download=1`} download>Descargar</a>
              {confirmando === f.key ? (
                <>
                  <button type="button" className="cap-btn cap-peligro" disabled={borrando === f.key} onClick={() => eliminar(f.key)}>
                    {borrando === f.key ? 'Borrando…' : 'Sí, borrar'}
                  </button>
                  <button type="button" className="cap-btn" onClick={() => setConfirmando(null)}>No</button>
                </>
              ) : (
                <button type="button" className="cap-btn" onClick={() => setConfirmando(f.key)}>Eliminar</button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function Admin() {
  const [fase, setFase] = useState('cargando') // 'cargando' | 'login' | 'panel'

  useEffect(() => {
    document.title = 'Capitanes · Salidas'
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, nofollow'
    document.head.appendChild(meta)
    comprobarSesion()
      .then(() => setFase('panel'))
      .catch(() => setFase('login'))
    return () => meta.remove()
  }, [])

  return (
    <main className="cap">
      {fase === 'login' && <Login alEntrar={() => setFase('panel')} />}
      {fase === 'panel' && <Panel alSalir={() => setFase('login')} />}
    </main>
  )
}
