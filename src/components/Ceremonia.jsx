import Stamp from './Stamp'

export default function Ceremonia({ ceremonia }) {
  return (
    <section id="ceremonia" className="page">
      <h2 className="page-title">Ceremonia</h2>

      <div className="ceremonia">
        <div className="ceremonia-texto">
          {ceremonia.parrafos.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <p className="ceremonia-cierre">{ceremonia.cierre}</p>
        </div>

        <Stamp shape="round" color="red" tilt={-10} className="ceremonia-stamp">
          Subid a bordo
        </Stamp>
      </div>
    </section>
  )
}
