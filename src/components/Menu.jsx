export default function Menu({ menu }) {
  return (
    <section id="menu" className="page">
      <h2 className="page-title">Menú</h2>

      <div className="menu">
        <article className="menu-col">
          <h3>Cóctel</h3>
          <ul>
            {menu.coctel.map((p) => <li key={p}>{p}</li>)}
          </ul>
        </article>

        <article className="menu-col">
          <h3>Comida</h3>
          <dl>
            {menu.comida.map((c) => (
              <div key={c.curso}>
                <dt>{c.curso}</dt>
                <dd>{c.plato}</dd>
              </div>
            ))}
          </dl>
        </article>
      </div>
    </section>
  )
}
