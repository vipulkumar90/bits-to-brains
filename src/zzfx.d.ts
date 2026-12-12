declare module 'zzfx' {
  /** Params: volume, randomness, frequency, attack, sustain, release, shape, shapeCurve, slide, deltaSlide, pitchJump, pitchJumpTime, repeatTime, noise, modulation, bitCrush, delay, sustainVolume, decay, tremolo, filter. */
  export function zzfx(...params: number[]): AudioBufferSourceNode
  export const ZZFX: {
    volume: number
    audioContext: AudioContext
    buildSamples(...params: number[]): number[]
    playSamples(
      channels: number[][],
      volumeScale?: number,
      rate?: number,
      pan?: number,
      loop?: boolean,
    ): AudioBufferSourceNode & { gainNode: GainNode }
  }
}
