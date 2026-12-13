import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { sfx } from '../game/sfx'
import { useStore } from '../state/store'
import { Bitsy } from './Hud'

/**
 * Bitsy pops up and explains whatever was just tapped. Any element with data-explain="key" triggers it
 * (text in `explain.<key>`), so new buttons get an explanation by adding one attribute and one string.
 */
export function Pop({ still }: { still: boolean }) {
  const { t, i18n } = useTranslation()
  const explain = useStore((s) => s.explain)
  const dismiss = useStore((s) => s.dismissExplain)

  useEffect(() => {
    const on = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest?.<HTMLElement>('[data-explain]')
      if (!el?.dataset.explain) return
      useStore.getState().explainThis(el.dataset.explain)
      sfx.pop()
    }
    document.addEventListener('click', on)
    return () => document.removeEventListener('click', on)
  }, [])

  // Stays long enough to read the whole line, then leaves by itself.
  useEffect(() => {
    if (!explain) return
    const ms = 3500 + t(`explain.${explain.key}`).length * 45
    const id = setTimeout(dismiss, ms)
    return () => clearTimeout(id)
  }, [explain, dismiss, t, i18n.language])

  if (!explain) return null
  return (
    <div className="pop" key={explain.n} role="status">
      <Bitsy text={t(`explain.${explain.key}`)} still={still} />
      <button className="btn small x" onClick={dismiss} aria-label={t('bitsy.close')}>
        ✕
      </button>
    </div>
  )
}
