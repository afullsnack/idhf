/**
 * Kokoro TTS runs here so WASM model load + inference never block the UI thread.
 * Clips are cached as ArrayBuffers and copied out to the main thread.
 */

import type { KokoroWorkerRequest, KokoroWorkerResponse } from '@/lib/kokoro-tts-protocol'
import { KokoroTTS } from 'kokoro-js'

const MODEL_ID = 'onnx-community/Kokoro-82M-v1.0-ONNX'
const VOICE = 'af_heart'

let ttsInstance: KokoroTTS | null = null
let ttsPromise: Promise<KokoroTTS> | null = null
const clipCache = new Map<string, ArrayBuffer>()
let queue: Promise<void> = Promise.resolve()

async function getTTS(): Promise<KokoroTTS> {
  if (ttsInstance) return ttsInstance
  if (ttsPromise) return ttsPromise

  ttsPromise = KokoroTTS.from_pretrained(MODEL_ID, {
    dtype: 'q8',
    device: 'wasm',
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
      await getTTS()
      send({ type: 'ready', requestId: message.requestId })
      return
    }

    const cached = clipCache.get(message.key)
    if (cached) {
      const copy = cached.slice(0)
      send({ type: 'clip', requestId: message.requestId, key: message.key, buffer: copy }, [copy])
      return
    }

    const tts = await getTTS()
    const audio = await tts.generate(message.text, { voice: VOICE })
    const blob = audio.toBlob()
    const buffer = await blob.arrayBuffer()
    clipCache.set(message.key, buffer.slice(0))
    send({ type: 'clip', requestId: message.requestId, key: message.key, buffer }, [buffer])
  } catch (error) {
    const messageText = error instanceof Error ? error.message : 'TTS worker failed'
    send({ type: 'error', requestId: message.requestId, message: messageText })
  }
}

self.addEventListener('message', (event: MessageEvent<KokoroWorkerRequest>) => {
  queue = queue.then(() => handle(event.data)).catch(() => undefined)
})
