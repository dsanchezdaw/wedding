// Texto en fichas de panel de salidas (split-flap). Se lee como texto normal.
export default function Flaps({ text, className = '' }) {
  return (
    <span className={`flaps ${className}`}>
      <span className="sr">{text}</span>
      <span className="flaps-vis" aria-hidden="true">
        {String(text).split(' ').map((palabra, i) => (
          <span className="palabra" key={i}>
            {[...palabra].map((c, j) => (
              <span className="flap" key={j}>{c}</span>
            ))}
          </span>
        ))}
      </span>
    </span>
  )
}
