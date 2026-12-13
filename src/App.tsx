import { useEffect, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { World } from './scene/World'
import { Dock, HoverTag, TopBar, Bitsy } from './ui/Hud'
import { PartPanel } from './ui/PartPanel'
import { GameHud } from './ui/GameHud'
import { reducedMotion } from './game/progress'
import { useTheme } from './theme/useTheme'
import { PART_IDS, syncHash, useStore } from './state/store'
import { sfx } from './game/sfx'
import { Rewards } from './ui/Rewards'
import { Pop } from './ui/Pop'
import { Lab } from './ui/Lab'

/** Cheap check: can this browser make a WebGL2 context at all? */
const hasWebGL = () => {
  try {
    return !!document.createElement('canvas').getContext('webgl2')
  } catch {
    return false
  }
}

export default function App() {
  const { t } = useTranslation()
  const { theme, toggle } = useTheme()
  const still = useMemo(() => reducedMotion(), [])
  const gl = useMemo(() => hasWebGL(), [])
  const view = useStore((s) => s.view)
  const quip = useStore((s) => s.quip)
  const touring = useStore((s) => s.tour >= 0)
  useEffect(() => syncHash(), [])
  // Brief "develop" flash on the canvas when the art style changes, so the swap does not feel like a glitch.
  const look = useStore((s) => s.look)
  useEffect(() => {
    if (still) return
    const el = document.querySelector('.world')
    el?.classList.remove('swap')
    void (el as HTMLElement | null)?.offsetWidth
    el?.classList.add('swap')
  }, [look, still])

  if (!gl) {
    // No WebGL: show every part as plain text so the lessons are still readable.
    return (
      <main className="nogl">
        <h1>{t('meta.title')}</h1>
        <p>{t('ui.noGl')}</p>
        {PART_IDS.map((id) => (
          <section key={id}>
            <h2>
              {t(`parts.${id}.nick`)} ({t(`parts.${id}.name`)})
            </h2>
            <p>{t(`parts.${id}.tag`)}</p>
            <p>{t(`parts.${id}.ana`)}</p>
          </section>
        ))}
      </main>
    )
  }
  return (
    <div className="stage">
      <World dark={theme === 'dark'} still={still} />
      <div className="hud">
        <TopBar dark={theme === 'dark'} toggleTheme={toggle} />
        {view === 'board' && (
          <div className="hintcard">
            <Bitsy
              text={quip ?? t('ui.hint')}
              still={still}
              onTap={() => useStore.getState().say(`bitsy.${Math.floor(Math.random() * 6)}`, 5000)}
            />
            {!still && (
              <button
                className={touring ? 'btn tourbtn' : 'btn primary tourbtn'}
                onClick={() =>
                  touring ? useStore.getState().stopTour() : (sfx.pop(), useStore.getState().startTour())
                }
              >
                {touring ? t('ui.stop') : `▶ ${t('ui.follow')}`}
              </button>
            )}
          </div>
        )}
        <PartPanel still={still} />
        <GameHud />
        <Dock />
        <HoverTag />
        <Rewards />
        <Pop still={still} />
        <Lab />
      </div>
    </div>
  )
}
