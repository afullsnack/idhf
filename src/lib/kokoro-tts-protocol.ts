export type KokoroWorkerRequest =
  | { type: 'warmup'; requestId: number }
  | { type: 'generate'; requestId: number; key: string; text: string }

export type KokoroWorkerResponse =
  | { type: 'ready'; requestId: number }
  | { type: 'clip'; requestId: number; key: string; buffer: ArrayBuffer }
  | { type: 'error'; requestId: number; message: string }
