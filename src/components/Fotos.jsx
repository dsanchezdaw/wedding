import { useEffect, useRef, useState } from 'react'
import Flaps from './Flaps'
import { esVideo, subirFoto, subirVideo } from '../api'

function useAhora() {
  const [ahora, setAhora] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setAhora(Date.now()), 30000)
    return () => clearInterval(id)
  }, [])
  return ahora
}

const formatear = (fecha, opciones) => new Date(fecha).toLocaleDateString('es-ES', opciones)

function IconoCamara() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M9 3 7.2 5H4a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3.2L15 3H9Zm3 5.5A4.5 4.5 0 1 1 12 17.5a4.5 4.5 0 0 1 0-9Zm0 2A2.5 2.5 0 1 0 12 15.5a2.5 2.5 0 0 0 0-5Z" />
    </svg>
  )
}

function IconoDescarga() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M11 3h2v9.2l3.3-3.3 1.4 1.4L12 16.1l-5.7-5.8 1.4-1.4L11 12.2V3ZM4 18h16v3H4v-3Z" />
    </svg>
  )
}

export default function Fotos({ fotos, onSubidas }) {
  const ahora = useAhora()
  const inputRef = useRef(null)
  const [estado, setEstado] = useState(null) // { tipo: 'subiendo' | 'ok' | 'error', texto }

  // Desde estas fechas (00:00, hora local) se activan los botones
  const abierto = ahora >= new Date(fotos.desde).getTime()
  const recuerdosAbierto = ahora >= new Date(fotos.recuerdos.desde).getTime()
  const subiendo = estado?.tipo === 'subiendo'

  async function alElegir(e) {
    const archivos = [...e.target.files]
    e.target.value = ''
    if (!archivos.length) return

    let subidas = 0
    const errores = []
    for (let i = 0; i < archivos.length; i++) {
      const archivo = archivos[i]
      const video = esVideo(archivo)
      const nombre = video ? 'vídeo' : 'foto'
      try {
        setEstado({ tipo: 'subiendo', texto: `Subiendo ${nombre} ${i + 1} de ${archivos.length}…` })
        if (video) {
          await subirVideo(archivo, (porcentaje) => {
            setEstado({ tipo: 'subiendo', texto: `Subiendo ${nombre} ${i + 1} de ${archivos.length} (${porcentaje} %)…` })
          })
        } else {
          await subirFoto(archivo)
        }
        subidas++
      } catch (err) {
        errores.push(err.message)
      }
    }
    if (subidas) onSubidas()

    if (!errores.length) {
      setEstado({
        tipo: 'ok',
        texto: subidas === 1 ? '¡Archivo subido! Gracias por compartirlo.' : `¡${subidas} archivos subidos! Gracias por compartirlos.`,
      })
    } else if (subidas) {
      setEstado({ tipo: 'error', texto: `Se han subido ${subidas}, pero ${errores.length} han fallado: ${errores[0]}` })
    } else {
      setEstado({ tipo: 'error', texto: errores[0] })
    }
  }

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
            <input
              ref={inputRef}
              type="file"
              accept="image/*,video/mp4,video/quicktime,video/webm"
              multiple
              hidden
              onChange={alElegir}
            />
            <button type="button" className="btn-fotos" disabled={subiendo} onClick={() => inputRef.current.click()}>
              <IconoCamara />
              {subiendo ? 'Subiendo…' : 'Subir fotos y vídeos'}
            </button>
            <p className="fotos-nota">También puedes subir vídeos MP4, MOV o WebM de hasta 250 MB.</p>
            {estado && (
              <p className={`fotos-mensaje fotos-mensaje-${estado.tipo}`} role="status">
                {estado.texto}
              </p>
            )}
          </div>
        ) : (
          <div className="fotos-cuerpo">
            <p className="fotos-texto">{fotos.textoCerrado}</p>
            <p className="fotos-aviso">
              <IconoCamara />
              <span>Se abre el {formatear(fotos.desde, { day: 'numeric', month: 'long', year: 'numeric' })}</span>
            </p>
          </div>
        )}

        <div className="fotos-recuerdos">
          {recuerdosAbierto ? (
            <button
              type="button"
              className="btn-recuerdos"
              onClick={() => fotos.recuerdos.url && window.open(fotos.recuerdos.url, '_blank', 'noopener')}
            >
              <IconoDescarga />
              Descargar recuerdos
            </button>
          ) : (
            <p className="fotos-nota">
              A partir del {formatear(fotos.recuerdos.desde, { day: 'numeric', month: 'long' })} podréis pasar a recoger los recuerdos.
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
