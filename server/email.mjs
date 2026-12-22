const contact = 'info@dudustudio.monster';

const emailCopy = {
  en: {
    subject: 'Confirm your Gigra waitlist signup',
    intro: 'Confirm your email to receive Gigra launch, beta invitation and release updates.',
    expiry: 'Unverified signups expire 7 days after the original signup.',
    confirm: 'Confirm my waitlist spot',
    remove: 'Unsubscribe and delete my data',
    contact: 'Questions?',
  },
  'zh-TW': {
    subject: '請確認加入 Gigra 候補名單',
    intro: '請確認電子郵件地址，以接收 Gigra 上市、測試邀請與版本更新通知。',
    expiry: '未驗證的登記自首次送出起 7 天後失效。',
    confirm: '確認加入 Gigra 候補名單',
    remove: '退訂並永久刪除我的資料',
    contact: '有問題嗎？',
  },
};

export function createResendMailer({ apiKey = process.env.RESEND_API_KEY, fetchImpl = fetch } = {}) {
  if (!apiKey) return null;
  return async ({ email, locale, confirmUrl, unsubscribeUrl }) => {
    const copy = emailCopy[locale];
    const response = await fetchImpl('https://api.resend.com/emails', {
      method: 'POST',
      redirect: 'error',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({
        from: 'Gigra <noreply@dudustudio.monster>',
        reply_to: contact,
        to: [email],
        subject: copy.subject,
        text: `${copy.intro}\n\n${copy.confirm}: ${confirmUrl}\n${copy.expiry}\n\n${copy.remove}: ${unsubscribeUrl}\n${copy.contact} ${contact}`,
        html: `<div lang="${locale}" style="font:16px/1.6 system-ui,sans-serif;color:#161a20"><h1>Gigra</h1><p>${copy.intro}</p><p><a href="${confirmUrl}">${copy.confirm}</a></p><p>${copy.expiry}</p><p><a href="${unsubscribeUrl}">${copy.remove}</a></p><p>${copy.contact} <a href="mailto:${contact}">${contact}</a></p></div>`,
      }),
    });
    await response.body?.cancel();
    if (!response.ok) throw new Error('Mail delivery failed');
  };
}
