# 嘟嘟數位科技有限公司官方網站（Dudu Technology Ltd.）

Dudu Technology Ltd.（嘟嘟數位科技有限公司）官方網站（`www.dudustudio.monster`），採「方案 B」三大分流門廳架構，提供雙語母站（`/` 繁中、`/en/` 英文）與 Gigra 誠實版預熱頁（`/gigra/*`、`/en/gigra/*`），並保留受保護之 Google OAuth 隱私頁（`/duduclaw/privacy/`）。

## 開發與驗證

```sh
npm ci
npm run dev
npm run lint
npm run build
npm run check
npm test
node server/index.mjs
```

- 技術棧：React 19、Vite 6、lucide-react、瑞士海報與滿版影帶原生 CSS Variables（`src/styles/c1-tokens.css`）與靜態 SSR 預渲染（`scripts/prerender.mjs`）。
- 字型與分析：全面採用本地自託管 `Uncut Sans`（`/fonts/UncutSans-Variable.woff2`，SIL OFL 1.1）搭配系統繁中字體堆疊，與本地託管的 Plausible Analytics 瀏覽器模組（MIT，版本 0.4.7）。分析事件送至 Plausible；網站的字型、樣式、程式與媒體由同源提供。
- `npm run build` 會先執行 `vite build`，再預渲染共 30 頁靜態 HTML（母站多頁架構 6 頁：`/`、`/en/`、`/research/`、`/en/research/`、`/enterprise/`、`/en/enterprise/` ＋ Gigra 中英各 12 頁含專屬法務頁）並生成 `dist/sitemap.xml`。
- `npm run check` 會串接 `npm run lint && npm run build && node scripts/compliance-gate.mjs`，自動檢查法務紅線、禁用字樣、PR #14 保護區完整性與必要靜態資產。

首頁底部四格索引切換 Gigra、Vettalon、DuDuClaw 與 Harbor Dusk 的實機畫面。各頁右上選單提供四個入口與雙語切換，可用 Escape 關閉並回到開啟選單的按鈕。抽屜尚未就緒時，頁首直接提供這四個連結。系統啟用減少動態效果時，影帶直接切換。

網站正式環境以 Node.js 22 同時提供 `dist/` 與同源候補名單 API。`npm test` 使用記憶體 Firestore 與假寄信服務，正式環境設定見 [Gigra 候補名單上線手冊](docs/ops/gigra-waitlist-setup.md)。有 Chrome 時，在建置後為 `npm test` 設定 `CHROME_BIN` 可加跑本機瀏覽器驗收。

Gigra 的候補 CTA 會傳遞公開活動 UTM，並依首次提交日期、語系及四層 UTM 統計提交與七天內確認。匿名報表 CLI 的用法見 [候補名單上線手冊](docs/ops/gigra-waitlist-setup.md#5-匿名-cohort-報表)。

## 專案結構

```text
src/
  main.jsx                     # 入口（載入站點 CSS 與 Router）
  Router.jsx                   # 母站多頁（/、/en/、/research/、/en/research/、/enterprise/、/en/enterprise/）與 Gigra 雙語 12 頁路由
  App.jsx                      # 母站頁面編排（首頁影帶、研究圖譜、企業合作）
  prerender-entry.jsx          # 靜態預渲染共用匯出（母站＋Gigra）
  styles/c1-tokens.css         # 瑞士海報與滿版影帶雙軌 Token 與深淺模式
  data/
    ecosystem.json             # 集團法定主體、事業線與頁尾落款 SSOT
    companyContent.js          # 母站多頁雙語文案、研究線互動預覽與 SEO Metadata
  components/
    BrandMark.jsx              # 原色透明 PNG 標誌
    Nav.jsx                    # 64px 雙態黏性導覽列（冷曜黑／純白切換、aria-current 與深淺鍵）
    Hero.jsx                   # 冷曜黑首屏（4K 視差壓暗融合＋公開版本索引列）
    SignalTopologyCanvas.jsx   # 互動研究訊號拓撲 Canvas（離視口暫停、reduced-motion 靜態）
    ResearchLabSwitcher.jsx    # 研究線活體實驗台（Vettalon／DuDuClaw／Gigra／港暮工作室切換）
    HomeRoutes.jsx             # 精簡分頁導流卡與原廠直洽列
    ResearchPage.jsx           # /research/ 與 /en/research/ 子頁（.subpage-stage＋工程原則）
    PlanBArchitectureSvg.jsx   # 可點擊互動方案 B 研發架構圖譜 SVG 與手機直排堆疊
    EnterprisePage.jsx         # /enterprise/ 企業 AI 系統研發合作與 Future Corp 分流
    SiteFooter.jsx             # ecosystem.json 驅動之 4 欄法定頁尾
  gigra/
    Gigra.jsx                  # Gigra 07A Console 誠實版預熱頁、A/B 試聽卡位與法務頁
    legalContent.js            # Gigra 雙語隱私、條款與退款專屬法務頁內容
    data.js                    # Gigra 路由、Metadata、OG 1200×630 與 JSON-LD
    content.json               # Gigra 雙語功能與 FAQ 資料
    gigra.css                  # Theme-Audio（07A Console）樣式
public/
  fonts/                       # 本地 UncutSans-Variable.woff2 與授權聲明
  brand/                       # C1 原色透明標誌 PNG
  gigra/                       # 07A Console 圖示與 1200×630 OG 圖（og-1200x630.png）
  duduclaw/privacy/index.html  # PR #14 Google OAuth 隱私頁保護區（2026-12-05 v1.87.0）
  privacy.html                 # 母站隱私權政策（含無 Cookie Plausible 與個資法 §8）
  terms.html                   # 母站服務條款（高雄地院管轄＋產品分流）
  llms.txt, llms-full.txt      # AI 檢索摘要
server/                        # 同源 HTTP、Firestore、Resend 與候補名單測試
scripts/
  prerender.mjs                # 26 頁靜態 HTML 與 sitemap.xml 預渲染腳本
  compliance-gate.mjs          # dist/ 自動化合規紅線閘門
```

## 品牌、產品與聯絡

- **法定主體**：嘟嘟數位科技有限公司（Dudu Technology Ltd.），統一編號 `94139082`
- **登記地址**：`806002 高雄市前鎮區一心二路42號3樓`
- **第一審管轄法院**：臺灣高雄地方法院（保留《消保法》§47 但書）
- **原廠聯絡**：`info@dudustudio.monster` · `0971-753-062` · [GitHub](https://github.com/zhixuli0406)
- **事業線分流**：
  - AI 系統與資安工具：Vettalon（Apache-2.0 開源含 `scan / hunt / toolchain audit`；Commercial Pro 含 Desktop / Enterprise Report）、DuDuClaw（含 DuDuClaw-OS pre-GA，台灣企業導入由總經銷 [Future Corp](https://www.futurecorp.tw/) 承接）
  - 創意科技與互動娛樂：Gigra（0.4 封閉私測，含 ToneLab Tech Preview）、港暮工作室（《打狗城隍錄》開發中）
  - 企業系統與 AI 工程研發諮詢（繁中首頁主顯，依個案書面合約約定）
