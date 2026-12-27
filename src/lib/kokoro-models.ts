/**
 * Compatible Kokoro ONNX profiles (`kokoro-js` dtypes on the same 82M repo).
 *
 * Sizes from onnx-community/Kokoro-82M-v1.0-ONNX:
 * - q8   ~92 MB
 * - fp16 ~163 MB
 * - fp32 ~326 MB
 *
 * Runtime currently always uses `default`. `small` / `medium` are kept for later.
 */

export const KOKORO_MODEL_ID = 'onnx-community/Kokoro-82M-v1.0-ONNX' as const

export type KokoroModelSize = 'small' | 'medium' | 'default'
export type KokoroDtype = 'fp32' | 'fp16' | 'q8' | 'q4' | 'q4f16'
export type KokoroDevice = 'wasm' | 'webgpu' | 'cpu'

export type KokoroModelProfile = {
  id: typeof KOKORO_MODEL_ID
  dtype: KokoroDtype
  device: KokoroDevice
  approxSizeMb: number
}

export const KOKORO_MODELS: Record<KokoroModelSize, KokoroModelProfile> = {
  small: {
    id: KOKORO_MODEL_ID,
    dtype: 'q8',
    device: 'wasm',
    approxSizeMb: 92,
  },
  medium: {
    id: KOKORO_MODEL_ID,
    dtype: 'fp16',
    device: 'wasm',
    approxSizeMb: 163,
  },
  default: {
    id: KOKORO_MODEL_ID,
    dtype: 'q8',
    device: 'wasm',
    approxSizeMb: 92,
  },
}

export const ACTIVE_KOKORO_MODEL_SIZE: KokoroModelSize = 'default'
