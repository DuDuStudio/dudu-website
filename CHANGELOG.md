# Change log

## Unreleased

### Added
- 新增 Gigra 候補 CTA 事件，以及按 UTC 首次提交日、語系與四層 UTM 分組的匿名提交及七日內確認報表。
- 新增中英文研究與企業合作頁。中英選單都提供對應語言的企業合作入口。

### Changed
- Gigra 候補來源標籤可跨雙語頁面與重載傳遞，瀏覽器與候補 API 共用公開活動標籤清單。
- 母站首頁改為滿版海報及四格產品影帶，各頁以四角 HUD 與全螢幕雙語選單導覽。
- DuDuClaw Google 資料隱私頁跟上 v1.87.0：Gmail 一項改寫寄信確認方式：寄出草稿預設由提出要求的本人確認，管理員可改由指定的人核准；新增常設寄信授權（預設關閉），本人確認排程或技能寄出的樣張後，同一排程或技能寄給相同收件人、主旨相符的信不再逐封確認，每天有上限、每封通知本人，收件人或寄件、回覆對象不同或含附件時仍逐封確認，可隨時撤銷。權限範圍不變（仍為 gmail.readonly、gmail.compose）。中英文同步，最後更新日改為 2026-12-05。
- DuDuClaw Google 資料隱私頁跟上 v1.86.0：新增 Google 雲端硬碟寫入（drive，搭配 documents、spreadsheets）：管理員分別開啟建立、修改、搬移與移到垃圾桶，本人另外連結寫入權限，每次寫入預設由本人確認；不會永久刪除檔案、變更分享設定或讀取修訂版本與留言，寫入憑證只在本機主程式內使用。新增公司 Google 帳號登入（openid、email、profile），只用驗證過的帳號編號、信箱、姓名與網域建立帳號，不保留存取或更新權杖。公司層級授權段落補上寫入範圍與公司共用帳號的寫入同意；處理與儲存段補上移除寫入連線只刪本機憑證、不向 Google 撤銷。中英文同步，最後更新日改為 2026-11-29。
- DuDuClaw Google 資料隱私頁跟上 v1.85.0：日曆可編輯既有行程，並在每次確認後刪除行程（預設不寄通知信）；試算表可更新儲存格與建立新試算表；文件可取代文字與建立新文件；Gmail 可在既有討論串建立回覆草稿，並在每次確認後寄出既有草稿。這些都沿用原本的權限範圍。新增 Google Chat 傳送（chat.messages.create）：管理員開啟、本人另外授權後，每則訊息經本人確認才以本人帳號傳送。另補上原本漏列的 calendar.calendarlist.readonly，以及公司層級授權（服務帳號網域委派）由 Workspace 管理員核准、不經個人同意畫面的說明，v1.85.0 起公司層級授權可另外開啟 Google Chat 唯讀與 Google Chat 傳送。中英文同步，最後更新日改為 2026-11-25。
- DuDuClaw Google 資料隱私頁補上 v1.80.0 起可能要求的權限：Google Chat 唯讀（chat.spaces.readonly、chat.messages.readonly），以及 Meet 錄影匯入用的 meetings.space.readonly 與 drive.file；中英文同步，最後更新日改為 2026-11-06。
- 全站改用 C1 視覺識別：米白／海軍藍配色、銀灰公司輔色、DuDuClaw 琥珀與 Vettalon 藍綠產品色、4px 色條、Nunito Sans／Avenir Next 字型；首頁、隱私權政策、服務條款與 DuDuClaw Google 資料隱私頁一併更新，深色模式跟隨系統設定。
- 公司標誌換成 C1 標誌（導覽列、產品區、頁尾、法務頁、favicon、apple-touch-icon、JSON-LD logo）；導覽列與首頁標語的公司名稱改為 Dudu Technology Ltd.／嘟嘟數位科技有限公司。
- 產品區分成兩條產品線呈現，DuDuClaw 與 DuDuClaw OS 共用 DuDuClaw 標誌，Vettalon 使用自己的標誌。
- 新的 1200×630 og:image（og.png），Twitter 卡片改為 summary_large_image；JSON-LD 補上 legalName、taxID 與英文名稱。

