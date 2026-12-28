'use client'

import { useEffect, useState } from 'react'

const RADIUS = 18
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export function InducteeScrollProgress() {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const update = () => {
      const root = document.documentElement
      const max = root.scrollHeight - root.clientHeight
      const next = max <= 0 ? 0 : Math.min(1, Math.max(0, root.scrollTop / max))
      setProgress(next)
    }

    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  const percent = Math.round(progress * 100)

  return (
    <div
      className="fixed right-4 bottom-6 z-40 flex size-14 items-center justify-center rounded-full bg-white/90 shadow-lg ring-1 ring-neutral-200 backdrop-blur-md sm:right-8"
      role="progressbar"
      aria-label="Page scroll progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
    >
      <svg viewBox="0 0 44 44" className="size-12 -rotate-90" aria-hidden>
        <circle cx="22" cy="22" r={RADIUS} fill="none" stroke="#e5e5e5" strokeWidth="3.5" />
        <circle
          cx="22"
          cy="22"
          r={RADIUS}
          fill="none"
          stroke="#171717"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - progress)}
        />
      </svg>
      <span className="absolute text-[10px] font-semibold tabular-nums text-neutral-800">{percent}</span>
    </div>
  )
}
