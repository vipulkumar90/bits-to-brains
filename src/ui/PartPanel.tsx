import { useTranslation } from 'react-i18next'
import { motion, AnimatePresence } from 'motion/react'
import { useStars } from '../game/progress'
import { PART_IDS, useStore, type PartId } from '../state/store'
import { Bitsy } from './Hud'

/** The side panel (bottom sheet on phones) that explains the open part and offers its game. */
export function PartPanel({ still }: { still: boolean }) {
  const { t } = useTranslation()
  const view = useStore((s) => s.view)
  const phase = useStore((s) => s.phase)
  const select = useStore((s) => s.select)
  const setPhase = useStore((s) => s.setPhase)
  const stars = useStars()
  const open = view !== 'board' && phase === 'learn'
  const id = view === 'board' ? null : (view as PartId)
  const next = id ? PART_IDS[(PART_IDS.indexOf(id) + 1) % PART_IDS.length] : null
  return (
    <AnimatePresence>
      {open && id && (
        <motion.aside
          key={id}
          className="panel"
          aria-label={t(`parts.${id}.nick`)}
          initial={still ? false : { opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={still ? undefined : { opacity: 0, x: 40 }}
          transition={{ duration: 0.25, ease: [0.2, 0.9, 0.3, 1] }}
        >
          <button className="btn small" onClick={() => select('board')}>
            {t('ui.back')}
          </button>
          <p className="kicker">{t(`parts.${id}.name`)}</p>
          <h1>{t(`parts.${id}.nick`)}</h1>
          <p className="tag">{t(`parts.${id}.tag`)}</p>
          <Bitsy text={t(`parts.${id}.ana`)} still={still} />
          {id === 'cpu' && (
            <button className="btn" onClick={() => useStore.getState().setLab(true)}>
              🔬 {t('lab.open')}
            </button>
          )}
          <h2>{t('ui.didYouKnow')}</h2>
          <ul className="facts">
            {[0, 1, 2].map((i) => (
              <li key={i}>{t(`parts.${id}.facts.${i}`)}</li>
            ))}
          </ul>
          <div className="gamecard">
            <p className="kicker">{t('ui.goal')}</p>
            <h2>{t(`parts.${id}.game.title`)}</h2>
            <p>{t(`parts.${id}.game.how`)}</p>
            <button className="btn primary" onClick={() => setPhase('play')}>
              {stars.includes(id) ? '★ ' : ''}
              {t('ui.play')}
            </button>
          </div>
          {next && (
            <button className="btn small" onClick={() => select(next)}>
              {t('ui.next')}: {t(`parts.${next}.nick`)}
            </button>
          )}
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
