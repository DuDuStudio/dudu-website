import { useEffect, useState } from 'react';
import { pathFor } from './data';

const endpoint = '/api/gigra/waitlist';
const dawChoices = [
  ['Logic Pro', 'Logic Pro'], ['Ableton Live', 'Ableton Live'], ['Cubase', 'Cubase'],
  ['FL Studio', 'FL Studio'], ['Reaper', 'Reaper'], ['Studio One', 'Studio One'],
  ['Pro Tools', 'Pro Tools'], ['Other / just starting', '其他／剛開始'],
];
const focusChoices = [
  ['Arrangement & production', '編曲製作'], ['Vocal recording', '人聲錄製'],
  ['Mixing & post-production', '混音後製'], ['Guitar recording', '吉他實錄'],
  ['Scoring & soundtracks', '配樂／原聲帶'], ['Other', '其他'],
];

async function post(path, body) {
  const response = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (response.ok) return 'success';
  const result = await response.json();
  return result.error;
}

function OptionalSelect({ name, label, choices, en }) {
  return (
    <label>
      <span className="gx-field-label">
        {label} <span className="gx-optional">{en ? '(Optional)' : '（選填）'}</span>
      </span>
      <select name={name} defaultValue="">
        <option value="">{en ? 'Select if you like' : '請選擇'}</option>
        {choices.map(([value, zh]) => <option key={value} value={value}>{en ? value : zh}</option>)}
      </select>
    </label>
  );
}

export function WaitlistForm({ lang, utm }) {
  const en = lang === 'en';
  const [hydrated, setHydrated] = useState(false);
  const [status, setStatus] = useState('');
  useEffect(() => {
    setHydrated(true);
  }, []);
  const messages = en ? {
    success: 'Check your inbox and click the confirmation link to finish signing up. A new verification period lasts 7 days. Resending during that period keeps the same expiry.',
    invalid_email: 'Enter a valid email address.',
    rate_limited: 'Too many requests. Please wait a minute and try again.',
    unavailable: 'We could not process your signup. Please try again later.',
  } : {
    success: '請到信箱點擊確認連結完成登記。每次新驗證期間為 7 天，有效期間內重寄會沿用原到期時間。',
    invalid_email: '請輸入有效的電子郵件地址。',
    rate_limited: '操作次數過多，請稍候一分鐘再試。',
    unavailable: '目前無法處理登記，請稍後再試。',
  };

  async function submit(event) {
    event.preventDefault();
    if (status === 'loading' || status === 'success') return;
    const body = Object.fromEntries(new FormData(event.currentTarget));
    setStatus('loading');
    let result;
    try {
      result = await post(endpoint, { ...body, ...Object.fromEntries(new URLSearchParams(utm)), locale: lang });
    } catch {
      result = 'unavailable';
    }
    setStatus(result);
    if (result === 'success' && !body.website) window.plausible?.('Waitlist Submitted');
  }

  return (
    <form className="gx-waitlist" onSubmit={submit} aria-describedby="waitlist-status waitlist-pdpa">
      <fieldset disabled={status === 'loading' || status === 'success'}>
        <legend className="sr-only">{en ? 'Waitlist notification' : '搶先體驗通知登記'}</legend>
        <label>
          <span className="gx-field-label">{en ? 'Email address (required)' : '電子郵件（必填）'}</span>
          <input name="email" type="email" required maxLength={254} placeholder="you@example.com" autoComplete="email" />
        </label>
        <div className="gx-waitlist-options">
          <OptionalSelect name="primaryDaw" label={en ? 'Primary DAW' : '主要 DAW'} choices={dawChoices} en={en} />
          <OptionalSelect name="creationFocus" label={en ? 'Creation focus' : '創作類型'} choices={focusChoices} en={en} />
        </div>
        <div hidden aria-hidden="true">
          <input name="website" aria-hidden="true" tabIndex={-1} autoComplete="off" />
        </div>
        <div className="gx-actions">
          <button
            className="gx-button"
            type={hydrated ? 'submit' : 'button'}
            data-qa-primary-cta="true"
          >
            {status === 'loading' ? (en ? 'Submitting...' : '送出中...') : (en ? 'Join waitlist' : '加入候補名單')}
          </button>
        </div>
      </fieldset>
      <noscript>
        <p className="gx-noscript-notice">
          {en ? (
            <>
              Waitlist signup uses a double opt-in flow and requires JavaScript to submit this form and confirm your email.
              Please enable JavaScript to sign up. If you cannot enable JavaScript or have questions about the waitlist or your data rights, contact{' '}
              <a href="mailto:info@dudustudio.monster">info@dudustudio.monster</a> (emailing does not automatically add you to the waitlist).
            </>
          ) : (
            <>
              候補名單登記採雙重驗證（Double Opt-in）流程，送出此表單與完成信箱驗證均須啟用 JavaScript。請啟用 JavaScript 後再送出登記；若無法啟用或對候補名單與個資權益有疑問，請來信{' '}
              <a href="mailto:info@dudustudio.monster">info@dudustudio.monster</a> 洽詢（來信不會自動加入候補名單）。
            </>
          )}
        </p>
      </noscript>
      <div className="gx-pdpa-notice" id="waitlist-pdpa">
        <p>{en
          ? 'Collected by Dudu Technology Ltd. solely to send Gigra launch, beta invite, and release updates. The optional DAW and creation type questions help prioritise development and testing invites. Both are optional for signup.'
          : '本候補名單由嘟嘟數位科技有限公司（Dudu Technology Ltd.）蒐集，僅用於寄送 Gigra 上市、測試資格與版本更新通知。選填之 DAW／創作類型僅供開發優先序與測試邀請參考，不影響加入名單。'}</p>
        <p>
          {en
            ? 'Stored on Google Cloud (Taiwan) and delivered via Resend (AWS Tokyo) with double opt-in. When the verification period ends, links expire. If you sign up again before automatic deletion, a new verification period starts. Expired entries are typically deleted within 24 hours. Open the unsubscribe link in any email and follow the page instructions to confirm deletion, or write to '
            : '資料存於 Google Cloud 台灣機房，並經 Resend（透過 AWS 東京節點）寄送雙重驗證信。驗證期間結束後，連結即失效。若在自動刪除前重新登記，會開始新的驗證期間。到期紀錄通常會在 24 小時內自動刪除。您可隨時開啟信中的退訂連結，依頁面指示確認退訂並刪除資料，或來信 '}
          <a href="mailto:info@dudustudio.monster">info@dudustudio.monster</a>
          {en ? '. See the ' : ' 辦理。詳見 '}
          <a href={pathFor(lang, 'privacy')}>{en ? 'Gigra Privacy Policy' : 'Gigra 隱私權政策'}</a>
          {en ? '.' : '。'}
        </p>
      </div>
      <p id="waitlist-status" role="status" className="gx-waitlist-status">
        {status && status !== 'loading' ? messages[status] || messages.unavailable : ''}
      </p>
    </form>
  );
}

