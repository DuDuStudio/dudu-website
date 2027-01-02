# `dudu-website` 功能與驗證清單

## 1. 公開路由清冊（30 頁預渲染＋3 頁靜態法務＋API）

### 母站（Dudu Technology Ltd. — Design System v3 Multi-Page IA）
| 路由 | 語系 | 性質 | 備註 |
|---|---|---|---|
| `/` | zh-TW | 預渲染 | 公司母站首頁（滿版海報、Gigra／Vettalon／DuDuClaw／Harbor Dusk 影帶、研究線實驗台與分頁入口） |
| `/en/` | en | 預渲染 | 公司母站英文首頁（同樣提供四格影帶與站點選單） |
| `/research/` | zh-TW | 預渲染 | 研究領域與技術圖譜（`.subpage-stage`＋可點擊方案 B 互動架構 SVG） |
| `/en/research/` | en | 預渲染 | 英文研究領域與技術圖譜互動頁 |
| `/enterprise/` | zh-TW | 預渲染 | 企業 AI 系統研發合作頁（原廠直洽 `0971-753-062`＋Future Corp 總經銷分流） |
| `/en/enterprise/` | en | 預渲染 | 英文企業合作頁（`noindex, follow`，可由英文選單或語言切換進入，回傳 HTTP 200） |
| `/privacy.html` | zh-TW | 靜態 HTML | 母站隱私權政策（無 Cookie Plausible＋個資法 §8） |
| `/terms.html` | zh-TW | 靜態 HTML | 母站服務條款（高雄地院管轄） |
| `/duduclaw/privacy/` | zh-TW | 靜態 HTML | **PR #14 保護區**（Google OAuth 隱私頁，嚴禁異動 `<body>`） |

繁中與英文首頁影帶及研究圖譜顯示 DuDuClaw 現行公開版 `v1.90.0`，母站六頁 JSON-LD 的 `softwareVersion` 為 `1.90.0`。首頁影帶的任務看板截圖擷取自 Console `v1.74.0`，並收錄於 `v1.89.1` 官方文件。

### Gigra 預熱站（中英各 12 頁，共 24 頁預渲染）
| 路徑前綴 | 路由清單 |
|---|---|
| `/gigra/`（zh-TW）與 `/en/gigra/`（en） | `/`、`features/`、`features/ai/`、`pricing/`、`waitlist/`、`release-notes/`、`manual/`、`privacy/`、`terms/`、`refund/` |
| 動作頁（`noindex, nofollow`、零 Plausible） | `waitlist/confirm/`、`waitlist/unsubscribe/`（`Referrer-Policy: no-referrer`、`Cache-Control: no-store`） |

### 伺服器端點（`server/index.mjs` 與 `nginx.conf` 對齊契約）
- `GET /health`：Cloud Run 健康檢查精確匹配（`200 ok`，`Cache-Control: no-store`；Nginx 對應 `location = /health`，`/health-check` 等前綴路徑嚴格回傳 `404`）。
- `GET|HEAD /.well-known/security.txt`：RFC 9116 資安通報檔精準白名單（`public/.well-known/security.txt` → `dist/.well-known/security.txt`，回傳 `200`、`Content-Type: text/plain; charset=utf-8`、`X-Content-Type-Options: nosniff`、`Cache-Control: public, max-age=3600` 與全套安全標頭；所有其他點開頭路徑、編碼變體如 `/%2ewell-known/security.txt`、尾斜線變體與目錄遍歷皆嚴格拒絕回傳 `400`／`404`）。
- `POST /api/gigra/waitlist`：同源 JSON 候補登記（Firestore 交易＋Resend Double Opt-in）。
- `POST /api/gigra/waitlist/confirm`、`POST /api/gigra/waitlist/unsubscribe`：驗證與永久刪除（URL fragment `#token=...` 傳遞）。
- `GET|HEAD /privacy`、`/privacy/` → `301 /privacy.html`；`GET|HEAD /terms`、`/terms/` → `301 /terms.html`（Node 與 Nginx 均於目標靜態檔存在時才重導，缺檔落回 `404` 且維持 `absolute_redirect off;` 防 Host header 注入；未存在之 `/en/privacy/`、`/en/terms/` 維持 `404`）。
- `GET|HEAD /(en/)?gigra/(confirm|unsubscribe)/?`：嚴格回傳 `404` JSON（`no-store`、`no-referrer`、`noindex, nofollow`、零分析 CSP），不 fallback 至 SPA。
- 未定義未知路徑（如 `/nonexistent-path-check/`、`/foo/bar`、`/health-check`、直接存取 `/404.html`）：嚴格回傳真實 `404` 固定 HTML（`public/404.html` → `dist/404.html`；`X-Robots-Tag: noindex, nofollow`、`Cache-Control: no-store`、全套 `always` 安全標頭與嚴格 CSP、零 inline script、零反射路徑與查詢字串），不再 Soft-200 回傳首頁；僅已知合法非動作頁 SPA 路由於未預渲染時允許 fallback 至 `/index.html`。

