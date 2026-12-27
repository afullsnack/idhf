/**
 * Kokoro TTS runs here so WASM model load + inference never block the UI thread.
 * Clips are cached as ArrayBuffers and copied out to the main thread.
 */

import { KOKORO_MODELS, type KokoroModelSize } from '@/lib/kokoro-models'
import type { KokoroWorkerRequest, KokoroWorkerResponse } from '@/lib/kokoro-tts-protocol'
import { KokoroTTS } from 'kokoro-js'

const VOICE = 'af_heart'

let ttsInstance: KokoroTTS | null = null
let ttsPromise: Promise<KokoroTTS> | null = null
let loadedSize: KokoroModelSize | null = null
const clipCache = new Map<string, ArrayBuffer>()
let queue: Promise<void> = Promise.resolve()

async function getTTS(size: KokoroModelSize): Promise<KokoroTTS> {
  if (ttsInstance && loadedSize === size) return ttsInstance
  if (ttsPromise && loadedSize === size) return ttsPromise

  const profile = KOKORO_MODELS[size]
  loadedSize = size
  ttsInstance = null
  ttsPromise = KokoroTTS.from_pretrained(profile.id, {
    dtype: profile.dtype,
    device: profile.device,
  }).then((tts) => {
    ttsInstance = tts
    return tts
  })

  return ttsPromise
}

function send(message: KokoroWorkerResponse, transfer?: Transferable[]) {
  if (transfer?.length) {
    self.postMessage(message, { transfer })
    return
  }
  self.postMessage(message)
}

async function handle(message: KokoroWorkerRequest) {
  try {
    if (message.type === 'warmup') {
      await getTTS(message.size)
      send({ type: 'ready', requestId: message.requestId, size: message.size })
      return
    }

    const cacheKey = `${message.size}:${message.key}`
    const cached = clipCache.get(cacheKey)
    if (cached) {
      const copy = cached.slice(0)
      send({ type: 'clip', requestId: message.requestId, key: message.key, buffer: copy }, [copy])
      return
    }

    const tts = await getTTS(message.size)
    const audio = await tts.generate(message.text, { voice: VOICE })
    const blob = audio.toBlob()
    const buffer = await blob.arrayBuffer()
    clipCache.set(cacheKey, buffer.slice(0))
    send({ type: 'clip', requestId: message.requestId, key: message.key, buffer }, [buffer])
  } catch (error) {
    const messageText = error instanceof Error ? error.message : 'TTS worker failed'
    send({ type: 'error', requestId: message.requestId, message: messageText })
  }
}

self.addEventListener('message', (event: MessageEvent<KokoroWorkerRequest>) => {
  queue = queue.then(() => handle(event.data)).catch(() => undefined)
})
