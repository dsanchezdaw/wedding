import { useEffect, useState } from 'react'
import Flaps from './Flaps'

function useAhora() {
  const [ahora, setAhora] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setAhora(Date.now()), 30000)
    return () => clearInterval(id)
  }, [])
  return ahora
}

function fechaCorta(fecha) {
  return new Date(fecha)
    .toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })
}

function IconoCamara() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M9 3 7.2 5H4a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3.2L15 3H9Zm3 5.5A4.5 4.5 0 1 1 12 17.5a4.5 4.5 0 0 1 0-9Zm0 2A2.5 2.5 0 1 0 12 15.5a2.5 2.5 0 0 0 0-5Z" />
    </svg>
  )
}

export default function Fotos({ fotos }) {
  const ahora = useAhora()
  // Desde la fecha indicada (a las 00:00, hora local) se muestra el botón
  const abierto = ahora >= new Date(fotos.desde).getTime()

  return (
    <section id="fotos" className="page">
      <h2 className="page-title">Fotos</h2>
      <p className="page-intro">El álbum de todos los viajeros.</p>

      <div className={`fotos ${abierto ? 'fotos-abierto' : 'fotos-cerrado'}`}>
        <div className="fotos-estado">
          <span className="fotos-etiqueta">Estado</span>
          <Flaps text={abierto ? 'ABIERTO' : 'CERRADO'} />
        </div>

        {abierto ? (
          <div className="fotos-cuerpo">
            <p className="fotos-texto">{fotos.textoAbierto}</p>
            <button type="button" className="btn-fotos">
              <IconoCamara />
              Subir fotos
            </button>
          </div>
        ) : (
          <div className="fotos-cuerpo">
            <p className="fotos-texto">{fotos.textoCerrado}</p>
            <p className="fotos-aviso">
              <IconoCamara />
              <span>Se abre el {fechaCorta(fotos.desde)}</span>
            </p>
          </div>
        )}
      </div>
    </section>
  )
}
