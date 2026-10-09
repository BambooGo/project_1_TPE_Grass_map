# 雙北草地野餐地圖：分享、更新與資安

## 每週自動更新

網站可放到 GitHub Pages；`.github/workflows/weekly-updates.yml` 會在每週一 08:30（台灣時間）更新 8 個地點的 7 日天氣預報，並整理近期官方公園公告。超過 45 天的公告不會當成最新消息顯示；若沒有近期公告，頁面會提供官方公告列表連結。第一次部署前，先在 GitHub repository 的 Settings → Pages 啟用 `main` branch 的 `/root`，再到 Actions 手動執行 **Update picnic map data**。之後排程會自動更新 `data/updates.json`。

更新器只向程式內固定的 HTTPS 網域讀取文字／JSON，驗證回應格式後只寫入 `data/updates.json`；沒有 API 金鑰、登入、資料庫或刪除其他檔案的指令。若來源中斷或格式不符，工作流程會失敗並保留上次的資料。公告是相關官方消息整理，不代表公園即時開放狀態；使用前仍要點開公告確認。Open-Meteo 免費 API 條款適用非商業用途；若網站用於商業用途，需先更換合適授權的天氣來源。

排程由 GitHub Actions 執行，可能延遲；需要立即更新時，可在 repository 的 Actions 頁面手動執行。GitHub Pages 不會套用 `_headers`，頁面自身仍設有 CSP；若部署至支援 `_headers` 的靜態主機，也會套用安全標頭。

## 為什麼會顯示 access blocked？

`outputs/index.html` 是靜態網站，不能把 `C:\...\index.html` 這種本機路徑分享給別人。某些瀏覽器與 Codex 預覽也會阻擋 `file://` 頁面載入外部地圖資源。請用 HTTPS 靜態網站網址開啟。

本機測試可以在 `outputs` 資料夾執行：

```powershell
python -m http.server 8080
```

再開啟 `http://localhost:8080`。這只是本機測試，不是分享網址。

## 僅分享靜態頁面：Netlify Drop

1. 到 https://app.netlify.com/drop
2. 將整個 `outputs` 資料夾拖曳上傳。
3. Netlify 會產生一個 HTTPS 網址，可直接分享。
4. `_headers` 會一併套用基本安全標頭。

Netlify Drop 不會執行本專案的 GitHub Actions 排程；要自動更新，請使用下方的 GitHub Pages 方式。

## 最適合長期更新：GitHub Pages

1. 建立 GitHub repository。
2. 將整個網站資料夾內容（包含隱藏的 `.github` 資料夾，以及 `scripts`、`data`）上傳到 repository 根目錄。GitHub Pages 不會套用 `_headers`，但檔案可保留供其他主機使用。
3. 在 Settings → Pages 選擇 `main` branch 與 `/root`。
4. 每次只修改 `spots.js` 裡的景點資料後 commit/push，網站會自動更新。不要把檔案改名，否則 `index.html` 會找不到資料。

repository 根目錄需保留以下結構：

```text
index.html
spots.js
data/updates.json
scripts/update_data.py
.github/workflows/weekly-updates.yml
_headers
README-部署與更新.md
```

GitHub Pages 網址通常會是 `https://你的帳號.github.io/儲存庫名稱/`。第一次啟用可能需要幾分鐘；若看到舊內容，請用無痕視窗或清除快取重新開啟。

如果要讓非工程使用者維護資料，下一版可把景點資料移到 Google Sheets／CMS，再由網站讀取；但那會增加第三方權限與資料驗證需求，目前版本刻意維持「無後端、無帳密、無 API 金鑰」。

## 目前已做的安全措施

- 沒有登入、密碼、付款、個資或伺服器端資料庫。
- 外部連結使用 `target="_blank"` 搭配 `rel="noopener"`。
- 提供 `X-Content-Type-Options`、`Referrer-Policy`、`Permissions-Policy`、`X-Frame-Options` 與 CSP 標頭範本。
- 禁止相機、麥克風與定位權限；地圖使用固定座標，不會讀取使用者位置。
- 導航連結只傳送景點座標到 Google Maps，不傳送使用者資料。

## 上線前建議

- 務必使用 HTTPS 與自有網域，不要在頁面內放 API key、管理員帳密或個資。
- 若未來接上 CMS／Google Sheets，請只使用公開的唯讀資料，並對景點名稱、描述、連結做白名單驗證與 HTML escape。
- 將 Leaflet、字型與地圖圖磚改成自家網域或鎖定版本的資源，避免第三方資源變動影響網站。
- 變更前保留 Git commit 或 Netlify deploy history，方便回復。
- 每次更新交通資訊前重新確認官方資料；目前內容是人工整理的靜態資料。
