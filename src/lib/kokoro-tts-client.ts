'use client'

import { ACTIVE_KOKORO_MODEL_SIZE } from '@/lib/kokoro-models'
import type { KokoroWorkerRequest, KokoroWorkerResponse } from '@/lib/kokoro-tts-protocol'

type Pending = {
  resolve: (blob: Blob | null) => void
  reject: (error: Error) => void
}

let worker: Worker | null = null
let nextRequestId = 0
const pending = new Map<number, Pending>()

function isTtsRuntime() {
  return typeof window !== 'undefined' && typeof Worker !== 'undefined' && process.env.VITEST !== 'true'
}

function settle(requestId: number, result: Blob | null, error?: Error) {
  const entry = pending.get(requestId)
  if (!entry) return
  pending.delete(requestId)
  if (error) {
    entry.reject(error)
    return
  }
  entry.resolve(result)
}

function getWorker(): Worker | null {
  if (!isTtsRuntime()) return null
  if (worker) return worker

  try {
    worker = new Worker(new URL('../workers/kokoro-tts.worker.ts', import.meta.url), {
      type: 'module',
    })
  } catch {
    return null
  }

  worker.onmessage = (event: MessageEvent<KokoroWorkerResponse>) => {
    const data = event.data
    if (data.type === 'clip') {
      settle(data.requestId, new Blob([data.buffer], { type: 'audio/wav' }))
      return
    }
    if (data.type === 'ready') {
      settle(data.requestId, null)
      return
    }
    settle(data.requestId, null, new Error(data.message))
  }

  worker.onerror = () => {
    for (const [id] of pending) {
      settle(id, null, new Error('TTS worker crashed'))
    }
    worker?.terminate()
    worker = null
  }

  return worker
}

function post(
  message: { type: 'warmup' } | { type: 'generate'; key: string; text: string },
): Promise<Blob | null> {
  const instance = getWorker()
  if (!instance) return Promise.resolve(null)

  const requestId = nextRequestId + 1
  nextRequestId = requestId

  return new Promise((resolve, reject) => {
    pending.set(requestId, { resolve, reject })
    const size = ACTIVE_KOKORO_MODEL_SIZE
    const payload: KokoroWorkerRequest =
      message.type === 'warmup'
        ? { type: 'warmup', requestId, size }
        : { type: 'generate', requestId, key: message.key, text: message.text, size }
    instance.postMessage(payload)
  })
}

let warmupStarted = false

/** Start the worker and load the Kokoro model without generating audio. */
export function warmupTtsWorker(): void {
  if (!isTtsRuntime() || warmupStarted) return
  warmupStarted = true
  void post({ type: 'warmup' }).catch(() => {
    warmupStarted = false
  })
}

/** Generate (or return a cached) WAV blob on the worker thread. */
export function generateTtsClip(key: string, text: string): Promise<Blob | null> {
  if (!isTtsRuntime() || !text) return Promise.resolve(null)
  return post({ type: 'generate', key, text }).catch(() => null)
}

export { isTtsRuntime }
