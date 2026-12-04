import { useEffect, useRef } from 'react'

// Each dash follows its own elliptical orbit around the search field.
export function HeroSky() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const colors = ['#678be2', '#9c80d8', '#dc9276', '#70afa5', '#6d9fdc']
    let frame = 0
    let visible = false
    let last = 0
    let phase = 0
    const paint = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight
      ctx.clearRect(0, 0, w, h)
      ctx.lineCap = 'round'
      for (let i = 0; i < 360; i++) {
        const band = ((i * 137) % 359) / 359
        const angle = i * 2.4 + phase * (0.03 + 0.045 * band)
        const radius = 0.26 + band * 0.47
        const x = w * (0.5 + radius * Math.cos(angle))
        const y = h * (0.49 + radius * Math.sin(angle) + 0.05 * Math.sin(3 * angle))
        const length = 2 + 5 * band
        ctx.strokeStyle = colors[i % colors.length]
        ctx.globalAlpha = 0.25 + 0.55 * band
        ctx.lineWidth = 1 + band
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.lineTo(x - length * Math.sin(angle), y + length * Math.cos(angle))
        ctx.stroke()
      }
    }
    const tick = (now: number) => {
      if (now - last >= 32) {
        phase += Math.min((now - last) / 1000, 0.1)
        last = now
        paint()
      }
      frame = requestAnimationFrame(tick)
    }
    const sync = () => {
      cancelAnimationFrame(frame)
      if (visible && !motion.matches && !document.hidden) {
        last = performance.now()
        frame = requestAnimationFrame(tick)
      }
    }
    const resize = new ResizeObserver(() => {
      const scale = Math.min(window.devicePixelRatio, 2)
      canvas.width = Math.round(canvas.clientWidth * scale)
      canvas.height = Math.round(canvas.clientHeight * scale)
      ctx.setTransform(scale, 0, 0, scale, 0, 0)
      paint()
    })
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync() })
    resize.observe(canvas)
    observer.observe(canvas)
    motion.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      observer.disconnect()
      motion.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])
  return <canvas ref={ref} className="pv-sky" aria-hidden="true" />
}
