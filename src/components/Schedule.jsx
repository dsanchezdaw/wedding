import Flaps from './Flaps'

export default function Schedule({ horarios }) {
  return (
    <section id="itinerario" className="page">
      <h2 className="page-title">Itinerario del día</h2>
      <p className="page-intro">Horarios de la celebración.</p>

      <ol className="itinerario">
        {horarios.map((h) => (
          <li key={h.hora + h.titulo}>
            <time className="itinerario-hora"><Flaps text={h.hora} /></time>
            <div>
              <h3>{h.titulo}</h3>
              {h.detalle && <p>{h.detalle}</p>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
