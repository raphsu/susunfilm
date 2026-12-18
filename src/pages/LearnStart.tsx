import { Link } from 'react-router-dom'
import { learnHome, learnStart, lessons } from '../content/learn'
import { IS_PROD, isPublished } from '../lib/content'
import { resolveSteps } from '../lib/learn'
import { PageHead, Wrap } from '../components/PageHead'
import { Seo } from '../components/Seo'
import { StatusBadge } from '../components/StatusBadge'
import NotFound from './NotFound'

export default function LearnStart() {
  if (!isPublished(learnHome.status) || !isPublished(learnStart.status)) return <NotFound />
  const steps = resolveSteps(learnStart.steps, lessons, IS_PROD)

  return (
    <>
      <Seo title={learnStart.title} description={learnStart.lead} path="/learn/start" />
      <PageHead eyebrow="START" title={learnStart.title} lead={learnStart.lead} />
      <Wrap>
        <StatusBadge status={learnStart.status} />
        <ol className="max-w-read border-t border-rule">
          {steps.map(({ lesson, note }, i) => (
            <li key={lesson.id} className="border-b border-rule">
              <Link to={`/learn/${lesson.slug}`} className="block py-6 transition-colors hover:text-moss-text">
                <span className="meta mr-4">{String(i + 1).padStart(2, '0')}</span>
                <span className="font-medium">{lesson.title}</span>
                <span className="mt-2 block pl-9 text-[14px] text-ink-soft">{note}</span>
              </Link>
            </li>
          ))}
        </ol>
        <Link to="/learn" className="link-quiet meta mt-12 inline-block">← 回到學習</Link>
      </Wrap>
    </>
  )
}
