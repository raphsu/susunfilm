# 生活影像共學社群｜學習區 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在蘇珊日常網站加上 `/learn` 學習區（學習首頁、新手起點頁、單課頁），全部先以草稿狀態備課，3 月前確認後才公開。

**Architecture:** 內容資料在 `src/content/learn.ts`（只用 `import type`，Node 可直接載入）。純邏輯（可見性、分組、上下課、路由清單）在 `src/lib/learn.ts`，同一份給瀏覽器頁面與 `scripts/routes.mjs` 用，所以 sitemap、預先渲染、導覽列的判斷不會分岔。頁面沿用日常誌的寫法。

**Tech Stack:** React 19、react-router-dom 7、Vite 6、Tailwind 4、TypeScript。測試用 Node 內建 `node:test`（Node 22 可直接讀 `.ts`），不新增任何套件。

**Spec:** `docs/superpowers/specs/2026-12-18-learn-community-design.md`

## Global Constraints

- 只有 `status: 'verified'` 的內容進 production build；dev 全部顯示（`src/lib/content.ts`）。
- 新路由必須同時進 `scripts/routes.mjs`，sitemap 與預先渲染共用它，否則上線後該頁是 404。
- 文案寫在 `src/content/*.ts`，不寫進元件。
- `src/content/learn.ts` 與 `src/lib/learn.ts` 只能用 `import type` 引入專案內其他檔案，不可碰 `import.meta.env`（Node 要直接載入它們）。
- 課文只寫蘇珊給的內容，不補編案例；剪輯課預設軟體是 Edits（Instagram 的剪輯 app），介面步驟以蘇珊提供的實際操作或截圖為準。
- 不新增 npm 套件，不做登入、留言、上傳、付費。
- 課程 slug 不可是 `start`（與 `/learn/start` 衝突）。
- 繁體中文文案；commit 訊息用繁體中文，結尾加兩行：`Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>` 與 `Claude-Session: https://claude.ai/code/session_01BvqH1nWihfiwuxxLkxiHRs`。
- 在 `claude/dazzling-volta-gpguee` 分支開發，不推別的分支，不開 PR。

## Review Focus

1. 學習首頁沒放行（draft）時，即使有課程標 `verified`，也不能出現在 sitemap、預先渲染或導覽列。（Task 1 `learnRoutes`）
2. 首頁標 `verified` 卻沒有加入社群連結，網站會上線一個壞按鈕。（Task 2 資料完整性測試）
3. 標 `verified` 的課程沒有內文也沒有影片，會公開一頁空課。（Task 2）
4. 兩課 slug 重複，或 slug 叫 `start`，會讓路由互相蓋掉。（Task 2）
5. 新手起點頁的步驟指向還沒放行或不存在的課，會產生指向 404 的連結。（Task 1 `resolveSteps`）

---

### Task 1: 純邏輯 `src/lib/learn.ts` 與測試

**Files:**
- Create: `src/lib/learn.ts`, `scripts/learn.test.mjs`
- Modify: `package.json`（加 script `"test": "node --test scripts/"`）
- Create（型別先行，內容放 Task 2）: `src/content/learn.ts` 只含型別與空資料，見下

**Interfaces:**
- Produces（`src/content/learn.ts` 先建立這些型別，Task 2 填資料）:
  - `type TrackId = 'photo' | 'edit' | 'ai-edit'`
  - `type Track = { id: TrackId; zh: string; en: string; lead: string }`
  - `type Lesson = { id: string; slug: string; track: TrackId; order: number; title: string; excerpt: string; body?: string[]; video?: { vimeoId: string; title: string }; status: Status }`
  - `type StartStep = { lessonSlug: string; note: string }`
  - `type LearnHome = { title: string; lead: string; intro: string[]; joinUrl?: string; status: Status }`
  - `type LearnStart = { title: string; lead: string; steps: StartStep[]; status: Status }`
