import { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { LANGUAGES } from '../i18n'
import { useEquip, useSound, useStars } from '../game/progress'
import { sfx } from '../game/sfx'
import { Sprite } from '../pixel/Sprite'
import { bitsy } from '../pixel/sprites'
import { LOOKS, PART_IDS, useStore, type PartId } from '../state/store'
import { ICONS } from './parts'

/** Bitsy's two frames, wearing whatever hat the player equipped. */
function useBitsy() {
  const { hat } = useEquip()
  return useMemo(() => ({ open: bitsy(false, hat), blink: bitsy(true, hat), talk: bitsy(false, hat, true) }), [hat])
}

/** Bitsy with a speech bubble. The text types out in steps (8-bit style); under reduced motion it just appears. */
export function Bitsy({ text, still, onTap }: { text: string; still: boolean; onTap?: () => void }) {
  const BITSY = useBitsy()
  const { t } = useTranslation()
  const [n, setN] = useState(0)
  const typing = !still && n < text.length
  const face = typing && (n >> 2) % 2 ? BITSY.talk : BITSY.open // the mouth flaps while he types
  useEffect(() => {
    if (still) return
    // Progress comes from the clock, not a tick count, so a starved timer still catches up in one step.
    const t0 = performance.now()
    const id = setInterval(() => {
      const i = Math.floor((performance.now() - t0) / 14)
      setN(i)
      if (i >= text.length) clearInterval(id)
    }, 28)
    return () => clearInterval(id)
  }, [text, still])
  return (
    <div className="bitsy">
      {onTap ? (
        <button className="bitsy-btn" onClick={onTap} aria-label={t('bitsy.tap')}>
          <Sprite art={face} scale={4} className="bitsy-face" />
        </button>
      ) : (
        <Sprite art={face} scale={4} className="bitsy-face" />
      )}
      <p className="bubble" aria-live="polite">
        <span className="sr-only">{text}</span>
        <span aria-hidden>{still ? text : text.slice(0, n)}</span>
      </p>
    </div>
  )
}

/** Top bar: wordmark left, settings right. */
export function TopBar({ dark, toggleTheme }: { dark: boolean; toggleTheme: () => void }) {
  const { t, i18n } = useTranslation()
  const [sound, toggleSound] = useSound()
  const BITSY = useBitsy()
  const stars = useStars()
  const setRewardsOpen = useStore((s) => s.setRewardsOpen)
  const look = useStore((s) => s.look)
  const setLook = useStore((s) => s.setLook)
  const next = LOOKS[(LOOKS.indexOf(look) + 1) % LOOKS.length]
  const lang = i18n.language.startsWith('ja') ? 'ja' : 'en'
  return (
    <header className="topbar">
      <button
        className="wordmark"
        data-explain="home"
        onClick={() => useStore.getState().select('board')}
        aria-label={t('meta.title')}
      >
        <Sprite art={BITSY.open} scale={3} />
        <span>{t('meta.title')}</span>
      </button>
      <div className="settings">
        {LANGUAGES.map((l) => (
          <button
            key={l.code}
            className="btn"
            data-explain="lang"
            aria-pressed={lang === l.code}
            lang={l.code}
            onClick={() => void i18n.changeLanguage(l.code)}
          >
            {l.label}
          </button>
        ))}
        <button className="btn" data-explain="theme" onClick={toggleTheme}>
          {dark ? t('ui.light') : t('ui.dark')}
        </button>
        <button className="btn" data-explain="rewards" onClick={() => setRewardsOpen(true)}>
          ★ {stars.length}/{PART_IDS.length}
        </button>
        <button
          className="btn"
          data-explain="style"
          onClick={() => setLook(next)}
          aria-label={t('ui.lookSwitch', { to: t(`ui.look.${next}`) })}
        >
          {t('ui.style')}: {t(`ui.look.${look}`)}
        </button>
        <button
          className="btn"
          aria-pressed={sound}
          data-sound-toggle
          data-explain="sound"
          onClick={() => {
            toggleSound()
            if (!sound) sfx.chime() // turning sound on plays the power-up chime
          }}
        >
          {t('ui.sound')}
        </button>
      </div>
    </header>
  )
}

/** Bottom dock: always-available parts list. It is also the keyboard and screen-reader way to pick a part. */
export function Dock() {
  const { t } = useTranslation()
  const view = useStore((s) => s.view)
  const stars = useStars()
  const select = useStore((s) => s.select)
  const hover = useStore((s) => s.hover)
  return (
    <nav className="dock" aria-label={t('ui.parts')}>
      {PART_IDS.map((id: PartId) => {
        const ic = ICONS[id]
        return (
          <button
            key={id}
            className="dock-btn"
            aria-current={view === id ? 'page' : undefined}
            onClick={() => (sfx.pop(), select(id))}
            onMouseEnter={() => hover(id)}
            onMouseLeave={() => hover(null)}
          >
            <Sprite art={ic.art} scale={ic.scale} />
            <span className="dock-name">{t(`parts.${id}.nick`)}</span>
            {stars.includes(id) && (
              <span className="dock-star" aria-label={t('ui.done')}>
                ★
              </span>
            )}
          </button>
        )
      })}
    </nav>
  )
}

/** Follows the pointer while a part is hovered so you learn its friendly name before clicking. */
export function HoverTag() {
  const { t } = useTranslation()
  const hovered = useStore((s) => (s.tour >= 0 ? null : s.hovered))
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const move = (e: PointerEvent) =>
      ref.current && (ref.current.style.transform = `translate(${e.clientX + 16}px, ${e.clientY + 16}px)`)
    addEventListener('pointermove', move)
    return () => removeEventListener('pointermove', move)
  }, [])
  return (
    <div ref={ref} className="hovertag" hidden={!hovered} aria-hidden>
      {hovered && (
        <>
          <b>{t(`parts.${hovered}.nick`)}</b>
          <span>{t(`parts.${hovered}.name`)}</span>
        </>
      )}
    </div>
  )
}
