export default function Extras({ extras }) {
  return (
    <section id="a-bordo" className="page">
      <h2 className="page-title">A bordo</h2>
      <p className="page-intro">Lo que os espera durante el viaje.</p>

      <ul className="extras">
        {extras.map((e) => (
          <li key={e.titulo} className="extra">
            <h3>{e.titulo}</h3>
            <p>{e.texto}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
