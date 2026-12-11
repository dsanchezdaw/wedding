// Sello de tinta. Variantes: "rect" (por defecto) o "round".
export default function Stamp({ children, color = 'blue', shape = 'rect', tilt = -6, className = '' }) {
  return (
    <span
      className={`stamp stamp-${color} stamp-${shape} ${className}`}
      style={{ '--tilt': `${tilt}deg` }}
    >
      {children}
    </span>
  )
}
