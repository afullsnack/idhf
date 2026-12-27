import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { ForceLightTheme } from '@/components/force-light-theme'
import { TtsPlaybackControl } from '@/components/tts-playback-control'

export const metadata: Metadata = {
  title: 'Inductees – Idoma Hall of Fame',
}

export const viewport: Viewport = {
  colorScheme: 'light',
}

export default function InducteesLayout({ children }: { children: ReactNode }) {
  return (
    <div className="bg-white text-neutral-950" style={{ colorScheme: 'light' }}>
      <ForceLightTheme />
      {children}
      <TtsPlaybackControl />
    </div>
  )
}
