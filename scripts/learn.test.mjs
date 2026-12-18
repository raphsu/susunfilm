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
