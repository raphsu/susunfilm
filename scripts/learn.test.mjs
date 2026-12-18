import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import {
  isVisible,
  visibleLessons,
  groupByTrack,
  neighbors,
  resolveSteps,
  learnRoutes,
} from '../src/lib/learn.ts'

const L = (slug, track, order, status) => ({
  id: slug, slug, track, order, title: slug, excerpt: '', status,
})
const T = id => ({ id, zh: id, en: id, lead: '' })

describe('isVisible', () => {
  test('production 只放行 verified', () => {
    assert.equal(isVisible('verified', true), true)
    assert.equal(isVisible('draft', true), false)
    assert.equal(isVisible('review', true), false)
    assert.equal(isVisible(undefined, true), false)
  })
  test('dev 全部顯示', () => {
    assert.equal(isVisible('draft', false), true)
  })
})

describe('visibleLessons', () => {
  test('production 只留 verified，並依 order 由小到大', () => {
    const items = [L('c', 'photo', 3, 'verified'), L('x', 'photo', 2, 'draft'), L('a', 'photo', 1, 'verified')]
    assert.deepEqual(visibleLessons(items, true).map(l => l.slug), ['a', 'c'])
  })
})

describe('groupByTrack', () => {
  test('沒有可見課程的路徑不出現', () => {
    const tracks = [T('photo'), T('edit')]
    const items = [L('p1', 'photo', 1, 'verified'), L('e1', 'edit', 1, 'draft')]
    const groups = groupByTrack(tracks, items, true)
    assert.deepEqual(groups.map(g => g.track.id), ['photo'])
    assert.deepEqual(groups[0].lessons.map(l => l.slug), ['p1'])
  })
})

describe('neighbors', () => {
  const visible = [L('p1', 'photo', 1, 'verified'), L('e1', 'edit', 1, 'verified'), L('p2', 'photo', 2, 'verified'), L('p3', 'photo', 3, 'verified')]
  test('中間那課有上一課與下一課', () => {
    const n = neighbors(visible[2], visible)
    assert.equal(n.prev?.slug, 'p1')
    assert.equal(n.next?.slug, 'p3')
  })
  test('第一課沒有上一課，且不把其他路徑的課當鄰居', () => {
    const n = neighbors(visible[0], visible)
    assert.equal(n.prev, undefined)
    assert.equal(n.next?.slug, 'p2')
  })
})

describe('resolveSteps', () => {
  test('production 略過 draft 的課與不存在的 slug', () => {
    const items = [L('a', 'photo', 1, 'verified'), L('b', 'photo', 2, 'draft')]
    const steps = [
      { lessonSlug: 'a', note: 'na' },
      { lessonSlug: 'b', note: 'nb' },
      { lessonSlug: 'nope', note: 'nn' },
    ]
    const out = resolveSteps(steps, items, true)
    assert.deepEqual(out.map(s => [s.lesson.slug, s.note]), [['a', 'na']])
  })
})

describe('learnRoutes', () => {
  const lessons = [L('a', 'photo', 1, 'verified'), L('b', 'photo', 2, 'draft')]
  test('首頁沒放行時，即使有 verified 的課也不產生任何路徑', () => {
    assert.deepEqual(learnRoutes({ home: { status: 'draft' }, start: { status: 'verified' }, lessons }), [])
  })
  test('首頁放行、起點頁未放行：只有首頁與 verified 的課', () => {
    assert.deepEqual(
      learnRoutes({ home: { status: 'verified' }, start: { status: 'draft' }, lessons }),
      ['/learn', '/learn/a'],
    )
  })
  test('起點頁也放行時排在首頁之後、課程之前', () => {
    assert.deepEqual(
      learnRoutes({ home: { status: 'verified' }, start: { status: 'verified' }, lessons }),
      ['/learn', '/learn/start', '/learn/a'],
    )
  })
})

// ───── 資料完整性：讀真實的 src/content/learn.ts ─────
const data = await import('../src/content/learn.ts')

describe('學習區資料完整性', () => {
  const { learnTracks, lessons, learnHome, learnStart } = data

  test('有三條路徑，且每條路徑至少有一課', () => {
    assert.deepEqual(learnTracks.map(t => t.id), ['photo', 'edit', 'ai-edit'])
    for (const t of learnTracks) {
      assert.ok(lessons.some(l => l.track === t.id), `路徑 ${t.id} 沒有任何課`)
    }
  })
  test('課程 slug 不重複，且不是 start', () => {
    const slugs = lessons.map(l => l.slug)
    assert.equal(new Set(slugs).size, slugs.length)
    assert.ok(!slugs.includes('start'))
  })
  test('同一條路徑內 order 不重複，且每課的 track 都存在', () => {
    const ids = new Set(learnTracks.map(t => t.id))
    const seen = new Set()
    for (const l of lessons) {
      assert.ok(ids.has(l.track), `${l.slug} 的 track ${l.track} 不存在`)
      const key = `${l.track}:${l.order}`
      assert.ok(!seen.has(key), `${key} 重複`)
      seen.add(key)
    }
  })
  test('新手起點頁的每個步驟都指向存在的課', () => {
    assert.ok(learnStart.steps.length > 0)
    const slugs = new Set(lessons.map(l => l.slug))
    for (const s of learnStart.steps) assert.ok(slugs.has(s.lessonSlug), `${s.lessonSlug} 不存在`)
  })
  test('首頁標 verified 時一定有 https 的加入連結', () => {
    if (learnHome.status === 'verified') {
      assert.match(learnHome.joinUrl ?? '', /^https:\/\//)
    }
  })
  test('標 verified 的課一定有內文或影片', () => {
    for (const l of lessons.filter(l => l.status === 'verified')) {
      assert.ok((l.body && l.body.length > 0) || l.video, `${l.slug} 是 verified 卻沒有內容`)
    }
  })
})