- Produces（`src/lib/learn.ts`）:
  - `isVisible(status: Status | undefined, prod: boolean): boolean`：prod 只有 `verified` 為真；非 prod 一律為真
  - `visibleLessons(lessons: Lesson[], prod: boolean): Lesson[]`：過濾後依 `order` 由小到大
  - `groupByTrack(tracks: Track[], lessons: Lesson[], prod: boolean): { track: Track; lessons: Lesson[] }[]`：沒有可見課程的路徑不出現
  - `neighbors(lesson: Lesson, visible: Lesson[]): { prev?: Lesson; next?: Lesson }`：只看同一條路徑
  - `resolveSteps(steps: StartStep[], lessons: Lesson[], prod: boolean): { lesson: Lesson; note: string }[]`：找不到或不可見的課略過
  - `learnRoutes(data: { home: { status: Status }; start: { status: Status }; lessons: Lesson[] }): string[]`：只收 `verified`；首頁不是 `verified` 就回傳 `[]`；順序為 `/learn`、`/learn/start`（若放行）、各課 `/learn/<slug>`

- [ ] **Step 1: 建立 `src/content/learn.ts` 的型別與空資料**，`export const learnTracks: Track[] = []`、`lessons: Lesson[] = []`、`learnHome`（`status: 'draft'`）、`learnStart`（`status: 'draft'`）。檔頭註解寫明：只能用 `import type`、課程 slug 不可是 `start`、`order` 在同一條路徑內不可重複。
- [ ] **Step 2: 寫失敗的測試** `scripts/learn.test.mjs`（`node:test`，從 `../src/lib/learn.ts` 匯入）。用輔助函式 `L(slug, track, order, status)` 產生課程。斷言：
  - `isVisible('verified', true) === true`、`isVisible('draft', true) === false`、`isVisible(undefined, true) === false`、`isVisible('draft', false) === true`
  - `visibleLessons` 在 prod 只留 verified，且 `order` 3、1 的兩課排成 1、3
  - `groupByTrack` 在 edit 路徑全是 draft 時，prod 結果只含 photo
  - `neighbors` 對 photo 中間課回傳 prev 與 next，對第一課 `prev === undefined`，且不會把 edit 路徑的課當鄰居
  - `resolveSteps` 在 prod 略過 draft 的課與不存在的 slug
  - `learnRoutes`：home 為 draft 時即使有 verified 課也回 `[]`；home verified、start draft、課程為 verified a 與 draft b 時等於 `['/learn', '/learn/a']`；start 也 verified 時等於 `['/learn', '/learn/start', '/learn/a']`
- [ ] **Step 3: 跑測試確認失敗**：`npm ci && node --test scripts/`，預期 FAIL（找不到 `src/lib/learn.ts`）。
- [ ] **Step 4: 實作 `src/lib/learn.ts`**，簽名如上；純函式，無副作用。
- [ ] **Step 5: 跑測試確認通過**：`node --test scripts/`，預期全部 pass。
- [ ] **Step 6: `package.json` 加 `"test": "node --test scripts/"`，`npm test` 通過。**
- [ ] **Step 7: Commit**

```bash
git add src/content/learn.ts src/lib/learn.ts scripts/learn.test.mjs package.json
git commit -m "學習區：可見性與路由的純邏輯，附測試"
```

---

### Task 2: 課程資料與資料完整性測試

**Files:**
- Modify: `src/content/learn.ts`, `scripts/learn.test.mjs`

**Interfaces:**
- Consumes: Task 1 的型別。
- Produces: `learnTracks`、`lessons`、`learnHome`、`learnStart` 的初稿資料，全部 `status: 'draft'`。

- [ ] **Step 1: 在測試檔加「資料完整性」區塊**（讀真實資料）。斷言：
  - 所有 `lesson.slug` 不重複且都不等於 `'start'`
  - 同一條路徑內 `order` 不重複
  - 每個 `lesson.track` 都存在於 `learnTracks`
  - `learnStart.steps` 的每個 `lessonSlug` 都存在於 `lessons`
  - 若 `learnHome.status === 'verified'`，`learnHome.joinUrl` 必須是 `https://` 開頭的字串
  - 每個 `status === 'verified'` 的課程，`body` 有內容或有 `video`
