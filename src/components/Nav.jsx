const links = [
  ['#cuenta-atras', 'Cuenta atrás'],
  ['#destino', 'Destino'],
  ['#itinerario', 'Itinerario'],
  ['#a-bordo', 'A bordo'],
  ['#menu', 'Menú'],
  ['#fotos', 'Fotos'],
  ['#ceremonia', 'Ceremonia'],
]

export default function Nav() {
  return (
    <nav className="nav" aria-label="Secciones">
      <ul>
        {links.map(([href, label]) => (
          <li key={href}><a href={href}>{label}</a></li>
        ))}
      </ul>
    </nav>
  )
}