export function WaitlistAction({ lang, action, token }) {
  const en = lang === 'en';
  const deleting = action === 'unsubscribe';
  const [status, setStatus] = useState('');
  const valid = /^[A-Za-z0-9_-]{43}$/.test(token || '');
  const invalidLink = token !== undefined && !valid;
  const heading = deleting
    ? (en ? 'Delete your waitlist entry' : '刪除候補名單資料')
    : (en ? 'Confirm your Gigra waitlist signup' : '確認 Gigra 候補名單登記');
  const button = deleting
    ? (en ? 'Unsubscribe and delete my data' : '確認退訂並永久刪除我的資料')
    : (en ? 'Confirm my waitlist spot' : '確認加入 Gigra 候補名單');
  const messages = {
    success: deleting
      ? (en ? 'You are unsubscribed. Your email, optional answers, language and referral parameters were permanently deleted from the waitlist.' : '已退訂。您的電子郵件、選填回答、語系與來源參數皆已從候補名單永久刪除。')
      : (en ? 'Your email is confirmed. You are on the Gigra waitlist.' : '電子郵件已確認，您已加入 Gigra 候補名單。'),
    expired_token: en ? 'This link expired. Sign up again for a new confirmation email.' : '此連結已過期。請重新登記以取得新的確認信。',
    invalid_token: en ? 'This link is missing, invalid, or has already been used.' : '此連結缺少驗證資訊、無效或已使用。',
    unavailable: en ? 'The request could not be completed. Please try again later.' : '目前無法完成操作，請稍後再試。',
  };

  async function submit() {
    if (!valid || status === 'loading' || status === 'success') return;
    setStatus('loading');
    try {
      setStatus(await post(`${endpoint}/${action}`, { token }));
    } catch {
      setStatus('unavailable');
    }
  }

  const message = status && status !== 'loading' ? messages[status] || messages.unavailable : '';
  return (
    <section className="gx-waitlist-hero">
      <div className="gx-container gx-reading">
        <h1>{heading}</h1>
        <p className="gx-lead">{deleting
          ? (en ? 'This permanently removes your waitlist entry and stops Gigra waitlist emails.' : '此操作會永久刪除候補名單資料，並停止寄送 Gigra 候補名單通知。')
          : (en ? 'Confirm your email to get Gigra launch, testing and release updates.' : '確認電子郵件後，即可接收 Gigra 上市、測試與版本更新通知。')}</p>
        {status !== 'success' && (
          <button className="gx-button" type="button" disabled={!valid || status === 'loading'} onClick={submit} data-qa-primary-cta="true">
            {status === 'loading' ? (en ? 'Processing...' : '處理中...') : button}
          </button>
        )}
        <p className="gx-waitlist-status" role="status">
          {message || (invalidLink ? messages.invalid_token : '')}
        </p>
        {!deleting && (invalidLink || ['expired_token', 'invalid_token'].includes(status)) &&
          <a className="gx-more" href={pathFor(lang, 'waitlist')}>{en ? 'Return to signup' : '回到候補名單登記'}</a>}
      </div>
    </section>
  );
}
