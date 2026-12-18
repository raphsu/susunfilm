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

/**
 * ⚠️ 以下標題、摘要與首頁文字都是我起的初稿（2026-12-18），全部 draft。
 * 課程沒有內文，等蘇珊備課後再填；確認過才改 verified。
 */
export const learnTracks: Track[] = [
  { id: 'photo', zh: '攝影入門', en: 'PHOTO', lead: '從手機開始，把眼前的日常拍好。' },
  { id: 'edit', zh: '剪輯入門', en: 'EDIT', lead: '用 Edits 把素材剪成一支片。' },
  { id: 'ai-edit', zh: 'AI 剪輯入門', en: 'AI EDIT', lead: '用 Claude 操作 Edits 桌機版剪片。需要 Apple 晶片的 Mac 與終端機。' },
]

const draft = 'draft' as const

export const lessons: Lesson[] = [
  { id: 'exposure-basics', slug: 'exposure-basics', track: 'photo', order: 1, title: '曝光三要素', excerpt: '光圈、快門、ISO 怎麼一起決定一張照片的亮度。', status: draft },
  { id: 'composition', slug: 'composition', track: 'photo', order: 2, title: '構圖', excerpt: '怎麼安排畫面裡的東西，讓人一眼看到重點。', status: draft },
  { id: 'reading-light', slug: 'reading-light', track: 'photo', order: 3, title: '看光', excerpt: '先看光從哪裡來，再決定站在哪裡拍。', status: draft },
  { id: 'phone-shooting', slug: 'phone-shooting', track: 'photo', order: 4, title: '手機也能拍好', excerpt: '一支手機就夠：拿穩、對焦、曝光與常用設定。', status: draft },

  { id: 'organize-footage', slug: 'organize-footage', track: 'edit', order: 1, title: '素材整理', excerpt: '開始剪之前，先把素材分好、命名好。', status: draft },
  { id: 'rough-cut', slug: 'rough-cut', track: 'edit', order: 2, title: '粗剪', excerpt: '先把故事順序排出來，再談細節。', status: draft },
  { id: 'rhythm-and-music', slug: 'rhythm-and-music', track: 'edit', order: 3, title: '節奏與配樂', excerpt: '剪點、節奏和音樂怎麼互相配合。', status: draft },
  { id: 'color', slug: 'color', track: 'edit', order: 4, title: '調色', excerpt: '讓整支片的顏色看起來是同一個地方、同一天。', status: draft },
  { id: 'export', slug: 'export', track: 'edit', order: 5, title: '輸出', excerpt: '剪完之後，怎麼輸出成可以分享的檔案。', status: draft },

  { id: 'ai-edits-overview', slug: 'ai-edits-overview', track: 'ai-edit', order: 1, title: '認識 Edits 桌機版', excerpt: '用 AI 剪片是什麼意思、需要準備什麼。', status: draft },
  { id: 'ai-edits-server', slug: 'ai-edits-server', track: 'ai-edit', order: 2, title: '打開自動化伺服器', excerpt: '下載 Edits 桌機版，打開讓 AI 連進來的開關。', status: draft },
  { id: 'ai-edits-connect-claude', slug: 'ai-edits-connect-claude', track: 'ai-edit', order: 3, title: '把 Claude 接上 Edits', excerpt: '複製 Edits 給的指令，讓 Claude 連上它。', status: draft },
  { id: 'ai-edits-open-project', slug: 'ai-edits-open-project', track: 'ai-edit', order: 4, title: '打開專案，解鎖工具', excerpt: '為什麼要先打開專案，Claude 才用得到剪輯工具。', status: draft },
  { id: 'ai-edits-first-cut', slug: 'ai-edits-first-cut', track: 'ai-edit', order: 5, title: '第一次請 AI 剪一支片', excerpt: '從素材到第一個版本，一步一步看 Claude 怎麼剪。', status: draft },
  { id: 'ai-edits-adjust', slug: 'ai-edits-adjust', track: 'ai-edit', order: 6, title: '事後調整', excerpt: 'AI 剪完之後，哪裡可以再改、怎麼改。', status: draft },
]

export const learnHome: LearnHome = {
  title: '生活影像共學社群',
  lead: '把日常拍好、剪好，大家一起學。',
  intro: [
    '這裡是一群想把日常拍好、剪好的人，一起學、一起看素材的地方。',
    '大家帶著自己的片段來，一起看、一起討論怎麼拍、怎麼剪。',
  ],
  status: 'draft',
}

export const learnStart: LearnStart = {
  title: '從這裡開始',
  lead: '不知道先學什麼？照這個順序走。',
  steps: [
    { lessonSlug: 'exposure-basics', note: '先懂亮度是怎麼來的。' },
    { lessonSlug: 'composition', note: '再學怎麼安排畫面。' },
    { lessonSlug: 'organize-footage', note: '拍完之後，先把素材整理好。' },
    { lessonSlug: 'rough-cut', note: '用 Edits 剪出第一個版本。' },
    { lessonSlug: 'ai-edits-overview', note: '有 Apple 晶片的 Mac，可以試試讓 AI 幫你剪。' },
  ],
  status: 'draft',
}