### Fixed
- 未知路徑回傳 HTTP 404。隱私權與服務條款的目錄網址在對應頁面存在時回傳 301。
- Gigra 結構化資料補齊作者與發行組織的法定主體及地址，並更新公開產品版本索引。

- DuDuClaw Google 資料隱私說明補上 v1.78.0 的行為：中斷連線本身仍不刪除已保存內容，但會開一張管理員核准卡，核准後刪除能歸屬到該連線的記憶並留下收據；最後更新日改為 2026-10-31。
- 所有公司與產品標誌保留原始彩色 PNG；頁首、頁尾、法務頁與深色主題不再切換白色或公司單色圖。
- 所有品牌與圖示素材從 `Dudu_Brand_C1_Final` 正式包重新匯出，並記錄來源及成品 SHA-256，供後續核對。
- 導覽列、產品區、頁尾、法務頁與社群分享圖改用使用者指定的 `Dudu_Brand_C1_Final/01_Logos/` 正式 C1 PNG 圖片，移除向量描圖標誌的使用；深色模式也保留原始彩色版本。
- favicon、Apple 與 manifest 圖示重新由透明公司圖片匯出，移除原本不透明的米白底；深色模式也保留原色透明 PNG，更新圖示快取版本。
- 修正兩條產品線的銷售管道說法前後矛盾：首頁「原廠不直售」沒有限定產品，但 meta 描述與 llms.txt 寫 Vettalon 企業版由本廠直接提供。現在寫明 DuDuClaw 由總經銷 Future Corp 提供商業授權與導入、原廠不直售，Vettalon 企業版與商業授權由 Dudu Technology Ltd. 直接提供（關於、合作夥伴、聯絡、FAQ）；頁面 FAQ 與 llms-full.txt 逐題一致，新增 Vettalon 資料保護一題；JSON-LD 不再把 DuDuClaw 列為本公司直接提供的商品，改標由 Future Corp 提供。
- 修正 Vettalon 的資料流向說明：原本寫「碼不離機」「程式碼在你的機器上分析」，實際上 deep 模式接雲端模型時程式碼會送到該模型廠商（首頁、llms.txt、llms-full.txt）。

### Removed
- 舊金色 DUDU STUDIO 標誌（public/logo.png、src/assets/logo.png）、Vite／React 範本圖示，以及未被引用的 public/*.jpeg。
- 不再使用的自架字型套件 @fontsource-variable/inter、@fontsource-variable/geist-mono。

### Security
- 站點樣式與分析模組改用同源外部檔案，CSP 的 script-src 與 style-src 只允許同源。
- Preserve server security headers on static assets and the health response; use relative redirects behind Cloud Run and hide nginx version details. This changes hosting response configuration only, not the accepted public site build.
- Refresh the existing compatible npm dependency ranges to patched lockfile versions for the static website build and development tools. No framework major version or public product functionality changes.

- 沿用 MDS 視覺，重整官網閱讀路徑：定位、產品、工作情境、導入流程、原廠與夥伴、FAQ、下一步。
- 新增 DuDuClaw OS 介紹，明標 pre-GA、整碟映像的 QEMU 開機驗證紀錄；安裝器、部分功能與真機仍有未驗證流程。
- 新增明確標記的流程／工作情境示意，以原生 details 展開內容；不以示意取代實測證據。
- 新增正式合作夥伴 Future Corp 文字名牌及導入／培訓／支援分工，企業導入直接導流其官網，和原廠產品回饋／開源貢獻分開。
- 移除資料不出門、固定通道數、一鍵串接、固定發版及當日修補承諾，補充雲端 runtime 與外部工具的資料流向。
- 新增公開原始碼、授權、版本紀錄、問題追蹤與 OS 文件入口；手機保留主要導航。
- 更新 README 的實際 React 元件、CSS 結構、內容規則及驗證指令；同步更新 SEO 描述。
