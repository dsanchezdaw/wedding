import { useEffect, useState } from 'react'

export default function useCountdown(target) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])

  const total = new Date(target).getTime() - now
  const done = total <= 0
  const left = Math.max(0, total)
  const s = Math.floor(left / 1000)

  return {
    done,
    dias: Math.floor(s / 86400),
    horas: Math.floor((s % 86400) / 3600),
    minutos: Math.floor((s % 3600) / 60),
    segundos: s % 60,
  }
}
