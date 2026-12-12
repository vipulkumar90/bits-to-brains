import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Sprite } from '../pixel/Sprite'
import { star } from '../pixel/sprites'
import { awardStar, blip, useStars } from './progress'

/** One small challenge per level. When `solved` turns true the star is earned (and saved). */
export function Goal({ id, solved }: { id: string; solved: boolean }) {
  const { t } = useTranslation()
  const has = useStars().includes(id)
  useEffect(() => {
    if (solved && awardStar(id)) blip(990, 0.18)
  }, [solved, id])
  const done = has || solved
  return (
    <p className="goal" role="status">
      <Sprite art={star(done)} scale={3} />
      <span>
        {t(`lvl.${id}.goal`)} {done && <b className="on">{t('ui.done')}</b>}
      </span>
    </p>
  )
}