- [ ] **Step 2: 跑測試**：目前資料為空，應全部通過（這些是守門測試，之後改資料才會擋）。
- [ ] **Step 3: 填入初稿資料。**
  - `learnTracks`：`photo`（攝影入門，`PHOTO`）、`edit`（剪輯入門，`EDIT`，lead 註明用 Edits 教學）、`ai-edit`（AI 剪輯入門，`AI EDIT`，lead 註明需要 Apple 晶片 Mac 與終端機）
  - `lessons`，全部 draft，無 `body`、無 `video`，`excerpt` 各一句描述主題：
    - photo：`exposure-basics` 曝光三要素、`composition` 構圖、`reading-light` 看光、`phone-shooting` 手機也能拍好
    - edit：`organize-footage` 素材整理、`rough-cut` 粗剪、`rhythm-and-music` 節奏與配樂、`color` 調色、`export` 輸出
    - ai-edit：`ai-edits-overview` 認識 Edits 桌機版、`ai-edits-server` 打開自動化伺服器、`ai-edits-connect-claude` 把 Claude 接上 Edits、`ai-edits-open-project` 打開專案解鎖工具、`ai-edits-first-cut` 第一次請 AI 剪一支片、`ai-edits-adjust` 事後調整
  - `learnHome`：title「生活影像共學社群」，lead 一句邀請語，`intro` 兩段說明（一起學、一起看素材），不寫具體日期與頻率，不設 `joinUrl`
  - `learnStart`：title「從這裡開始」，steps 依序列出每條路徑的第一課與後續課，`note` 一句話
- [ ] **Step 4: 再跑測試**：`npm test`，預期 pass。另跑 `npx tsc -b`，預期無錯。
- [ ] **Step 5: Commit**

```bash
git add src/content/learn.ts scripts/learn.test.mjs
git commit -m "學習區：課程初稿資料（全部 draft）與資料完整性測試"
```

---

### Task 3: 路由清單接上 sitemap 與預先渲染

**Files:**
- Modify: `scripts/routes.mjs`

**Interfaces:**
- Consumes: `learnHome`、`learnStart`、`lessons`（`src/content/learn.ts`）與 `learnRoutes`（`src/lib/learn.ts`）。
- Produces: `routes()` 回傳的清單包含 `learnRoutes(...)` 的每個路徑，`pri: '0.6'`、`freq: 'monthly'`，插在 `/journal/*` 之後、`/collaboration` 之前。

- [ ] **Step 1: 在 `scripts/routes.mjs` 檔頭靜態匯入** `../src/content/learn.ts` 與 `../src/lib/learn.ts`，並在 `routes()` 加入學習區路徑。
- [ ] **Step 2: 驗證草稿不外洩**：`npm run sitemap && grep -c learn public/sitemap.xml`，預期輸出 `0`；`git status` 應顯示 `public/sitemap.xml` 沒有變動（內容與之前相同，若日期造成差異，還原它：`git checkout public/sitemap.xml public/robots.txt`）。
- [ ] **Step 3: Commit**

```bash
git add scripts/routes.mjs
git commit -m "學習區：路由清單接上 sitemap 與預先渲染"
```

---

### Task 4: 頁面、導覽列與路由

**Files:**
- Create: `src/pages/Learn.tsx`, `src/pages/LearnStart.tsx`, `src/pages/LessonDetail.tsx`, `src/components/VimeoEmbed.tsx`, `src/lib/nav.ts`
- Modify: `src/App.tsx`, `src/components/Layout.tsx`, `src/content/site.ts`

**Interfaces:**
- Consumes: Task 1 與 2 的資料和函式；`IS_PROD`、`isPublished`（`src/lib/content.ts`）；`PageHead`、`Wrap`、`Seo`、`StatusBadge`、`NotFound`。
- Produces:
  - `VimeoEmbed({ vimeoId, title }: { vimeoId: string; title: string })`：16:9 的 `<iframe src="https://player.vimeo.com/video/{vimeoId}" loading="lazy">`
  - `visibleNav(): typeof site.nav`（`src/lib/nav.ts`）：`/learn` 項目只在 `isPublished(learnHome.status)` 為真時保留
  - 路由：`/learn`、`/learn/start`、`/learn/:slug`

