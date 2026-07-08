import type { ReactNode } from 'react'

type Tone = 'white' | 'indigo' | 'emerald' | 'amber' | 'sky'

const TONE_CLASSES: Record<Tone, string> = {
  white: 'bg-white border-gray-100 text-inherit',
  indigo: 'bg-indigo-600 border-transparent text-white',
  emerald: 'bg-emerald-50 border-emerald-200 text-inherit',
  amber: 'bg-amber-50 border-amber-200 text-inherit',
  sky: 'bg-sky-50 border-sky-100 text-inherit',
}

export function Card({
  children,
  className = '',
  tone = 'white',
}: {
  children: ReactNode
  className?: string
  tone?: Tone
}) {
  return (
    <div className={`rounded-2xl shadow-sm border p-4 ${TONE_CLASSES[tone]} ${className}`}>
      {children}
    </div>
  )
}
