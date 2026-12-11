import Stamp from './Stamp'

export default function Location({ ubicacion }) {
  const q = encodeURIComponent(ubicacion.mapsQuery)

  return (
    <section id="destino" className="page">
      <h2 className="page-title">Destino</h2>

      <div className="destino">
        <div className="destino-info">
          <Stamp shape="round" color="violet" tilt={-10} className="destino-stamp">
            Llegada
          </Stamp>
          <h3>{ubicacion.nombre}</h3>
          <p className="destino-dir">{ubicacion.direccion}</p>
          <a
            className="btn"
            href={`https://www.google.com/maps/search/?api=1&query=${q}`}
            target="_blank"
            rel="noreferrer"
          >
            Abrir en Google Maps
          </a>
        </div>

        <iframe
          className="destino-map"
          title={`Mapa de ${ubicacion.nombre}`}
          src={`https://www.google.com/maps?q=${q}&output=embed`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
    </section>
  )
}
