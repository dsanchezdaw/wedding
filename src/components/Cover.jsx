import { useEffect, useState } from 'react'
import Flaps from './Flaps'

const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
const DESDE = 'CHECK-IN'
const HASTA = 'EMBARCANDO'

const rellena = (t, n) => t.padEnd(n, ' ').split('')

// Las fichas se barajan y se van fijando una a una hasta formar `hasta`.
function useBaraja(activo, desde, hasta) {
  const n = Math.max(desde.length, hasta.length)
  const [chars, setChars] = useState(() => rellena(desde, n))

  useEffect(() => {
    if (!activo) return
    const fin = rellena(hasta, n)
    const t0 = Date.now()
    const id = setInterval(() => {
      const t = Date.now() - t0
      setChars(
        fin.map((c, i) =>
          t > 250 + i * 60 || c === ' ' ? c : ABC[Math.floor(Math.random() * ABC.length)]
        )
      )
      if (t > 250 + n * 60) clearInterval(id)
    }, 70)
    return () => clearInterval(id)
  }, [activo, hasta, n])

  return chars
}

// Portada: panel de salidas. Al pulsar "Embarcar" el estado cambia de ficha en
// ficha y el panel sube como una cortina dejando ver la web.
// fase: 'cerrado' | 'abriendo'
export default function Cover({ novios, fecha, lugar, fase, onOpen }) {
  const d = new Date(fecha)
  const hora = d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
  const dia = d.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })
    .replace(/\./g, '').toUpperCase()
  // Número de vuelo inventado con las iniciales y el día/mes de la celebración
  const vuelo =
    (novios[0][0] + novios[1][0]).toUpperCase() +
    String(d.getDate()).padStart(2, '0') +
    String(d.getMonth() + 1).padStart(2, '0')

  const estado = useBaraja(fase === 'abriendo', DESDE, HASTA)

  return (
    <div className={`stage stage-${fase}`}>
      <div className="stage-cabecera">
        <span>Salidas</span>
        <svg viewBox="0 0 200 200" aria-hidden="true">
          <path d="M100 8 L112 70 L192 112 L192 128 L112 106 L106 170 L132 188 L132 200 L100 192 L68 200 L68 188 L94 170 L88 106 L8 128 L8 112 L88 70 Z" />
        </svg>
      </div>

      <div className="stage-cuerpo">
        <h1 className="grupo grupo-nombres">
          <Flaps text={`${novios[0]} & ${novios[1]}`.toUpperCase()} />
        </h1>

        <dl className="tablero">
          <div className="grupo">
            <dt>Vuelo</dt>
            <dd><Flaps text={vuelo} /></dd>
          </div>
          <div className="grupo">
            <dt>Fecha</dt>
            <dd><Flaps text={dia} /></dd>
          </div>
          <div className="grupo">
            <dt>Hora</dt>
            <dd><Flaps text={hora} /></dd>
          </div>
        </dl>

        <dl className="tablero">
          <div className="grupo">
            <dt>Destino</dt>
            <dd><Flaps text={lugar.toUpperCase()} /></dd>
          </div>
        </dl>

        <dl className="tablero">
          <div className="grupo">
            <dt>Estado</dt>
            <dd className="flaps-estado" aria-live="polite">
              <span className="sr">{fase === 'abriendo' ? 'Embarcando' : 'Check-in'}</span>
              <span className="flaps-vis" aria-hidden="true">
                {estado.map((c, i) =>
                  c === ' ' ? (
                    <span className="hueco" key={i} />
                  ) : (
                    <span className="flap" key={`${i}-${c}`}>{c}</span>
                  )
                )}
              </span>
            </dd>
          </div>
        </dl>

        <button
          type="button"
          className="btn-embarcar"
          onClick={onOpen}
          disabled={fase !== 'cerrado'}
        >
          Embarcar
        </button>
      </div>
    </div>
  )
}
