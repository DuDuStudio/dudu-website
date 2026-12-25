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

等 `waitlist_entries.expiresAt` 的 TTL 政策顯示 `ACTIVE`。程式從第一次登記起算 7 天，重寄保留原到期時間。API 到期立即拒絕確認，Firestore 隨後執行實體刪除，通常在 24 小時內完成。確認後會移除 TTL 欄位，退訂則直接刪除整筆文件。此專用庫維持預設停用 PITR，並請法務覆核未啟用 PITR 時 Firestore 仍有的歷史版本保留視窗與公開刪除用語。[Firestore TTL](https://docs.cloud.google.com/firestore/native/docs/ttl) · [Firestore PITR](https://docs.cloud.google.com/firestore/native/docs/pitr)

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
