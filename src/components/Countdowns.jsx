import Flaps from './Flaps'
import useCountdown from './useCountdown'

const pad = (n) => String(n).padStart(2, '0')

function fechaLarga(fecha) {
  return new Date(fecha).toLocaleDateString('es-ES', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })
}

function hora(fecha) {
  return new Date(fecha).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
}

function sello(fecha) {
  return new Date(fecha)
    .toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })
    .replace(/\./g, '')
    .toUpperCase()
}

function Visado({ titulo, fecha, detalle, finalMensaje }) {
  const { done, dias, horas, minutos, segundos } = useCountdown(fecha)
  const unidades = [
    [String(dias), 'días'],
    [pad(horas), 'horas'],
    [pad(minutos), 'min'],
    [pad(segundos), 'seg'],
  ]

  return (
    <article className="visa">
      <header className="visa-head">
        <h3>{titulo}</h3>
        <p className="visa-sello">{sello(fecha)}</p>
      </header>

      {done ? (
        <p className="visa-done">{finalMensaje}</p>
      ) : (
        <div className="visa-clock" role="timer" aria-label={`Faltan ${dias} días para ${titulo}`}>
          {unidades.map(([valor, etiqueta]) => (
            <div key={etiqueta}>
              <Flaps text={valor} />
              <span className="etiqueta">{etiqueta}</span>
            </div>
          ))}
        </div>
      )}

      <dl className="visa-data">
        <div><dt>Fecha</dt><dd>{fechaLarga(fecha)}</dd></div>
        <div><dt>Hora</dt><dd>{hora(fecha)}</dd></div>
        {detalle && <div><dt>Lugar</dt><dd>{detalle}</dd></div>}
      </dl>
    </article>
  )
}

export default function Countdowns({ oficial, celebracion }) {
  return (
    <section id="cuenta-atras" className="page">
      <h2 className="page-title">Cuenta atrás</h2>
      <p className="page-intro">Dos fechas para tener en el calendario.</p>

      <div className="visas">
        <Visado
          titulo="Boda oficial"
          fecha={oficial.fecha}
          detalle={oficial.lugar}
          finalMensaje="Ya somos oficialmente marido y mujer."
        />
        <Visado
          titulo="Celebración"
          fecha={celebracion.fecha}
          detalle={celebracion.lugar}
          finalMensaje="¡Estamos de fiesta! Gracias por venir."
        />
      </div>
    </section>
  )
}