---

## 2. 重用驗證 CLI（限併發 2 防 Swap 飆高）

```sh
# 1. 安裝依賴
npm_config_maxsockets=2 UV_THREADPOOL_SIZE=2 GOMAXPROCS=2 npm ci --maxsockets=2

# 2. 全量品質與合規閘門（ESLint + Vite build + 30 頁預渲染 + compliance-gate.mjs）
GOMAXPROCS=2 UV_THREADPOOL_SIZE=2 npm run check

# 3. 伺服器、安全標頭、合規防漏、TRUSTED_PROXY_HOPS 與 UTM 透傳單元測試
GOMAXPROCS=2 UV_THREADPOOL_SIZE=2 npm test

# 4. 本機視覺與 RWD 活體驗證（以同一 PORT 啟動本機 server 後執行；外部 QA runner 與輸出目錄以環境變數傳入）
PORT="${PORT:-18880}"
QA_RUNNER="${QA_RUNNER:?Set QA_RUNNER to the local run-v3-qa.mjs path}"
QA_OUT_DIR="${QA_OUT_DIR:-./.qa-out/dudu-website-hardening}"

if ! PORT="$PORT" node -e 'import("node:net").then(({createServer})=>{const s=createServer();s.once("error",()=>process.exit(1));s.listen(Number(process.env.PORT),"127.0.0.1",()=>s.close(()=>process.exit(0)));})'; then
  echo "Port ${PORT} is already in use; set another PORT before running QA." >&2
  exit 1
fi

PORT="$PORT" TRUSTED_PROXY_HOPS=0 GOMAXPROCS=2 UV_THREADPOOL_SIZE=2 node server/index.mjs &
SERVER_PID=$!
trap 'kill "$SERVER_PID" 2>/dev/null || true' EXIT
READY=0
for _ in $(seq 1 30); do
  if ! kill -0 "$SERVER_PID" 2>/dev/null; then
    echo "Local server (PID ${SERVER_PID}) exited unexpectedly." >&2
    exit 1
  fi
  if curl -fsS "http://127.0.0.1:${PORT}/health" >/dev/null 2>&1; then
    READY=1
    break
  fi
  sleep 0.2
done
if [ "$READY" -ne 1 ]; then
  echo "Timed out waiting for local server on 127.0.0.1:${PORT}/health." >&2
  exit 1
fi

GOMAXPROCS=2 UV_THREADPOOL_SIZE=2 node "$QA_RUNNER" \
  --url "http://127.0.0.1:${PORT}" \
  --routes /,/en/,/research/,/enterprise/,/gigra/,/gigra/waitlist/ \
  --out-dir "$QA_OUT_DIR" \
  --cover-allow-busy-bg
```

---

## 3. 預期截圖與驗收矩陣

