import { useEffect, useRef, useState } from 'react'
import { wedding } from './data'
import Cover from './components/Cover'
import Nav from './components/Nav'
import Countdowns from './components/Countdowns'
import Ceremonia from './components/Ceremonia'
import Location from './components/Location'
import Schedule from './components/Schedule'
import Extras from './components/Extras'
import Menu from './components/Menu'
import Fotos from './components/Fotos'
import Galeria from './components/Galeria'
import { useFotos } from './useFotos'
import Footer from './components/Footer'

// Debe coincidir con las animaciones de apertura de index.css
// (las fichas se fijan en ~1100 ms y la cortina sube hasta los 1600 ms).
const DURACION_APERTURA = 1650

// "19 y 20 de febrero de 2027" (si las fechas caen en meses distintos, las pone enteras)
function rangoFechas(a, b) {
  const [d1, d2] = [new Date(a), new Date(b)].sort((x, y) => x - y)
  const larga = (d) => d.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })
  if (d1.toDateString() === d2.toDateString()) return larga(d1)
  if (d1.getMonth() === d2.getMonth() && d1.getFullYear() === d2.getFullYear()) {
    const mes = d1.toLocaleDateString('es-ES', { month: 'long' })
    return `${d1.getDate()} y ${d2.getDate()} de ${mes} de ${d1.getFullYear()}`
  }
  return `${larga(d1)} y ${larga(d2)}`
}

export default function App() {
  const fechas = rangoFechas(wedding.oficial.fecha, wedding.celebracion.fecha)
  // 'cerrado' -> 'abriendo' -> 'abierto'
  const [fase, setFase] = useState('cerrado')
  const mainRef = useRef(null)
  const { fotos, recargar } = useFotos()

  const abrir = () => {
    if (fase !== 'cerrado') return
    const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setFase(sinMovimiento ? 'abierto' : 'abriendo')
  }

  useEffect(() => {
    if (fase !== 'abriendo') return
    const id = setTimeout(() => setFase('abierto'), DURACION_APERTURA)
    return () => clearTimeout(id)
  }, [fase])

  useEffect(() => {
    if (fase !== 'abierto') return
    window.scrollTo(0, 0)
    mainRef.current?.focus({ preventScroll: true })
  }, [fase])

  return (
    <>
      {fase !== 'cerrado' && (
        <div className="sitio">
          <header className="masthead">
            <h1>{wedding.novios[0]} &amp; {wedding.novios[1]}</h1>
            <p>{fechas}</p>
          </header>
          <Nav />

          <main className="book" ref={mainRef} tabIndex={-1}>
            <Countdowns oficial={wedding.oficial} celebracion={wedding.celebracion} />
            <Location ubicacion={wedding.ubicacion} />
            <Ceremonia ceremonia={wedding.ceremonia} />
            <Fotos fotos={wedding.fotos} onSubidas={recargar} />
            <Schedule horarios={wedding.horarios} />
            <Extras extras={wedding.extras} />
            <Menu menu={wedding.menu} />
            <Galeria fotos={fotos} />
          </main>

          <Footer novios={wedding.novios} fecha={wedding.celebracion.fecha} />
        </div>
      )}

      {fase !== 'abierto' && (
        <Cover
          novios={wedding.novios}
          fecha={wedding.celebracion.fecha}
          lugar={wedding.ubicacion.nombre}
          fase={fase}
          onOpen={abrir}
        />
      )}
    </>
  )
}
