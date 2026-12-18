import type { Status } from '../content/site'
import type { Lesson, StartStep, Track } from '../content/learn'

/**
 * 學習區的純邏輯。瀏覽器頁面與 scripts/routes.mjs 共用，
 * 所以只能 `import type`，也不可碰 import.meta.env（prod 由呼叫端傳入）。
 */

/** production 只放行 verified；非 production 全部顯示。 */
export function isVisible(status: Status | undefined, prod: boolean): boolean {
  return !prod || status === 'verified'
}

export function visibleLessons(lessons: Lesson[], prod: boolean): Lesson[] {
  return lessons.filter(l => isVisible(l.status, prod)).sort((a, b) => a.order - b.order)
}

export function groupByTrack(
  tracks: Track[],
  lessons: Lesson[],
  prod: boolean,
): { track: Track; lessons: Lesson[] }[] {
  const visible = visibleLessons(lessons, prod)
  return tracks
    .map(track => ({ track, lessons: visible.filter(l => l.track === track.id) }))
    .filter(g => g.lessons.length > 0)
}

export function neighbors(lesson: Lesson, visible: Lesson[]): { prev?: Lesson; next?: Lesson } {
  const same = visible.filter(l => l.track === lesson.track).sort((a, b) => a.order - b.order)
  const i = same.findIndex(l => l.slug === lesson.slug)
  if (i < 0) return {}
  return { prev: same[i - 1], next: same[i + 1] }
}

export function resolveSteps(
  steps: StartStep[],
  lessons: Lesson[],
  prod: boolean,
): { lesson: Lesson; note: string }[] {
  const visible = visibleLessons(lessons, prod)
  return steps.flatMap(s => {
    const lesson = visible.find(l => l.slug === s.lessonSlug)
    return lesson ? [{ lesson, note: s.note }] : []
  })
}

/** build 時的路由清單，只收 verified。首頁沒放行就整個學習區都不產生。 */
export function learnRoutes(data: {
  home: { status: Status }
  start: { status: Status }
  lessons: Lesson[]
}): string[] {
  if (data.home.status !== 'verified') return []
  return [
    '/learn',
    ...(data.start.status === 'verified' ? ['/learn/start'] : []),
    ...visibleLessons(data.lessons, true).map(l => `/learn/${l.slug}`),
  ]
}
