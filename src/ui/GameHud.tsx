import { useTranslation } from 'react-i18next'
import { PART_IDS, useStore, type PartId } from '../state/store'

/** HUD for play + win phases: goal, live status (screen-reader friendly), progress, help, and the result card. */
export function GameHud() {
  const { t } = useTranslation()
  const { view, phase, status, action, unlock } = useStore()
  const { setPhase, select, restart, bumpAssist } = useStore.getState()
  if (view === 'board' || phase === 'learn') return null
  const id = view as PartId
  const next = PART_IDS[(PART_IDS.indexOf(id) + 1) % PART_IDS.length]
  return (
    <>
      <section className="gamehud" aria-label={t(`parts.${id}.game.title`)}>
        <p className="kicker">{t(`parts.${id}.game.title`)}</p>
        <p>{t(`parts.${id}.game.how`)}</p>
        <div
          className="meter"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(status.progress * 100)}
        >
          <i style={{ width: `${Math.round(status.progress * 100)}%` }} />
        </div>
        <p className="status" role="status" aria-live="polite">
          {status.text}
        </p>
        {phase === 'play' && action && (
          <button className="btn primary" disabled={action.disabled} onClick={action.run}>
            {action.label}
          </button>
        )}
        {phase === 'play' && (
          <div className="row">
            <button className="btn small" data-explain="assist" onClick={bumpAssist}>
              {t('ui.assist')}
            </button>
            <button className="btn small" data-explain="back" onClick={() => setPhase('learn')}>
              {t('ui.back')}
            </button>
          </div>
        )}
      </section>
      {phase === 'win' && (
        <section className="wincard" role="dialog" aria-label={t('ui.done')}>
          <p className="kicker">★ {t('ui.done')}</p>
          <h2>{t(`parts.${id}.game.title`)}</h2>
          <p className="kicker">{t('ui.inReal')}</p>
          <p>{t(`parts.${id}.game.win`)}</p>
          {unlock && (
            <p className="unlock" role="status">
              🎁 {t('rewards.new', { name: t(`rewards.${unlock.kind}.${unlock.value}`) })}{' '}
              <button className="btn small" onClick={() => useStore.getState().setRewardsOpen(true)}>
                {t('rewards.see')}
              </button>
            </p>
          )}
          <div className="row">
            <button className="btn" onClick={restart}>
              {t('ui.again')}
            </button>
            <button className="btn primary" onClick={() => select(next)}>
              {t('ui.next')}
            </button>
            <button className="btn" onClick={() => select('board')}>
              {t('ui.back')}
            </button>
          </div>
        </section>
      )}
    </>
  )
}
