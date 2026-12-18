import { Link, useParams } from 'react-router-dom'
import { learnHome, learnTracks, lessons } from '../content/learn'
import { IS_PROD, isPublished } from '../lib/content'
import { neighbors, visibleLessons } from '../lib/learn'
import { Wrap } from '../components/PageHead'
import { Seo } from '../components/Seo'
import { StatusBadge } from '../components/StatusBadge'
import { VimeoEmbed } from '../components/VimeoEmbed'
import NotFound from './NotFound'

export default function LessonDetail() {
  const { slug } = useParams()
  const visible = visibleLessons(lessons, IS_PROD)
  const lesson = visible.find(l => l.slug === slug)
  if (!isPublished(learnHome.status) || !lesson) return <NotFound />

  const track = learnTracks.find(t => t.id === lesson.track)
  const { prev, next } = neighbors(lesson, visible)

  return (
    <>
      <Seo title={lesson.title} description={lesson.excerpt} path={`/learn/${lesson.slug}`} type="article" />
      <Wrap>
        <div className="mx-auto max-w-read">
          <div className="meta mb-4">{track?.zh} · {String(lesson.order).padStart(2, '0')}</div>
          <h1 className="text-[clamp(1.8rem,4vw,2.75rem)] font-bold leading-[1.3]">
            {lesson.title}
            <StatusBadge status={lesson.status} />
          </h1>
          <p className="mt-8 text-[1.1rem]">{lesson.excerpt}</p>

          {lesson.video && (
            <div className="mt-10">
              <VimeoEmbed vimeoId={lesson.video.vimeoId} title={lesson.video.title} />
            </div>
          )}

          {lesson.body ? (
            <div className="mt-10">
              {lesson.body.map((t, i) => (
                <p key={i} className={i === 0 ? 'leading-[2]' : 'mt-5 leading-[2] text-ink-soft'}>{t}</p>
              ))}
            </div>
          ) : (
            <>
              <div className="rule my-12" />
              <span className="meta">內文整理中</span>
              <p className="mt-3 text-ink-soft">這一課的完整內容還沒寫完。</p>
            </>
          )}

          <nav className="mt-16 flex justify-between gap-6 border-t border-rule pt-6 text-[14px]">
            {prev ? <Link to={`/learn/${prev.slug}`} className="link-quiet">← {prev.title}</Link> : <span />}
            {next ? <Link to={`/learn/${next.slug}`} className="link-quiet">{next.title} →</Link> : <span />}
          </nav>
          <Link to="/learn" className="link-quiet meta mt-10 inline-block">← 回到學習</Link>
        </div>
      </Wrap>
    </>
  )
}