`run-v3-qa.mjs` 針對 6 條關鍵路由（`/`、`/en/`、`/gigra/`、`/en/gigra/`、`/gigra/waitlist/`、`/en/gigra/waitlist/`）於 4 種視口——`desktop-1610`（`1440×900`）、`desktop-169`（`1366×768`）、`mobile`（`390×844`）與 `reduced-motion`（`1440×900`，`?reducedMotion=1`）——產出首屏截圖、背景無字樣圖與 WCAG 2.1 像素對比稽核報告（輸出至 `$QA_OUT_DIR`，建議於本機測試時指定至外接建置磁碟），驗收門檻：
- **24/24 PASS**（6 路由 × 4 視口）、0 破圖（含收緊後 `img-src 'self' data:`）、0 水平溢位（`scrollWidth <= innerWidth`）、0 外部字型請求與 0 Console/Page Error。
- `desktop-1610` 與 `desktop-169` 全文字區塊通過 WCAG 2.1 像素對比稽核，首屏圖檔總量 `<= 800 KiB`。
- Mobile `<768px` 僅載入單張 `768×432` 靜態合成圖，零下載 4K 視差圖層，且首屏 H1 與主 CTA 皆完整可見；Waitlist 頁零視差。
- `reduced-motion` 模式下零可見元素停留在 `opacity: 0`。
- 行動版互動元件（含公司站與 Gigra 展開後的導覽選單連結 `.hud-drawer__grid a`、`.gx-navigation a`，以及 `.gx-nav-cta`、`.gx-demo-play`、`.gx-demo-toggle button`、`.gx-menu`、`.gx-language`、`.hud__menu`、`.hud__language`、`.cinema__index button`、表單輸入與提交鈕）觸控目標皆 `>= 44×44px`；Waitlist 提交鈕於 `<768px` 滿版寬。
- `/gigra/` 試聽 `<audio>` 採 `preload="none"`，首載零多餘音檔請求。

---

## 4. 核心紅線（不可違反）

1. **PR #14 `/duduclaw/privacy/` 保護區**：`public/duduclaw/privacy/index.html` 與 `dist/duduclaw/privacy/index.html` 的 `<body>` 須與 `origin/main` 逐位元組完全一致（`22,735 bytes`，SHA-256 `26c99ad70c075352f8b56c3adb986361f049ae847ee018ead0ec57032ef26ff9`），由 `scripts/compliance-gate.mjs` 強制鎖定。
2. **Waitlist 最小權限 Runtime SA 與釘選 Secret**：正式環境使用專屬 `gigra-waitlist-runtime` 服務帳戶（僅具 `gigra-waitlist` 專用 Firestore 資料庫層級條件權限），並於 Cloud Run 釘選明確 Secret 版本 `gigra-waitlist-resend-key:2`（嚴禁使用 `:latest` 無版號漂移；與 `docs/ops/gigra-waitlist-setup.md` 一致）。
3. **生產期 `TRUSTED_PROXY_HOPS` 防呆**：`NODE_ENV=production` 部署時須顯式設定 `TRUSTED_PROXY_HOPS`（依實際負載平衡器拓樸驗證，例如 `1`），避免全站訪客共用代理 IP 限流額度；未設定時伺服器啟動即輸出明確錯誤告警。
4. **安全標頭、靜態動作頁保護與合規掃描**：
   - `server/security.mjs`、`server/index.mjs` 與 `nginx.conf` 均送出 `Strict-Transport-Security: max-age=31536000`、嚴格 `img-src 'self' data:`，且不得送出已廢棄之 `X-XSS-Protection`。
   - 動作頁路由與直接存取其靜態 `index.html`（`/(en/)?gigra/waitlist/(confirm|unsubscribe)(/|/index.html)?`）一律回傳 `Cache-Control: no-store`、`Referrer-Policy: no-referrer`、`X-Robots-Tag: noindex, nofollow` 與零分析腳本 CSP；簡寫路徑（`/(en/)?gigra/(confirm|unsubscribe)(/|/index.html)?`）一律嚴格回傳 `404`。
   - 頁面的程式、樣式、字型與媒體均由同源提供。Plausible 以本地模組載入，只把統計事件送至 Plausible API。
   - `scripts/compliance-gate.mjs` 涵蓋 `src/`、`public/`、`dist/`、`docs/` 與根目錄 `.sh`，阻擋本機使用者家目錄、外接掛載磁碟區等主機絕對路徑與內部代號外洩，並驗證 `src/gigra/app-preview.html` 不含 `<script`、事件屬性、`javascript:` 或外部 `http(s)://` URL。
5. **候補 UTM 透傳**。從 URL 查詢字串讀取五個白名單鍵 `utm_source`、`utm_medium`、`utm_campaign`、`utm_content`、`utm_term`。每欄只接受登錄的公開活動標籤，輸入長度上限 64 字元。使用同分頁 `sessionStorage` 在雙語網站導覽與重載後帶入候補表單。確認及退訂頁排除 UTM 與所有分析腳本。
6. **匿名 cohort**。新紀錄依 UTC 首次提交日、語系及四層 UTM 原子累加，首次有效確認在七天內（含精確邊界）時才累加確認數。退訂與到期刪除個別紀錄後保留匿名計數。
