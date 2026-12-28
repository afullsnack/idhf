'use client'

import { Speaker01Icon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { useInducteeBio } from '@/hooks/use-inductee-bio'
import { cn } from '@/lib/utils'
import type { Inductee } from '@/payload-types'

type InducteeListenButtonProps = {
  inductee: Inductee
  className?: string
}

export function InducteeListenButton({ inductee, className }: InducteeListenButtonProps) {
  const { status, inducteeId, playOrToggle, preload } = useInducteeBio()
  const bio = String(inductee.shortDescription ?? '')
  const isActive = inducteeId === inductee.id
  const isLoading = isActive && status === 'loading'
  const isPlaying = isActive && status === 'playing'
  const isPaused = isActive && status === 'paused'

  const label = isLoading
    ? 'Loading audio'
    : isPlaying
      ? 'Playing bio'
      : isPaused
        ? 'Resume bio'
        : 'Listen to bio'

  return (
    <Button
      type="button"
      variant={isActive ? 'default' : 'outline'}
      className={cn(
        'min-w-0 w-full shrink overflow-hidden',
        isActive && 'disabled:opacity-100',
        className,
      )}
      disabled={!bio || isLoading}
      aria-label={`${label} of ${inductee.name}`}
      aria-pressed={isPlaying}
      aria-busy={isLoading}
      onPointerEnter={() => {
        if (bio) preload(inductee.id, bio)
      }}
      onFocus={() => {
        if (bio) preload(inductee.id, bio)
      }}
      onClick={(event) => {
        event.stopPropagation()
        playOrToggle(inductee.id, bio)
      }}
    >
      {isLoading ? (
        <span data-icon="inline-start">
          <Spinner />
        </span>
      ) : (
        <HugeiconsIcon icon={Speaker01Icon} strokeWidth={2} data-icon="inline-start" />
      )}
      <span className="min-w-0 truncate">{label}</span>
    </Button>
  )
}
