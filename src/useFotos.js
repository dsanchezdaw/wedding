import { useEffect, useState } from 'react'
import { listarFotos } from './api'

// Carga la lista de fotos subidas. Si la API no responde, simplemente no hay galería.
export function useFotos() {
  const [fotos, setFotos] = useState([])
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let vigente = true
    listarFotos()
      .then((d) => vigente && setFotos(d.fotos))
      .catch(() => vigente && setFotos([]))
    return () => {
      vigente = false
    }
  }, [version])

  return { fotos, recargar: () => setVersion((v) => v + 1) }
}