- [ ] **Step 1: `site.ts` 的 `nav` 在「日常誌」後加** `{ zh: '學習', en: 'LEARN', to: '/learn' }`。
- [ ] **Step 2: 實作 `src/lib/nav.ts` 的 `visibleNav()`**，並讓 `Layout.tsx` 的頂部導覽、手機選單與頁尾都改用它，不再直接用 `site.nav`。
- [ ] **Step 3: `Learn.tsx`**：首頁未放行就回傳 `<NotFound />`。放行時顯示 `PageHead`（eyebrow `LEARN`）、`intro` 段落、有 `joinUrl` 才顯示「加入社群」按鈕、「從這裡開始」連結、`groupByTrack` 結果列出各路徑與可見課程（卡片樣式比照 `Journal.tsx`）。dev 顯示 `StatusBadge`。
- [ ] **Step 4: `LearnStart.tsx`**：未放行回傳 `<NotFound />`；放行時用 `resolveSteps` 列出有序步驟，每步連到該課。
- [ ] **Step 5: `LessonDetail.tsx`**：找不到、或首頁或課程不可見，回傳 `<NotFound />`；顯示標題、excerpt、`body` 段落（沒有內文顯示「內文整理中」，比照 `JournalDetail.tsx`）、有 `video` 時放 `VimeoEmbed`、`neighbors` 的上一課與下一課連結、回到學習區連結。
- [ ] **Step 6: `App.tsx` 加三條路由**（`learn`、`learn/start`、`learn/:slug`）。
- [ ] **Step 7: 型別與建置**：`npx tsc -b && npm run build`，預期成功，且 `ls dist | grep -c learn` 為 `0`（草稿不產出頁面）。
- [ ] **Step 8: 開發模式目視檢查**：`npm run dev`，開 `/susunfilm/learn`、`/susunfilm/learn/start`、`/susunfilm/learn/exposure-basics`，三頁都能顯示，導覽列出現「學習」，草稿有 `draft · 不會上線` 標籤。
- [ ] **Step 9: Commit**

```bash
git add src/pages src/components src/lib src/App.tsx src/content/site.ts
git commit -m "學習區：首頁、新手起點頁、單課頁與導覽列（草稿不公開）"
```

---

### Task 5: 備課工作底稿與放行流程驗證

**Files:**
- Create: `docs/LEARN-CURRICULUM.md`

**Interfaces:**
- Consumes: 全部前面的任務。

- [ ] **Step 1: 寫 `docs/LEARN-CURRICULUM.md`**，包含：三條路徑的課程表；每一課一個「需要蘇珊提供」清單（要講的重點、示範素材、Edits 的實際操作或截圖、影片的 Vimeo ID）；上線前必填（`joinUrl`、「一起看素材」的進行方式）；放行步驟（逐課把 `status` 改成 `verified`，最後改 `learnHome` 與 `learnStart`）。
- [ ] **Step 2: 用暫時修改驗證放行後的輸出**（不 commit）：把 `learnHome.status`、`learnStart.status` 與第一課改成 `verified`，補上 `joinUrl: 'https://example.com/join'` 與該課一段 `body`，然後 `npm run build`。預期：`dist/learn.html`、`dist/learn/start.html`、`dist/learn/exposure-basics.html` 存在，`dist/sitemap.xml`（或 `public/sitemap.xml`）含這三個網址，且 `dist/learn/composition.html` 不存在；`grep -c "學習" dist/index.html` 大於 0（導覽列出現）。
- [ ] **Step 3: 還原暫時修改**：`git checkout src/content/learn.ts public/sitemap.xml public/robots.txt`，再跑 `npm test && npm run build`，預期通過且 `ls dist | grep -c learn` 為 `0`。
- [ ] **Step 4: Commit 並推送**

```bash
git add docs/LEARN-CURRICULUM.md
git commit -m "學習區：備課工作底稿與放行流程"
git push -u origin claude/dazzling-volta-gpguee
```
