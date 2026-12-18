import type { Status } from './site'

/**
 * 學習區（生活影像共學社群）的內容。文案都在這裡，不寫進元件。
 *
 * 規則：
 * - 這個檔案只能用 `import type` 引入專案內其他檔案，也不可碰 import.meta.env。
 *   scripts/routes.mjs 會直接用 Node 載入它。
 * - 課程 slug 不可是 `start`（與 /learn/start 衝突）。
 * - `order` 在同一條路徑（track）內不可重複。
 * - 只有 status: 'verified' 會進 production build（見 src/lib/learn.ts）。
 */
export type TrackId = 'photo' | 'edit' | 'ai-edit'

export type Track = { id: TrackId; zh: string; en: string; lead: string }

export type Lesson = {
  id: string
  slug: string
  track: TrackId
  order: number
  title: string
  excerpt: string
  body?: string[]
  video?: { vimeoId: string; title: string }
  status: Status
}

export type StartStep = { lessonSlug: string; note: string }

export type LearnHome = {
  title: string
  lead: string
  intro: string[]
  /** 加入社群的連結。首頁標 verified 時必填。 */
  joinUrl?: string
  status: Status
}

export type LearnStart = { title: string; lead: string; steps: StartStep[]; status: Status }

export const learnTracks: Track[] = []

export const lessons: Lesson[] = []

export const learnHome: LearnHome = { title: '', lead: '', intro: [], status: 'draft' }

export const learnStart: LearnStart = { title: '', lead: '', steps: [], status: 'draft' }
