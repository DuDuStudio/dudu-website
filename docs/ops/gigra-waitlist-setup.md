# Gigra 候補名單上線手冊

以下是核准後的一次性設定。第 1 至 3 節使用有資源及 IAM 管理權限的帳號。第 4 節使用部署服務帳戶（`DEPLOYER_SA`）。請從審查通過的工作樹根目錄執行。

## 1. 建立台灣 Firestore 與 TTL

```bash
PROJECT_ID="${PROJECT_ID:?Set PROJECT_ID}" # <GCP_PROJECT_ID>
REGION=asia-east1
DATABASE_ID=gigra-waitlist
SERVICE=dudu-studio-website
RUNTIME_SA_NAME=gigra-waitlist-runtime
RUNTIME_SA="${RUNTIME_SA_NAME}@${PROJECT_ID}.iam.gserviceaccount.com"
DEPLOYER_SA="${DEPLOYER_SA:?Set DEPLOYER_SA}" # <DEPLOYER_SA>@<GCP_PROJECT_ID>.iam.gserviceaccount.com
SECRET_ID=gigra-waitlist-resend-key

gcloud services enable firestore.googleapis.com secretmanager.googleapis.com --project="$PROJECT_ID"
gcloud firestore databases create --project="$PROJECT_ID" --database="$DATABASE_ID" \
  --location="$REGION" --type=firestore-native --delete-protection
gcloud firestore fields ttls update expiresAt --project="$PROJECT_ID" \
  --database="$DATABASE_ID" --collection-group=waitlist_entries --enable-ttl
gcloud firestore databases describe --project="$PROJECT_ID" --database="$DATABASE_ID"
gcloud firestore fields ttls list --project="$PROJECT_ID" --database="$DATABASE_ID" \
  --collection-group=waitlist_entries
```

