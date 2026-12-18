import { Link } from 'react-router-dom'
import { learnHome, learnTracks, lessons } from '../content/learn'
import { IS_PROD, isPublished } from '../lib/content'
import { groupByTrack } from '../lib/learn'
import { PageHead, Wrap } from '../components/PageHead'
import { Seo } from '../components/Seo'
import { StatusBadge } from '../components/StatusBadge'
import NotFound from './NotFound'

export default function Learn() {
  if (!isPublished(learnHome.status)) return <NotFound />
  const groups = groupByTrack(learnTracks, lessons, IS_PROD)

  return (
    <>
      <Seo title={learnHome.title} description={learnHome.lead} path="/learn" />
      <PageHead eyebrow="LEARN" title={learnHome.title} lead={learnHome.lead} />
      <Wrap>
        <StatusBadge status={learnHome.status} />
        <div className="max-w-read">
          {learnHome.intro.map((t, i) => (
            <p key={i} className={i === 0 ? 'leading-[2]' : 'mt-5 leading-[2] text-ink-soft'}>{t}</p>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap gap-4">
          <Link to="/learn/start" className="border border-ink px-6 py-3 text-[14px] transition-colors hover:border-moss hover:text-moss-text">
            從這裡開始
          </Link>
          {learnHome.joinUrl && (
            <a href={learnHome.joinUrl} target="_blank" rel="noreferrer" className="bg-moss-dark px-6 py-3 text-[14px] text-cream">
              加入社群
            </a>
          )}
        </div>

        <div className="mt-20 grid gap-14 md:grid-cols-3">
          {groups.map(({ track, lessons: items }) => (
            <section key={track.id}>
              <span className="meta">{track.en}</span>
              <h2 className="mt-2 text-[1.35rem] font-bold">{track.zh}</h2>
              <p className="mt-3 text-[14px] leading-relaxed text-ink-soft">{track.lead}</p>
              <ol className="mt-6 border-t border-rule">
                {items.map(l => (
                  <li key={l.id} className="border-b border-rule">
                    <Link to={`/learn/${l.slug}`} className="block py-4 transition-colors hover:text-moss-text">
                      <span className="meta mr-3">{String(l.order).padStart(2, '0')}</span>
                      {l.title}
                      <StatusBadge status={l.status} />
                    </Link>
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
      </Wrap>
    </>
  )
}
