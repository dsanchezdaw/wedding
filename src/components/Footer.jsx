// Zona de lectura mecánica (MRZ) al estilo de un pasaporte real.
const ANCHO = 44      // caracteres por línea
const RELLENO = '·'   // carácter de relleno

const limpia = (s) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z0-9]/g, '<')

// Centra el texto en una línea de `ancho` caracteres: calcula cuántos
// caracteres de relleno hacen falta y los reparte antes y después.
// Si sobra uno (diferencia impar), va después.
const centra = (texto, ancho = ANCHO, relleno = RELLENO) => {
  const t = texto.slice(0, ancho)
  const falta = ancho - t.length
  const antes = Math.floor(falta / 2)
  return relleno.repeat(antes) + t + relleno.repeat(falta - antes)
}

export default function Footer({ novios, fecha }) {
  const d = new Date(fecha)
  const ddmmyy =
    String(d.getDate()).padStart(2, '0') + '·' +
    String(d.getMonth() + 1).padStart(2, '0') + '·' +
    String(d.getFullYear()).slice(2)

  const l1 = centra(ddmmyy)
  const l2 = centra(`${limpia(novios[0])}&${limpia(novios[1])}`)
  const l3 = centra('VIAJEINOLVIDABLE')

  return (
    <footer className="footer">
      <p className="footer-msg">Gracias por acompañarnos en este viaje.</p>
      <p className="mrz" aria-hidden="true">{l1}<br />{l2}<br />{l3}</p>
    </footer>
  )
}
