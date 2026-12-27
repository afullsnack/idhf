'use client'

import { LoaderCircle, Pause, Play } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useInducteeBio } from '@/hooks/use-inductee-bio'
import { cn } from '@/lib/utils'

const labels = {
  idle: 'No biography audio',
  loading: 'Loading biography audio',
  playing: 'Pause biography audio',
  paused: 'Play biography audio',
} as const

export function TtsPlaybackControl() {
  const { status, toggle } = useInducteeBio()
  const visible = status !== 'idle'

  return (
    <Button
      type="button"
      data-testid="tts-playback-control"
      aria-label={labels[status]}
      aria-hidden={!visible}
      aria-busy={status === 'loading'}
      disabled={status === 'idle' || status === 'loading'}
      onClick={toggle}
      size="icon-lg"
      className={cn(
        'fixed bottom-6 left-6 z-50 size-auto rounded-full p-lg shadow-lg transition-transform duration-300 ease-out disabled:opacity-100 [&_svg:not([class*=\'size-\'])]:size-6',
        visible ? 'translate-y-0' : 'pointer-events-none translate-y-[calc(100%+1.5rem)]',
      )}
    >
      {status === 'loading' ? (
        <LoaderCircle className="animate-spin" />
      ) : status === 'playing' ? (
        <Pause fill="currentColor" />
      ) : (
        <Play fill="currentColor" />
      )}
    </Button>
  )
}
