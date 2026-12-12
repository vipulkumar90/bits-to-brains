import { NavLink, Navigate, Route, Routes, Link, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { LANGUAGES } from './i18n'
import { useTheme } from './theme/useTheme'
import { useSound, useStars } from './game/progress'
import { Sprite } from './pixel/Sprite'
import { star } from './pixel/sprites'
import { LEVELS } from './levels/registry'
import { Home } from './levels/board/Home'

/** One level page: idea, widget, analogy, and zoom links to the neighbours. */
function LevelPage() {
  const { id } = useParams()
  const { t } = useTranslation()
  const i = LEVELS.findIndex((l) => l.id === id)
  if (i < 0) return <Navigate to="/" replace />
  const { Widget, size } = LEVELS[i]
  const prev = LEVELS[i - 1]
  const next = LEVELS[i + 1]
  return (
    <article>
      <p className="level-kicker">
        {t('ui.levelOf', { n: i + 1, total: LEVELS.length })} · {/\d/.test(size) && !size.includes('·') ? '~' : ''}
        {size}
      </p>
      <h1 className="level-title">{t(`lvl.${id}.name`)}</h1>
      <p className="idea">{t(`lvl.${id}.idea`)}</p>
      <div className="grid2">
        <section className="widget" aria-label={t(`lvl.${id}.name`)}>
          <p className="label">{t(`lvl.${id}.tip`)}</p>
          <Widget />
        </section>
        <aside className="analogy">
          <h3>{t('ui.analogy')}</h3>
          <p>{t(`lvl.${id}.analogy`)}</p>
        </aside>
      </div>
      <nav className="hop" aria-label={t('ui.zoom')}>
        {prev ? (
          <Link to={`/${prev.id}`}>
            {t('ui.zoomOut')}: {t(`lvl.${prev.id}.name`)}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link to={`/${next.id}`}>
            {t('ui.zoomIn')}: {t(`lvl.${next.id}.name`)}
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </article>
  )
}

export default function App() {
  const { t, i18n } = useTranslation()
  const { theme, toggle } = useTheme()
  const [sound, toggleSound] = useSound()
  const stars = useStars()
  const lang = i18n.language.startsWith('ja') ? 'ja' : 'en'
  return (
    <div className="app">
      <nav className="rail" aria-label={t('ui.levels')}>
        <ol>
          {LEVELS.map((l, i) => (
            <li key={l.id}>
              <NavLink
                to={`/${l.id}`}
                aria-label={t(`lvl.${l.id}.name`) + (stars.includes(l.id) ? `, ${t('ui.done')}` : '')}
              >
                <span className="tick" aria-hidden />
                <span>
                  <span className="num">{String(i + 1).padStart(2, '0')}</span>{' '}
                  {stars.includes(l.id) && <Sprite art={star(true)} scale={1} />}{' '}
                  <span className="name">{t(`lvl.${l.id}.name`)}</span>
                </span>
              </NavLink>
            </li>
          ))}
        </ol>
        <p className="scale" aria-hidden>
          30 cm → 0|1
        </p>
      </nav>
      <main>
        <div className="topbar">
          <button className="btn" aria-pressed={sound} onClick={toggleSound}>
            {t('ui.sound')}
          </button>
          <button className="btn" onClick={toggle}>
            {theme === 'dark' ? t('ui.light') : t('ui.dark')}
          </button>
          {LANGUAGES.map((l) => (
            <button
              key={l.code}
              className="btn"
              aria-pressed={lang === l.code}
              lang={l.code}
              onClick={() => void i18n.changeLanguage(l.code)}
            >
              {l.label}
            </button>
          ))}
        </div>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/:id" element={<LevelPage />} />
        </Routes>
      </main>
    </div>
  )
}
