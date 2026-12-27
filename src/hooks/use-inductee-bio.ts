'use client'

/**
 * Inductee biography playback.
 *
 * Kokoro WASM load + `tts.generate()` are CPU-heavy and must not run on the UI
 * thread (they freeze scrolling and clicks). All kokoro-js work happens in
 * `kokoro-tts.worker.ts`. This module only:
 * - posts generate/warmup messages
 * - caches WAV blobs on the main thread for instant replay
 * - plays/pauses HTMLAudioElement
 *
 * `/inductees` warms the worker + model on first paint. Hover/focus/click
 * then only generate (or replay) the clip.
 */

import { useCallback, useSyncExternalStore } from 'react'
import { generateTtsClip, isTtsRuntime, warmupTtsWorker } from '@/lib/kokoro-tts-client'

export type BioPlaybackStatus = 'idle' | 'loading' | 'playing' | 'paused'

type PlaybackStore = {
  status: BioPlaybackStatus
  inducteeId: number | null
}

let store: PlaybackStore = { status: 'idle', inducteeId: null }
const listeners = new Set<() => void>()

function emit() {
  for (const listener of listeners) listener()
}

function patchStore(next: Partial<PlaybackStore>) {
  const status = next.status ?? store.status
  const inducteeId = next.inducteeId === undefined ? store.inducteeId : next.inducteeId
  if (store.status === status && store.inducteeId === inducteeId) return
  store = { status, inducteeId }
  emit()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function getSnapshot() {
  return store
}

const clipCache = new Map<string, Blob>()
const clipInflight = new Map<string, Promise<Blob | null>>()

function clipKey(id: number, text: string) {
  return `${id}:${text}`
}

function generateClip(id: number, text: string): Promise<Blob | null> {
  const key = clipKey(id, text)
  const cached = clipCache.get(key)
  if (cached) return Promise.resolve(cached)

  const inflight = clipInflight.get(key)
  if (inflight) return inflight

  const job = generateTtsClip(key, text).then((blob) => {
    if (blob) clipCache.set(key, blob)
    return blob
  })

  clipInflight.set(key, job)
  void job.finally(() => {
    clipInflight.delete(key)
  })

  return job
}

function preload(id: number, text: string) {
  if (!text || !isTtsRuntime()) return
  void generateClip(id, text)
}

let activeAudio: HTMLAudioElement | null = null
let activeUrl: string | null = null
let generation = 0

function clearAudio() {
  if (activeAudio) {
    activeAudio.onended = null
    activeAudio.onpause = null
    activeAudio.onplay = null
    activeAudio.pause()
    activeAudio.src = ''
    activeAudio = null
  }
  if (activeUrl) {
    URL.revokeObjectURL(activeUrl)
    activeUrl = null
  }
}

function stopPlayback() {
  generation += 1
  clearAudio()
  patchStore({ status: 'idle', inducteeId: null })
}

async function speak(id: number, text: string): Promise<void> {
  const requestId = generation + 1
  generation = requestId
  clearAudio()
  patchStore({ status: 'loading', inducteeId: id })

  try {
    const blob = await generateClip(id, text)
    if (requestId !== generation) return
    if (!blob) {
      patchStore({ status: 'idle', inducteeId: null })
      return
    }

    const url = URL.createObjectURL(blob)
    const el = new Audio(url)
    activeAudio = el
    activeUrl = url

    el.onended = () => {
      if (requestId !== generation) return
      clearAudio()
      patchStore({ status: 'idle', inducteeId: null })
    }

    await el.play()
    if (requestId !== generation) return
    patchStore({ status: 'playing', inducteeId: id })
  } catch {
    if (requestId !== generation) return
    clearAudio()
    patchStore({ status: 'idle', inducteeId: null })
  }
}

function pausePlayback() {
  if (!activeAudio || store.status !== 'playing') return
  activeAudio.pause()
  patchStore({ status: 'paused' })
}

function resumePlayback() {
  if (!activeAudio || store.status !== 'paused') return
  activeAudio.play().then(
    () => {
      patchStore({ status: 'playing' })
    },
    () => {
      clearAudio()
      patchStore({ status: 'idle', inducteeId: null })
    },
  )
}

function togglePlayback() {
  if (store.status === 'playing') {
    pausePlayback()
    return
  }
  if (store.status === 'paused') {
    resumePlayback()
  }
}

function playOrToggle(id: number, text: string) {
  if (!text) return
  if (store.inducteeId === id && store.status === 'playing') {
    pausePlayback()
    return
  }
  if (store.inducteeId === id && store.status === 'paused') {
    resumePlayback()
    return
  }
  void speak(id, text)
}

export function useInducteeBio() {
  const playback = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)

  return {
    status: playback.status,
    inducteeId: playback.inducteeId,
    speak: useCallback((id: number, text: string) => speak(id, text), []),
    playOrToggle: useCallback((id: number, text: string) => playOrToggle(id, text), []),
    warmup: useCallback(() => warmupTtsWorker(), []),
    preload: useCallback((id: number, text: string) => preload(id, text), []),
    stop: useCallback(() => stopPlayback(), []),
    pause: useCallback(() => pausePlayback(), []),
    resume: useCallback(() => resumePlayback(), []),
    toggle: useCallback(() => togglePlayback(), []),
  }
}
