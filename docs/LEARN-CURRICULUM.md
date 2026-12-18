# 學習區課程工作底稿

生活影像共學社群的課程總表與放行流程。設計見 `docs/superpowers/specs/2026-12-18-learn-community-design.md`。
課程資料在 `src/content/learn.ts`，目前全部是 `draft`（只有標題與一句摘要，沒有內文）。

## 課程總表

### 攝影入門
| 課 | slug | 需要蘇珊提供 |
|---|---|---|
| 1 曝光三要素 | `exposure-basics` | 要講的重點、示範照片 |
| 2 構圖 | `composition` | 重點、對照範例 |
| 3 看光 | `reading-light` | 重點、同一場景不同光線的照片 |
| 4 手機也能拍好 | `phone-shooting` | 手機機型與設定、示範 |

### 剪輯入門（用 Edits）
| 課 | slug | 需要蘇珊提供 |
|---|---|---|
| 1 素材整理 | `organize-footage` | 你的整理方式、Edits 的實際操作截圖 |
| 2 粗剪 | `rough-cut` | 示範素材、Edits 的實際操作截圖 |
| 3 節奏與配樂 | `rhythm-and-music` | 重點、配樂來源與授權說明 |
| 4 調色 | `color` | 先確認 Edits 有哪些調色功能，再決定這課怎麼寫 |
| 5 輸出 | `export` | Edits 的輸出設定與畫面 |

### AI 剪輯入門（Edits，需要 Apple 晶片 Mac）
備課底稿與待驗證清單在 `docs/LEARN-EDITS-REFERENCE.md`。

| 課 | slug |
|---|---|
| 1 認識 Edits 桌機版 | `ai-edits-overview` |
| 2 打開自動化伺服器 | `ai-edits-server` |
| 3 把 Claude 接上 Edits | `ai-edits-connect-claude` |
| 4 打開專案，解鎖工具 | `ai-edits-open-project` |
| 5 第一次請 AI 剪一支片 | `ai-edits-first-cut` |
| 6 事後調整 | `ai-edits-adjust` |

每一課要蘇珊在自己的電腦上實際操作一遍再提供；截圖要遮住金鑰與連接埠。

## 上線前必填

- `learnHome.joinUrl`：加入社群的連結（`https://` 開頭）。首頁標 `verified` 時沒填，`npm test` 會失敗。
- 「一起看素材」的進行方式（頻率、線上或實體、誰能參加），寫進 `learnHome.intro`。
- 開始日期（2027 年 3 月）確定後，再決定要不要寫進首頁。

## 放行步驟

1. 逐課把 `lessons` 裡的 `status` 改成 `'verified'`。標 `verified` 的課必須有 `body` 或 `video`，否則 `npm test` 會失敗。
2. 確認 `learnStart.steps` 指向的課都已放行（沒放行的步驟上線版會自動略過）。
3. 把 `learnStart.status` 改成 `'verified'`。
4. 最後才把 `learnHome.status` 改成 `'verified'`。首頁沒放行時，整個學習區（導覽列、sitemap、所有頁面）都不會出現。
5. `npm test && npm run build`，確認 `dist/learn.html` 與各課頁面都產生了，再推到 `main`。
