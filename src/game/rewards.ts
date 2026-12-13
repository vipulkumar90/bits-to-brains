/** Rewards earned with stars: one new unlock per star, alternating Bitsy hats and board colours. Pure data + helpers. */
export type HatId = 'none' | 'party' | 'cap' | 'wizard' | 'crown'
export type PcbId = 'green' | 'blue' | 'sunset' | 'sakura' | 'gold'
export type RewardKind = 'hat' | 'pcb'
export interface Reward {
  stars: number
  kind: RewardKind
  value: HatId | PcbId
}

export const REWARDS: readonly Reward[] = [
  { stars: 1, kind: 'hat', value: 'party' },
  { stars: 2, kind: 'pcb', value: 'blue' },
  { stars: 3, kind: 'hat', value: 'cap' },
  { stars: 4, kind: 'pcb', value: 'sunset' },
  { stars: 5, kind: 'hat', value: 'wizard' },
  { stars: 6, kind: 'pcb', value: 'sakura' },
  { stars: 7, kind: 'hat', value: 'crown' },
  { stars: 8, kind: 'pcb', value: 'gold' },
]
export const HATS: readonly HatId[] = ['none', 'party', 'cap', 'wizard', 'crown']
export const PCBS: readonly PcbId[] = ['green', 'blue', 'sunset', 'sakura', 'gold']

/** Voxel colour overrides for the board and every circuit-board piece ('B' = top layer, 'v' = body). Green = the defaults. */
export const PCB_TINT: Record<PcbId, Record<string, string> | undefined> = {
  green: undefined,
  blue: { B: '#2f67c4', v: '#1d4388' },
  sunset: { B: '#e0702e', v: '#a2441c' },
  sakura: { B: '#ec86b8', v: '#b4528a' },
  gold: { B: '#e0b23c', v: '#94701c' },
}

/** The default hat and board colour are always free. */
export const starsFor = (kind: RewardKind, value: string) =>
  REWARDS.find((r) => r.kind === kind && r.value === value)?.stars ?? 0
export const isUnlocked = (kind: RewardKind, value: string, stars: number) => starsFor(kind, value) <= stars
/** The reward handed out when the player reaches exactly `stars` stars. */
export const rewardAt = (stars: number) => REWARDS.find((r) => r.stars === stars)
