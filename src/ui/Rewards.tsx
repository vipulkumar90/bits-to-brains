import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { setEquip, useEquip, useStars } from '../game/progress'
import { HATS, PCBS, PCB_TINT, isUnlocked, starsFor, type HatId, type PcbId } from '../game/rewards'
import { sfx } from '../game/sfx'
import { Sprite } from '../pixel/Sprite'
import { bitsy } from '../pixel/sprites'
import { PART_IDS, useStore } from '../state/store'
import { VOXEL_COLORS } from '../voxel/colors'
import { CARD_H, CARD_W, drawCard } from './card'

/** The rewards sheet: equip hats and board colours earned with stars, and make a shareable result card. */
export function Rewards() {
  const { t, i18n } = useTranslation()
  const open = useStore((s) => s.rewardsOpen)
  const setOpen = useStore((s) => s.setRewardsOpen)
  const stars = useStars()
  const { hat, pcb } = useEquip()
  const dlg = useRef<HTMLDialogElement>(null)
  const cv = useRef<HTMLCanvasElement>(null)
  const ready = useRef<Blob | null>(null) // rendered ahead so Share runs inside the tap (browsers drop share permission after an await)
  const [msg, setMsg] = useState('')
  const n = stars.length

  // <dialog> gives us the focus trap, Esc to close and the backdrop for free.
  useEffect(() => {
    const d = dlg.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  const url = location.origin + location.pathname
  useEffect(() => {
    if (!open || !cv.current) return
    const names = Object.fromEntries(PART_IDS.map((id) => [id, t(`parts.${id}.nick`)]))
    void drawCard(cv.current, {
      stars,
      hat,
      pcb,
      title: t('meta.title'),
      line: t('card.line'),
      sub: t('card.sub'),
      names,
      url,
    }).then(() => cv.current?.toBlob((b) => (ready.current = b), 'image/png'))
  }, [open, stars, hat, pcb, t, url, i18n.language])

  const blob = () => new Promise<Blob | null>((res) => cv.current?.toBlob(res, 'image/png') ?? res(null))
  const save = async () => {
    const b = await blob()
    if (!b) return
    const a = document.createElement('a')
    a.href = URL.createObjectURL(b)
    a.download = 'bits-to-brains.png'
    a.click()
    URL.revokeObjectURL(a.href)
  }
  const share = async () => {
    const b = ready.current ?? (await blob())
    if (!b) return
    const file = new File([b], 'bits-to-brains.png', { type: 'image/png' })
    const data = { files: [file], title: t('meta.title'), text: t('card.shareText'), url }
    try {
      if (navigator.canShare?.(data)) await navigator.share(data)
      else await save() // no share sheet (most desktops): save the picture instead
    } catch (e) {
      if ((e as Error).name !== 'AbortError') await save() // share failed (not just cancelled): save the picture instead
    }
  }
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setMsg(t('rewards.copied'))
    } catch {
      setMsg(url) // clipboard blocked: show the link so it can be copied by hand
    }
  }
  const pick = (kind: 'hat' | 'pcb', v: HatId | PcbId) => {
    sfx.pop()
    setEquip(kind === 'hat' ? { hat: v as HatId } : { pcb: v as PcbId })
  }

  return (
    <dialog ref={dlg} className="rewards" aria-label={t('rewards.title')} onClose={() => setOpen(false)}>
      <div className="rewards-head">
        <h1>{t('rewards.title')}</h1>
        <button className="btn small" onClick={() => setOpen(false)}>
          {t('rewards.close')}
        </button>
      </div>
      <p className="kicker">★ {t('rewards.stars', { n, total: PART_IDS.length })}</p>
      <p>{t('rewards.hint')}</p>

      <h2>{t('rewards.hats')}</h2>
      <div className="swatches">
        {HATS.map((h) => {
          const ok = isUnlocked('hat', h, n)
          return (
            <button key={h} className="swatch" disabled={!ok} aria-pressed={hat === h} onClick={() => pick('hat', h)}>
              <Sprite art={bitsy(false, h)} scale={3} />
              <span>{t(`rewards.hat.${h}`)}</span>
              {!ok && <small>{t('rewards.locked', { n: starsFor('hat', h) })}</small>}
            </button>
          )
        })}
      </div>

      <h2>{t('rewards.boards')}</h2>
      <div className="swatches">
        {PCBS.map((p) => {
          const ok = isUnlocked('pcb', p, n)
          const col = PCB_TINT[p]?.B ?? VOXEL_COLORS.B
          return (
            <button key={p} className="swatch" disabled={!ok} aria-pressed={pcb === p} onClick={() => pick('pcb', p)}>
              <i className="chipcolor" style={{ background: col }} />
              <span>{t(`rewards.pcb.${p}`)}</span>
              {!ok && <small>{t('rewards.locked', { n: starsFor('pcb', p) })}</small>}
            </button>
          )
        })}
      </div>

      <h2>{t('rewards.share')}</h2>
      <canvas ref={cv} className="cardprev" width={CARD_W} height={CARD_H} aria-label={t('card.line')} />
      <div className="row">
        <button className="btn primary" onClick={() => void save()}>
          {t('rewards.save')}
        </button>
        {typeof navigator.share === 'function' && (
          <button className="btn" onClick={() => void share()}>
            {t('rewards.shareBtn')}
          </button>
        )}
        <button className="btn" onClick={() => void copy()}>
          {t('rewards.copy')}
        </button>
      </div>
      <p className="status" role="status" aria-live="polite">
        {msg}
      </p>
    </dialog>
  )
}