等 `waitlist_entries.expiresAt` 的 TTL 政策顯示 `ACTIVE`。每次新的驗證期間從送出登記起算 7 天，有效期間內重寄維持原到期時間。到期連結立即失效。若 TTL 尚未實體刪除紀錄，重新登記會開始新的驗證期間，並使舊連結失效。Firestore 通常在到期後 24 小時內實體刪除仍到期的紀錄。確認後會移除 TTL 欄位，退訂則直接刪除整筆文件。此專用庫維持預設停用 PITR，並請法務覆核未啟用 PITR 時 Firestore 仍有的歷史版本保留視窗與公開刪除用語。[Firestore TTL](https://docs.cloud.google.com/firestore/native/docs/ttl) · [Firestore PITR](https://docs.cloud.google.com/firestore/native/docs/pitr)

## 2. 建立服務帳戶與限定權限

```bash
gcloud iam service-accounts create "$RUNTIME_SA_NAME" --project="$PROJECT_ID" \
  --display-name="Gigra waitlist runtime"
gcloud projects add-iam-policy-binding "$PROJECT_ID" \
  --member="serviceAccount:$RUNTIME_SA" --role=roles/datastore.user \
  --condition="expression=resource.name == 'projects/$PROJECT_ID/databases/$DATABASE_ID',title=gigra-waitlist-database"
gcloud secrets create "$SECRET_ID" --project="$PROJECT_ID" \
  --replication-policy=user-managed --locations="$REGION"
gcloud secrets add-iam-policy-binding "$SECRET_ID" --project="$PROJECT_ID" \
  --member="serviceAccount:$RUNTIME_SA" --role=roles/secretmanager.secretAccessor
gcloud iam service-accounts add-iam-policy-binding "$RUNTIME_SA" --project="$PROJECT_ID" \
  --member="serviceAccount:$DEPLOYER_SA" --role=roles/iam.serviceAccountUser
```

[Firestore 資料庫層級 IAM 條件](https://docs.cloud.google.com/firestore/native/docs/manage-databases#configure_access_permissions)

## 3. 設定 Resend 及存入金鑰

1. Resend → Domains → `dudustudio.monster` → 確認網域已驗證且寄送區域為 Tokyo（`ap-northeast-1`）。若既有網域使用其他地區，先與原網域管理者確認搬遷方式與對現有寄信的影響。
2. 在該網域的 Configuration 關閉 Open Tracking、Click Tracking。API Keys → Create API Key → 選 Sending access，只授權 `dudustudio.monster`。
3. 新增到 Secret Manager。以下在 Bash 輸入金鑰時不回顯。**新建環境**請記下此次回傳的新版本號（`gigra-waitlist-resend-key:<VERSION>`）於第 4 節釘選；**現行正式環境**目前釘選版本為 `gigra-waitlist-resend-key:2`（嚴禁使用 `:latest`）。

```bash
read -rs -p 'Resend sending-only key: ' GIGRA_RESEND_KEY
printf '\n' >&2
printf '%s' "$GIGRA_RESEND_KEY" | gcloud secrets versions add "$SECRET_ID" \
  --project="$PROJECT_ID" --data-file=-
unset GIGRA_RESEND_KEY
```

[Resend 寄信區域](https://resend.com/changelog/multi-region-for-everyone/) · [開信與點擊追蹤](https://resend.com/blog/open-and-click-tracking) · [API 金鑰權限](https://resend.com/docs/dashboard/api-keys/permissions)

## 4. 放行後部署與核對

部署前在 Logs Router 對保存此服務請求記錄的 sinks 加上操作頁排除條件。正式信件使用 URL 片段，瀏覽器不會把 Token 放進 HTTP 請求網址。排除條件額外涵蓋外部寄出或人工貼上的查詢字串連結。確認其餘存取紀錄的目的地保存期不超過 30 天。以下以 `_Default` 為例，同樣檢查其他會接收本服務流量的 sinks 與前置負載平衡器。

```bash
gcloud logging sinks update _Default --project="$PROJECT_ID" \
  --add-exclusion='name=gigra-waitlist-action-urls,filter=resource.type="cloud_run_revision" AND resource.labels.service_name="dudu-studio-website" AND log_id("run.googleapis.com/requests") AND (httpRequest.requestUrl:"/gigra/waitlist/confirm" OR httpRequest.requestUrl:"/gigra/waitlist/unsubscribe")'
```

`TRUSTED_PROXY_HOPS` 從 `X-Forwarded-For` 的右側數起。下例以最右一筆由可信入口寫入客戶端 IP 為前提。切流前從現有網域入口驗證代理拓樸與這個數值，並確認呼叫端自帶的轉送標頭無法控制限流採用的 IP。限流是每個容器的 60 秒滑動視窗，同信箱 10 分鐘冷卻則由 Firestore 跨實例交易執行。

Secret 版本號**嚴禁使用 `:latest`**：
- **新建環境**：將 `GIGRA_SECRET_VERSION` 替換為第 3 節實測建立的新版本號（`gigra-waitlist-resend-key:<VERSION>`）。
- **現行正式環境**：目前釘選版本為 `gigra-waitlist-resend-key:2`（若日後輪替金鑰，須更新為新建立的明確版本號）。

```bash
# New environment: set GIGRA_SECRET_VERSION to the exact version created in step 3 (gigra-waitlist-resend-key:<VERSION>).
# Current production pinned version: gigra-waitlist-resend-key:2 (never use :latest).
GIGRA_SECRET_VERSION="${GIGRA_SECRET_VERSION:-2}"
GIGRA_TRUSTED_PROXY_HOPS=1

gcloud run deploy "$SERVICE" --account="$DEPLOYER_SA" \
  --project="$PROJECT_ID" --region="$REGION" --source=. --port=8080 \
  --service-account="$RUNTIME_SA" \
  --set-env-vars="FIRESTORE_DATABASE_ID=$DATABASE_ID,PUBLIC_ORIGIN=https://www.dudustudio.monster,TRUSTED_PROXY_HOPS=$GIGRA_TRUSTED_PROXY_HOPS" \
  --set-secrets="RESEND_API_KEY=$SECRET_ID:$GIGRA_SECRET_VERSION"
```

若既有服務還有要保留的環境變數或 Secret 綁定，部署前將其加入對應參數。部署完用自有測試信箱從正式網域送出，確認信件寄件者、回覆地址與連結，先以 GET 開啟再按確認。核對 Firestore 狀態、清除 TTL、退訂整筆刪除，以及 Resend 未加入開信追蹤像素或改寫連結。發送失敗時，回報使用者稍後再試，同信箱仍遵守 10 分鐘冷卻，避免寄送逾時但供應商已收件時重複寄信。

[Cloud Run Secret 設定](https://docs.cloud.google.com/run/docs/configuring/services/secrets) · [Cloud Run 請求紀錄](https://docs.cloud.google.com/run/docs/logging) · [Google Cloud 負載平衡器轉送標頭](https://docs.cloud.google.com/load-balancing/docs/https)

## 5. 匿名 cohort 報表

從功能啟用後首次建立的紀錄開始統計。日期以 UTC 日界為準。可用標籤在 `public/waitlist-utm.js` 登錄，採小寫，超過 64 字元或未登錄的值一律捨棄。未提供的四層 UTM 在匿名資料中以 `(none)` 表示。`utm_term` 用於表單來源與網站分析，匿名集合的分組維度為提交日、語系、來源、媒介、活動及內容。發布新的推廣連結前先核對對應標籤。

`waitlist_cohort_daily` 只保留分組維度及 `submissions`、`confirmedWithin7d`。新登記與七天內首次有效確認各以 Firestore 交易原子累加。七日統計從原首次登記起算，包含精確第七天端點。新的驗證期間在精確第七天端點後第一毫秒到期。重新登記換發連結時，仍沿用原首次提交時間、分組維度與文件鍵。退役公開標籤時，同步將舊值移至 `server/cohort.mjs` 的退役清單，歷史報表即可保留原值。未登錄或符合候補權杖格式的維度歸入 `(none)`。匯入列帶有文件鍵時，該鍵須符合處理後的分組維度，否則工具拒絕輸出報表。超過首次提交七天才有效確認時，七日內確認數維持原值。TTL 或退訂刪除個別紀錄後，已彙總的計數仍保留。刪除後重新登記會建立新紀錄。

本機 CLI 讀取匿名集合格式的 JSON 陣列。輸出包含分組列 `groups` 及 `totals`，兩個日期邊界都包含當日。可省略任一日期，預設輸出全部日期。

```sh
node server/scripts/waitlist-cohorts.mjs --input cohorts.json --from 2026-12-01 --to 2026-12-31
```

程式整合可將已選定的唯讀 Firestore adapter 傳入 `readCohortReport(db, { from, to })`。查詢範圍限定 `waitlist_cohort_daily` 集合。部署前以實際活動用的 UTM 清單驗收，並在 Plausible 設定 `Waitlist CTA Click` 自訂事件目標，核對既有 `Waitlist Submitted` 目標。CTA 事件的自訂屬性為 `locale` 與 `placement`。
