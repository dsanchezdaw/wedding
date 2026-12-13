import { useRef } from 'react'

export default function Galeria({ fotos }) {
  const pista = useRef(null)
  if (!fotos.length) return null

  const mover = (sentido) => {
    const el = pista.current
    el.scrollBy({ left: sentido * el.clientWidth * 0.8, behavior: 'smooth' })
  }

  return (
    <section id="galeria" className="page">
      <h2 className="page-title">Galería</h2>
      <p className="page-intro">Los mejores momentos del viaje, hechos por todos.</p>

      <div className="galeria">
        <button type="button" className="galeria-flecha galeria-prev" aria-label="Fotos anteriores" onClick={() => mover(-1)}>
          ‹
        </button>
        <ul className="galeria-pista" ref={pista} tabIndex={0} aria-label="Carrusel de fotos">
          {fotos.map((f, i) => (
            <li key={f.key}>
              {f.tipo?.startsWith('video/') ? (
                <video src={f.url} controls preload="metadata" playsInline aria-label={`Vídeo ${fotos.length - i} de la boda`} />
              ) : (
                <img src={f.url} alt={`Foto ${fotos.length - i} de la boda`} loading="lazy" decoding="async" />
              )}
            </li>
          ))}
        </ul>
        <button type="button" className="galeria-flecha galeria-next" aria-label="Fotos siguientes" onClick={() => mover(1)}>
          ›
        </button>
      </div>
    </section>
  )
}
