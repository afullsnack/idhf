import type { KokoroModelSize } from '@/lib/kokoro-models'

export type KokoroWorkerRequest =
  | { type: 'warmup'; requestId: number; size: KokoroModelSize }
  | { type: 'generate'; requestId: number; key: string; text: string; size: KokoroModelSize }

export type KokoroWorkerResponse =
  | { type: 'ready'; requestId: number; size: KokoroModelSize }
  | { type: 'clip'; requestId: number; key: string; buffer: ArrayBuffer }
  | { type: 'error'; requestId: number; message: string }
