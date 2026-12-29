export const gigraLegal = {
  privacy: {
    'zh-TW': {
      title: 'Gigra 隱私權政策',
      updated: '2026-12-22',
      notice:
        '目前 Gigra 處於 0.4 封閉私測階段，尚未公開販售與收費。本政策依現行實作與《個人資料保護法》第 8 條誠實揭露資料處理邊界，公開販售前若有新增處理者或功能將同步公告。',
      sections: [
        {
          heading: '1. 資料控制者與聯絡窗口',
          paragraphs: [
            'Gigra 軟體、官網預熱頁與雲端 AI 服務由嘟嘟數位科技有限公司（Dudu Technology Ltd.，統一編號 94139082，登記地址：806002 高雄市前鎮區一心二路42號3樓）負責資料處理與保護。',
            '任何隱私權查詢、更正、退訂或刪除申請，請寄信至 info@dudustudio.monster。',
          ],
        },
        {
          heading: '2. 預設留在本機 Mac 的資料',
          list: [
            '工程檔與音訊素材：錄音、MIDI、歌詞、混音設定與版本紀錄預設儲存在你的 Mac 本機，除非你主動執行雲端 AI 工作，否則不會上傳至本公司伺服器。',
            '自有 AI 服務金鑰：你於設定中填入之 Anthropic 或 OpenAI API 金鑰僅存放於本機 Mac 登入鑰匙圈，不經 iCloud 同步，本公司亦無法取得；使用「人和 AI 一起改歌」時由你的 Mac 直接連線至該服務商。',
            '本機 MCP 連線：gigra-mcp 預設關閉，僅在本機於 Gigra 與你自行啟動的 AI 客戶端間運作，每次連線與修改皆須你在 App 內核准。',
            '使用統計狀態：目前 0.4 測試版未內建任何使用統計（telemetry）回傳程式。',
          ],
        },
        {
          heading: '3. 雲端 AI 處理與跨境傳輸邊界（RunPod US-IL-1）',
          paragraphs: [
            '使用雲端 AI（目前 0.4 封閉私測包含 SoulX vocal.sing、SoulX vocal.retake 與 ACE song.generate）時，你的輸入音訊、參考人聲、MIDI、歌詞與參數會先上傳至 Google Cloud Storage 台灣區（asia-east1）暫存，再傳送至 GPU 服務商 RunPod 位於美國伊利諾州資料中心（US-IL-1）之 GPU 主機進行推論處理。',
            '處理原則與保留期間：我們絕不將你的音訊、人聲或歌詞用於訓練或改良 AI 模型。輸入與參考音檔送至美國伊利諾州 RunPod（US-IL-1）GPU 主機處理後，系統會在工作結束（包含完成、失敗、逾時或取消）時刪除 GPU 主機上的工作暫存與台灣區暫存輸入檔；台灣區暫存設有失敗自動重試與約 1 天自動清理規則，產生之輸出結果約 7 天後自動刪除。',
            '權利與聲音同意：參考人聲可能涉及個人聲音特徵，你僅得上傳本人聲音或已取得本人明確同意之素材。',
          ],
        },
        {
          heading: '4. 帳號登入、更新檢查與金流處理者',
          list: [
            'Apple 與 Google 登入（僅雲端 AI 需要）：Apple 登入取得使用者識別碼與電子郵件（支援隱藏我的電子郵件）；Google 登入僅請求 openid 與 email 權限以驗證信箱，不要求姓名或頭像，登入權杖僅保存於 Mac 本機鑰匙圈。',
            '軟體更新檢查（Sparkle）：Gigra 預設每 24 小時檢查是否有新版，僅傳送 App 名稱、版本號與標準連線標頭（含 IP 位址），預設先問你確認，不會在未同意下自動安裝。',
            '公開販售後之金流（Polar MoR）：2027 年 3 月付費搶先體驗開放後，收款與稅務規劃由登錄商 Polar（備援 Paddle）代為處理；信用卡等付款資訊由登錄商直接處理，本公司不接觸或保存卡號。',
            '網站無 Cookie 統計：Gigra 官網頁面採用無 Cookie 之 Plausible Analytics（歐盟處理者 Plausible Insights OÜ）統計匿名彙總流量，不設定追蹤 Cookie。',
          ],
        },
        {
          heading: "5. 候補名單資料用途",
          paragraphs: [
            "候補名單由嘟嘟數位科技有限公司（Dudu Technology Ltd.，統一編號 94139082，地址 806002 高雄市前鎮區一心二路42號3樓）蒐集，基於您的明確同意（以雙重驗證留存確認紀錄），僅用於通知 Gigra 上市、測試資格與重大版本更新。名單資料不出售、不出租，也不提供予第三方作廣告用途。",
            "電子郵件地址為登記必填，用於寄送雙重驗證信與上述通知。目前主要使用的 DAW 及主要創作類型為兩道選填問題，僅供相容性開發優先序與分批測試邀請參考。未填寫不影響加入名單。",
            "提交表單時會一併記錄介面語系（zh-TW／en）及造訪來源參數（UTM），用於決定信件語言及評估推廣管道成效。公開活動標籤可在同分頁工作階段保留，供重新整理及站內導覽使用。網站不使用跨站廣告 Cookie。",
            "驗證期間為 7 天，有效期間重寄維持原到期時間。連結到期後即失效，若在自動刪除前重新登記，可開啟新的驗證期間。未驗證且到期的紀錄由 Firestore TTL 自動刪除，通常於 24 小時內完成。已驗證紀錄保存至您使用信件內的退訂刪除連結、來信請求刪除或候補名單計畫結束為止。刪除會一併清除電子郵件、兩題選填回答、語系與來源參數。依日期、語系及公開活動標籤分組的匿名提交與確認總數會保留。主機標準存取紀錄依資安維運需求另行保存，最長 30 天。",
            "候補名單資料儲存於 Google Cloud 台灣機房（asia-east1）。為寄送驗證信與通知信，電子郵件地址與信件內容會由 Resend 及其底層 Amazon SES 日本東京區域（ap-northeast-1）與服務商營運地區（美國）傳輸處理。",
            "您可自由選擇是否提供電子郵件。不提供僅無法接收上市、測試與版本更新通知，不影響網站瀏覽。您可依《個人資料保護法》第 3 條及適用隱私法規（含 GDPR），透過信件內退訂刪除連結或來信 info@dudustudio.monster 行使查詢、更正、撤回同意、停止利用或刪除權。撤回同意不影響撤回前依法進行的處理。",
          ],
        },
        {
          heading: '6. 當事人權利（《個資法》第 3 條）',
          paragraphs: [
            '你可以隨時來信 info@dudustudio.monster 請求查詢、閱覽、製給複製本、補充更正、停止處理利用或刪除我們所持有的個人資料與候補名單信箱。我們將於確認身分後依法定合理期限內回覆處理。',
          ],
        },
        {
          heading: "7. 候補名單與網站統計服務商",
          providers: [
            ["Google LLC", "https://cloud.google.com/terms/cloud-privacy-notice", "Google Cloud Firestore，用於儲存候補名單資料（台灣 asia-east1）。"],
            ["Plus Five Five, Inc.", "https://resend.com/legal/privacy-policy", "Resend 寄送確認信與上市／測試通知（美國營運，透過東京節點派送）。"],
            ["Amazon Web Services, Inc.", "https://aws.amazon.com/privacy/", "Amazon SES 為 Resend 提供郵件傳輸（日本東京 ap-northeast-1）。"],
            ["Plausible Insights OÜ", "https://plausible.io/privacy", "Plausible Analytics 提供無 Cookie 彙總流量統計（歐盟），不接收候補名單電子郵件。"],
          ],
        },
      ],
    },
    en: {
      title: 'Gigra Privacy Policy',
      updated: '2026-12-22',
      notice:
        'Gigra is currently in 0.4 private testing and is not charging publicly yet. This policy discloses our current implementation and personal data handling under Taiwan PDPA Article 8 and will be updated prior to public sale if processors change.',
      sections: [
        {
          heading: '1. Data Controller & Contact',
          paragraphs: [
            'Gigra, its preview website, and its cloud AI services are operated by Dudu Technology Ltd. (嘟嘟數位科技有限公司, Tax ID 94139082, 3F., No. 42, Yixin 2nd Rd., Qianzhen Dist., Kaohsiung City 806002, Taiwan).',
            'For privacy inquiries, corrections, unsubscribe or deletion requests, email info@dudustudio.monster.',
          ],
        },
        {
          heading: '2. Data That Stays on Your Mac',
          list: [
            'Projects & audio files: recordings, MIDI, lyrics, mix settings and version history stay on your Mac by default and are never uploaded unless you explicitly run a cloud AI job.',
            'Your own AI API keys: Anthropic or OpenAI keys are stored strictly in your Mac login keychain (not synced via iCloud) and never reach our servers. Timeline lyric/mix suggestions connect directly from your Mac to your chosen provider.',
            'Local MCP connections: gigra-mcp is off by default and operates locally between Gigra and your own AI client. Every connection and edit proposal requires your approval inside Gigra.',
            'Usage telemetry: current 0.4 test builds include no built-in usage telemetry.',
          ],
        },
        {
          heading: '3. Cloud AI Cross-Border Processing (RunPod US-IL-1)',
          paragraphs: [
            'When you run cloud AI (0.4 private testing covers SoulX vocal.sing, SoulX vocal.retake and ACE song.generate), your input audio, reference vocals, MIDI, lyrics and parameters are staged in Google Cloud Storage Taiwan (asia-east1) and sent to RunPod GPU hosts in Illinois, USA (US-IL-1) for inference.',
            'Retention & training boundary: we never use your audio, vocals or lyrics to train or improve AI models. Job inputs and reference vocals are processed on RunPod GPU hosts in Illinois, USA (US-IL-1), and working copies on the GPU host and Taiwan staging storage are deleted upon job completion (completed, failed, timed out or cancelled). Taiwan staging includes automatic retry alongside a ~1-day auto-cleanup rule, and generated outputs are cleaned up after ~7 days.',
            'Voice rights: you may only upload your own voice or reference vocals for which you hold explicit consent.',
          ],
        },
        {
          heading: '4. Sign-In, Updates, Payments & Website Analytics',
          list: [
            'Apple & Google Sign-In (cloud AI only): Apple Sign-In receives user identifier and email (including Hide My Email). Google Sign-In requests only openid and email scopes for verified email authentication—no name or profile photo. Tokens stay in your Mac keychain.',
            'Update checks (Sparkle): Gigra checks for updates about every 24 hours by sending app name, version and standard HTTP headers (including IP address). Updates ask before installing by default.',
            'Future payments (Polar MoR): when paid early access opens in March 2027, payments and taxes are planned to be handled by Merchant of Record Polar (Paddle backup). We never see or store card numbers.',
            'Cookieless website analytics: Gigra web pages use cookieless Plausible Analytics (EU processor Plausible Insights OÜ) for aggregate traffic statistics with no tracking cookies.',
          ],
        },
        {
          heading: "5. Waitlist Email Notice",
          paragraphs: [
            "The Gigra waitlist is operated by Dudu Technology Ltd. (Tax ID 94139082, 3F., No. 42, Yixin 2nd Rd., Qianzhen Dist., Kaohsiung City 806002, Taiwan). With your explicit consent, recorded through double opt-in, we use your entry solely for Gigra launch announcements, testing invitations and major release updates. We never sell, rent or share waitlist data with third-party advertisers.",
            "An email address is required to send your double opt-in message and waitlist updates. Your primary DAW and main type of creation are two optional questions used to prioritise compatibility work and group testing invitations. You can leave both blank and still join.",
            "We record your interface language (zh-TW/en) and referral parameters (UTM) when you submit the form. We use them to choose the language of your emails and measure campaign effectiveness. Public campaign labels may be saved for navigation and reloads in the same browser tab. The site uses no cross-site advertising cookies.",
            "A verification period lasts 7 days, and resending during that period keeps the same expiry. Links stop working at expiry. Signing up again before automatic deletion starts a new verification period. Firestore TTL automatically deletes expired, unverified entries, typically within 24 hours. Verified entries remain until you follow the unsubscribe and deletion link in an email, request deletion by email or the waitlist ends. Deletion removes your email address, both optional answers, language and referral parameters together. Anonymous signup and confirmation totals grouped by date, language and public campaign label are retained. Standard host access logs are kept separately for security for up to 30 days.",
            "Waitlist records are stored in Taiwan on Google Cloud (asia-east1). For verification and update emails, your email address and message content are processed through Resend and its underlying Amazon SES infrastructure in Tokyo, Japan (ap-northeast-1), as well as the provider’s US operating region.",
            "Providing an email address is your choice. If you decline, you can still browse the site and will not receive launch, testing or release emails. Under Taiwan’s Personal Data Protection Act and applicable privacy laws, including the GDPR, you can request access, correction, restriction or deletion or withdraw consent using the unsubscribe and deletion link or by emailing info@dudustudio.monster. Withdrawing consent does not affect prior lawful processing.",
          ],
        },
        {
          heading: '6. Your Rights',
          paragraphs: [
            'You may email info@dudustudio.monster at any time to access, export, correct, restrict or delete your personal data or waitlist subscription.',
          ],
        },
        {
          heading: "7. Waitlist and website analytics providers",
          providers: [
            ["Google LLC", "https://cloud.google.com/terms/cloud-privacy-notice", "Google Cloud Firestore stores waitlist entries in Taiwan (asia-east1)."],
            ["Plus Five Five, Inc.", "https://resend.com/legal/privacy-policy", "Resend sends confirmation, launch and testing emails (US operations, delivery through Tokyo)."],
            ["Amazon Web Services, Inc.", "https://aws.amazon.com/privacy/", "Amazon SES provides mail delivery for Resend in Tokyo, Japan (ap-northeast-1)."],
            ["Plausible Insights OÜ", "https://plausible.io/privacy", "Plausible Analytics provides cookieless aggregate traffic statistics in the EU and receives no waitlist email addresses."],
          ],
        },
      ],
    },
  },

  terms: {
    'zh-TW': {
      title: 'Gigra 服務與銷售條款',
      updated: '2026-12-22',
      notice:
        '誠實宣告：Gigra 目前處於 0.4 封閉私測階段，尚未公開收費。以下載明本軟體之授權架構與規劃條款；完整公開販售與結帳細則將於 2027 年 3 月付費搶先體驗開賣前正式公告。',
      sections: [
        {
          heading: '1. 營運主體與適用範圍',
          paragraphs: [
            'Gigra（macOS 數位音訊工作站）由嘟嘟數位科技有限公司（Dudu Technology Ltd.，統一編號 94139082，登記地址：806002 高雄市前鎮區一心二路42號3樓）開發並授權。',
            '公開販售時，付款與稅務規劃由登錄商（Merchant of Record）Polar（備援為 Paddle）代為處理，結帳時併同適用該登錄商之購買與稅務條款。',
          ],
        },
        {
          heading: '2. 買斷授權、試用與離線寬限',
          list: [
            '買斷定價：正式版定價 NT$3,490（US$99.99），包含 1.x 全系列更新；2027 年 3 月付費搶先體驗期間提供創始價 NT$2,490。2.0 主版本另提供升級方案。',
            '免費試用：購買前提供 30 天免費試用（離線環境下支援 7 天離線試用），供你確認本軟體在你的 Apple silicon Mac 與錄音環境中運作正常。',
            '裝置數與離線寬限：單份買斷授權可供同一使用者於最多 3 台 Mac 啟用，並提供 90 天離線寬限期。',
            '系統需求：僅支援 Apple silicon Mac 與 macOS 15 或更新版本，不支援 Intel Mac。',
          ],
        },
        {
          heading: '3. 私測功能與分軌移除提醒',
          paragraphs: [
            '2027 年 3 月搶先體驗版本仍處於持續演進階段，預計 2027 年 5 月推出 1.0 版。',
            '分軌與依賴分軌之 AI 樂手為私測保留功能；若於 0.6.0 發布前未能取得乾淨商業授權模型來源，將於 0.6.0 前移除並提前公告。',
          ],
        },
        {
          heading: '4. 雲端 AI 能力、點數與上傳權利責任',
          list: [
            '現行私測能力：0.4 私測階段涵蓋 SoulX（vocal.sing、vocal.retake 局部重唱）與 ACE（song.generate 編曲草稿）。',
            '透明扣點與退點：每次執行前顯示點數上限，你確認後才開始；工作失敗或未啟動時，預扣點數自動退回。點數包自購買起 12 個月內有效。',
            '素材合法授權與聲音同意：你上傳至雲端 AI 之任何音訊、歌詞與參考人聲，必須為你有權使用或已取得本人明確同意之素材，禁止冒充真人或從事侵權、違法行為。',
            '自有 API 金鑰與 MCP：透過你自有之 Anthropic／OpenAI API 金鑰或本機 MCP 客戶端執行之操作，其費用與合規責任依該服務條款辦理。',
          ],
        },
        {
          heading: '5. 智慧財產權與免責聲明',
          paragraphs: [
            '本軟體程式碼、介面設計與商標歸本公司或合法授權人所有。你使用本軟體自行創作之工程檔與音訊作品權利歸你所有。AI 產出可能與他人作品偶然相似，公開發行前應自行確認權利狀態。',
            '本軟體依「現況」提供，請定期備份重要工程檔；除法律強制規定或因本公司故意、重大過失所致外，本公司不就間接或衍生損失負責。',
          ],
        },
        {
          heading: '6. 準據法與管轄法院',
          paragraphs: [
            '本條款受中華民國法律管轄。因本條款所生爭議，雙方同意以臺灣高雄地方法院為第一審管轄法院；但法律另有專屬管轄或《消費者保護法》第 47 條所定消費訴訟管轄規定者，從其規定。',
          ],
        },
      ],
    },
    en: {
      title: 'Gigra Terms of Service & Sale',
      updated: '2026-12-22',
      notice:
        'Private testing notice: Gigra is currently in 0.4 private testing and is not charging publicly yet. This page states our licensing structure and planned terms; complete commercial sale terms will be published before paid early access opens in March 2027.',
      sections: [
        {
          heading: '1. Operator & Scope',
          paragraphs: [
            'Gigra (macOS digital audio workstation) is developed and licensed by Dudu Technology Ltd. (嘟嘟數位科技有限公司, Tax ID 94139082, 3F., No. 42, Yixin 2nd Rd., Qianzhen Dist., Kaohsiung City 806002, Taiwan).',
            'Once public sales begin, checkout, invoicing and tax handling are planned to be processed by Merchant of Record Polar (Paddle backup), subject to their checkout terms.',
          ],
        },
        {
          heading: '2. Perpetual License, Trial & Offline Grace',
          list: [
            'One-time license: US$99.99 (NT$3,490) including all 1.x updates; paid early access in March 2027 carries a founder price of NT$2,490. Major version 2.0 will offer separate upgrade pricing.',
            'Free trial: 30-day free trial (7-day offline trial) before purchase so you can verify Gigra on your Apple silicon Mac and audio setup.',
            'Activations & offline grace: one license covers up to 3 Macs owned by you with a 90-day offline grace period.',
            'System requirements: Apple silicon Mac and macOS 15 or later only. Intel Macs are not supported.',
          ],
        },
        {
          heading: '3. Private Testing & Stem Separation Notice',
          paragraphs: [
            'Paid early access in March 2027 is pre-1.0 software; version 1.0 is targeted for May 2027.',
            'Stem separation and stem-based AI players are held in private testing only and will be removed before version 0.6.0 unless a clean commercial license source is secured.',
          ],
        },
        {
          heading: '4. Cloud AI, Credits & Uploaded Material',
          list: [
            'Current private testing capabilities: SoulX (vocal.sing, vocal.retake) and ACE (song.generate).',
            'Transparent credits: Gigra displays the maximum credit cost before each job and starts only after your confirmation. Failed or unstarted jobs refund reserved credits automatically. Credit packs remain valid for 12 months from purchase.',
            'Rights & voice consent: you may only upload audio, lyrics and reference vocals that you own or have explicit permission to use. Impersonation, fraud and infringement are prohibited.',
            'Bring-your-own API keys & MCP: requests via your own Anthropic/OpenAI key or local MCP clients are governed by those providers’ terms and billed directly by them.',
          ],
        },
        {
          heading: '5. Intellectual Property & Disclaimers',
          paragraphs: [
            'Gigra software, UI and trademarks belong to Dudu Technology Ltd. or its licensors. You retain ownership of your original projects and recordings. Because AI output may coincidentally resemble existing works, you are responsible for clearance before commercial release.',
            'Gigra is provided "as is". Always keep backups of your projects. Liability limits apply only to the extent permitted by applicable law.',
          ],
        },
        {
          heading: '6. Governing Law & Jurisdiction',
          paragraphs: [
            'These terms are governed by the laws of the Republic of China (Taiwan). Any dispute shall be submitted to the Taiwan Kaohsiung District Court as the court of first instance, without limiting mandatory consumer forum rights under Article 47 of the Taiwan Consumer Protection Act or other mandatory local laws.',
          ],
        },
      ],
    },
  },

  refund: {
    'zh-TW': {
      title: 'Gigra 退款政策',
      updated: '2026-12-22',
      notice:
        '誠實宣告：Gigra 目前處於 0.4 封閉私測階段，尚未公開收費。完整販售與退款細則將於 2027 年 3 月付費搶先體驗公開販售前正式公告。',
      sections: [
        {
          heading: '1. 先試用再購買原則',
          paragraphs: [
            'Gigra 公開販售後將提供 30 天免費試用（支援 7 天離線試用）。請於付款前確認你的裝置符合系統需求（Apple silicon Mac、macOS 15 以上），並確認與你的音訊介面、MIDI 裝置及常用外掛相容。',
          ],
        },
        {
          heading: '2. 買斷授權退款原則（2027-03 開賣適用）',
          list: [
            '重複扣款、結帳金額錯誤，或在符合系統需求之 Mac 上無法安裝啟動且經原廠協助後仍無法解決者，提供全額退款。',
            '退款作業由登錄商 Polar（備援 Paddle）依原付款管道全額退回（不收取退費處理費）。',
            '數位內容解除權與法定消費者保護權利（含中華民國《消費者保護法》第 19 條及各適用地區強制規定）將依法於結帳流程明確告知與履行。',
            '分軌功能已事前標示為私測保留項目，若 0.6.0 前依服務條款移除，不構成退款事由。',
          ],
        },
        {
          heading: '3. 雲端 AI 點數退款原則',
          list: [
            '工作失敗自動退點：雲端 AI 工作失敗或未能開始執行時，預扣點數將自動退回帳戶，無須另行申請。',
            '已消耗點數：已用於完成雲端 AI 工作之點數不予退款。',
            '點數效期與服務終止：點數自購買起 12 個月內有效；若本公司終止雲端 AI 服務，將提前公告並依比例退還尚未到期且未使用之點數餘額。',
          ],
        },
        {
          heading: '4. 申請與聯絡方式',
          paragraphs: [
            '公開販售後如需申請退款或查詢訂單，請檢附訂單編號與購買電子郵件寄信至 info@dudustudio.monster，由嘟嘟數位科技有限公司（統一編號 94139082，登記地址：806002 高雄市前鎮區一心二路42號3樓）協助辦理。',
            '本政策準據法為中華民國法律，爭議管轄法院為臺灣高雄地方法院（不排除《消費者保護法》第 47 條等法定管轄規定）。',
          ],
        },
      ],
    },
    en: {
      title: 'Gigra Refund Policy',
      updated: '2026-12-22',
      notice:
        'Private testing notice: Gigra is currently in 0.4 private testing and is not charging publicly yet. Complete commercial refund terms will be published prior to paid early access in March 2027.',
      sections: [
        {
          heading: '1. Try Before You Buy',
          paragraphs: [
            'Once public sales open, Gigra includes a 30-day free trial (7-day offline trial). Please confirm before purchasing that your Mac uses Apple silicon on macOS 15 or later and that Gigra works with your audio interface, MIDI gear and plug-ins.',
          ],
        },
        {
          heading: '2. Perpetual License Refunds (Starting March 2027)',
          list: [
            'Full refunds are provided for duplicate charges, billing discrepancies, or verified inability to install or run on a supported Apple silicon Mac that we cannot resolve.',
            'Refunds are returned in full to the original payment method through Merchant of Record Polar (Paddle backup) with no refund processing fee.',
            'Statutory consumer rights—including Taiwan Consumer Protection Act Article 19 and mandatory regional digital-content withdrawal rules—are respected and disclosed explicitly at checkout.',
            'Stem separation is disclosed in advance as a private-testing item; its removal before 0.6.0 under the Terms does not constitute grounds for a refund.',
          ],
        },
        {
          heading: '3. Cloud AI Credits',
          list: [
            'Automatic refund on failure: credits reserved for a failed or unstarted cloud AI job are returned to your balance automatically.',
            'Used credits: credits consumed by completed cloud AI jobs are non-refundable.',
            'Validity & service sunset: credit packs are valid for 12 months from purchase. If cloud AI service is discontinued, unused unexpired credit balances will be refunded.',
          ],
        },
        {
          heading: '4. How to Request a Refund',
          paragraphs: [
            'Once public sales open, email info@dudustudio.monster with your order ID and purchase email. Operated by Dudu Technology Ltd. (Tax ID 94139082, 3F., No. 42, Yixin 2nd Rd., Qianzhen Dist., Kaohsiung City 806002, Taiwan).',
            'Governed by the laws of Taiwan (R.O.C.), with the Taiwan Kaohsiung District Court as the court of first instance (subject to mandatory consumer forum protections under Article 47 of the Taiwan Consumer Protection Act).',
          ],
        },
      ],
    },
  },
};
