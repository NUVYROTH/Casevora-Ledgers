# AGENTS.md：記帳幫手（Casevora-Ledgers）

> 給接手的 AI 代理（Claude Code、Codex 等）和協作者看的專案說明。建立於 2027-01-01。
> 細節、歷史和最新決定以同資料夾的 `CLAUDE.md`（很長，第 2 節規則、第 4 節功能、第 5 節技術、第 6 節時間軸）為準；這份是摘要，兩者不一致時照 `CLAUDE.md`。
> 這個倉庫是**公開**的：這份檔案和任何 commit 都不要寫公司名稱、客戶或廠商資料、真實姓名、電子郵件、金鑰。

## 這是什麼、給誰用

個人記帳網頁，像聊天一樣打「午餐120」就記一筆。有月結表、固定收支、繳費狀態、薪資與加班請假、帳戶、負債、儲蓄與外幣、情境模擬、報表。Casevoras 系列裡的生活小工具，也是對外販售的商品之一（一次買斷）。

## 版本

| 版本 | 位置 | 說明 |
|---|---|---|
| 網址版 | 本倉庫 `main` → `https://nuvyroth.github.io/Casevora-Ledgers/` | 本機儲存，可裝成手機 App（PWA，`sw.js`） |
| 雲端版 | 私人 claude.ai Artifact「記帳幫手 雲端版」 | 資料同步到登入者的 claude.ai 帳號 |

- 主程式只有一份：`index.html`。雲端版用 `python3 cloud/build_artifact.py <輸出.html>` 產生，發布時一起帶 `fonts/`，capabilities `{db:{}, user:{}, downloads:true}`。

## 檔案

- `index.html`：整個 App。`sw.js`：離線快取（改檔要把版本號加一）。`manifest.webmanifest`、`icons/`、`fonts/`（字體都是 OFL 授權）。
- `cloud/`：雲端版的補丁與建置腳本。
- `CLAUDE.md`：**開工先讀**；之後用 `git log --oneline 9aa6abd..main` 看截點後的改動；做完補第 4、6 節。

## 修改流程

1. commit／push 到 `preview`；改了畫面要附電腦與手機 390 寬的截圖（假資料）。
2. 擁有者說「可以上線」才 fast-forward 到 `main`。
3. 上線後只給固定網址，不要叫擁有者加 `?v=數字`。

## 技術重點

- localStorage：`casevoraXiaozhang_v1`（紀錄）、`casevoraXiaozhang_v1_settings`（設定 `S`）；圖片 IndexedDB `casevoraLedgerPhotos`。讀進來都經過 `fixS`，新欄位要在那裡補預設值。
- 月總額只有一個來源 `ledgerMonth(M)`。
- 函式庫：SheetJS、xlsx-js-style、Google Fonts。測試用 Playwright（手機 `scrollWidth` 要等於 390）。
- 不寫使用者真實的金額、姓名、帳號到倉庫或 commit 訊息。

## Casevoras 系列共通規則

- 回覆擁有者一律用**繁體中文**，白話、短、先講結果；不要重複問已回答過的事。
- 程式碼裡**不能有任何金鑰**（API key、`service_role` 等）。
- 測試、截圖一律用**假資料**（例：王小明、作業員 A、0912-345-678、TEST-001），電腦與手機（約 390 寬）尺寸都要看，手機不能左右捲動。
- 頁面上的誠實文案（本機儲存・僅在此裝置此瀏覽器有效・請勿用無痕視窗・定期下載備份）不能拿掉。
- 每一頁都有使用說明；改功能時要**同一次**把說明一起改。
- 刪除要先確認，資料先進「最近刪除」（30 天）。
- 沒有擁有者一句「可以上線」（或同意直接上線的話），不要合併到 `main`。
- 這個雲端工作環境常常連不到 `*.github.io`，沒辦法親自看線上版時要老實說。
