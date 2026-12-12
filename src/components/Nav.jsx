const links = [
  ['#cuenta-atras', 'Cuenta atrás'],
  ['#destino', 'Destino'],
  ['#ceremonia', 'Ceremonia'],
  ['#fotos', 'Fotos'],
  ['#itinerario', 'Itinerario'],
  ['#a-bordo', 'A bordo'],
  ['#menu', 'Menú'],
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
