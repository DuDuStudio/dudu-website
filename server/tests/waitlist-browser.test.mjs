import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { test } from 'node:test';
import { createSiteServer } from '../index.mjs';

const chrome = process.env.CHROME_BIN;
const four = '?utm_source=threads&utm_medium=social&utm_campaign=launch&utm_content=hero_cta';
const five = four + '&utm_term=mac_daw';
const rawFive = five + '&email=private%40example.invalid&token=drop-me';
const tracked = 'Waitlist CTA Click';

async function until(check, description, timeout = 8000) {
  const deadline = Date.now() + timeout;
  do {
    const result = await check();
    if (result) return result;
    await delay(50);
  } while (Date.now() < deadline);
  assert.fail(typeof description === 'function' ? description() : description);
}

async function connectBrowser(t) {
  const profile = await mkdtemp(join(tmpdir(), 'gigra-browser-'));
  const browser = spawn(chrome, [
    '--headless', '--disable-background-networking', '--disable-blink-features=AutomationControlled',
    '--no-first-run', '--no-proxy-server', '--host-resolver-rules=MAP gigra.test 127.0.0.1, MAP * ~NOTFOUND',
    '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank',
  ], { stdio: ['ignore', 'ignore', 'pipe'] });
  let browserErrors = '';
  browser.stderr.on('data', (chunk) => { browserErrors = (browserErrors + chunk).slice(-3000); });
  const closed = once(browser, 'close').catch(() => {});
  t.after(async () => {
    browser.kill();
    await closed;
    await rm(profile, { recursive: true, force: true });
  });
  const portFile = join(profile, 'DevToolsActivePort');
  const devtools = await until(async () => {
    assert.equal(browser.exitCode, null, `Chrome exited before starting: ${browserErrors}`);
    return readFile(portFile, 'utf8').catch(() => null);
  }, () => `Chrome did not start: ${browserErrors}`, 40_000);
  const port = devtools.split('\n')[0];
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const socket = new WebSocket(targets.find(({ type }) => type === 'page').webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  const requests = [];
  let nextId = 0;
  const pending = new Map();
  socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data);
    if (message.method === 'Network.requestWillBeSent') requests.push(message.params.request.url);
    const waiting = pending.get(message.id);
    if (!waiting) return;
    pending.delete(message.id);
    if (message.error) waiting.reject(new Error(message.error.message));
    else waiting.resolve(message.result);
  });

  function send(method, params = {}) {
    const id = ++nextId;
    const { promise, resolve, reject } = Promise.withResolvers();
    pending.set(id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params }));
    return promise;
  }

  await send('Page.enable');
  await send('Network.enable');
  await send('Network.setBlockedURLs', { urls: ['https://*'] });
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `
    window.capturedEvents = [];
    window.documentMarker = crypto.randomUUID?.() ?? String(Math.random());
    const realFetch = window.fetch.bind(window);
    window.fetch = (target, init) => {
      if (target === 'https://plausible.io/api/event') {
        window.capturedEvents.push(JSON.parse(init.body));
        return Promise.resolve(new Response(null, { status: 202 }));
      }
      return realFetch(target, init);
    };
  ` });

  async function evaluate(expression) {
    const { result, exceptionDetails } = await send('Runtime.evaluate', { expression, returnByValue: true });
    if (exceptionDetails) throw new Error(result.description || exceptionDetails.text);
    return result.value;
  }

  return { send, evaluate, requests };
}

test('built site runs its UTM and analytics flows in local Chrome', {
  skip: chrome ? false : 'Set CHROME_BIN and run the site build to enable the browser acceptance suite.',
  timeout: 150_000,
}, async (t) => {
  const listener = createServer().listen(0, '127.0.0.1');
  await once(listener, 'listening');
  const port = listener.address().port;
  const origin = `http://gigra.test:${port}`;
  const local = `http://127.0.0.1:${port}`;
  t.after(() => new Promise((resolve) => listener.close(resolve)));
  let lastSignup;
  const actions = [];
  const server = createSiteServer({
    origin,
    allow: () => true,
    mailer: async () => {},
    store: {
      async createOrRefreshPending(_hash, signup) {
        lastSignup = signup;
        return null;
      },
      async confirmByTokenHash() { actions.push('confirm'); return 'confirmed'; },
      async deleteByUnsubTokenHash() { actions.push('unsubscribe'); return true; },
    },
  });
  listener.on('request', (req, res) => server.emit('request', req, res));

  const { send, evaluate, requests } = await connectBrowser(t);
  const selector = (value) => `document.querySelector(${JSON.stringify(value)})`;
  const click = (value) => evaluate(`${selector(value)}.click()`);
  const events = () => evaluate('window.capturedEvents');
  const href = (value) => evaluate(`${selector(value)}?.getAttribute('href')`);
  const matchHref = (value, expected) =>
    until(async () => (await href(value)) === expected, `${value} never acquired ${expected}`);
  const see = (path) =>
    until(() => evaluate(`location.pathname + location.search === ${JSON.stringify(path)}`), `did not reach ${path}`);
  const waitForLoad = (marker) => until(
    () => evaluate(`document.readyState === 'complete' && typeof window.documentMarker === 'string' && window.documentMarker !== ${JSON.stringify(marker ?? '')}`),
    'navigation did not replace the document', 20_000,
  );
  async function navigate(path, referrer) {
    const marker = await evaluate('window.documentMarker');
    const result = await send('Page.navigate', { url: origin + path, referrer });
    assert.equal(result.errorText, undefined);
    await waitForLoad(marker);
  }
  async function reload() {
    const marker = await evaluate('window.documentMarker');
    await send('Page.reload', { ignoreCache: true });
    await waitForLoad(marker);
  }
  async function clickTracked(value, locale, placement, target) {
    await click(value);
    await see(target);
    const event = (await events()).filter(({ n }) => n === tracked).at(-1);
    assert.deepEqual(event?.p, { locale, placement });
    assert.equal(event.r, null);
    assert.equal(new URL(event.u).search + new URL(event.u).hash, '');
  }

  for (const [locale, prefix, opposite, search] of [['zh-TW', '', '/en', five], ['en', '/en', '', four]]) {
    await t.test(`${locale} parent, direct CTA placements, language switch and hard reload`, async () => {
      const gigra = prefix + '/gigra/';
      const waitlist = gigra + 'waitlist/';
      await navigate(prefix + '/' + (search === five ? rawFive : search));
      await matchHref(`.hud__fallback a[href^="${gigra}"]`, gigra + search);
      await click('.cinema__index button:first-child');
      for (const entry of ['.cinema__link', `.hud__fallback a[href^="${gigra}"]`,
        `[data-media-band="gigra"] + .ed-band__caption a`, `footer a[href^="${gigra}"]`, `.ed-index-row__cta[href^="${gigra}"]`]) {
        await matchHref(entry, gigra + search);
      }
      await click('.hud__language');
      await see(opposite + '/');
      await matchHref(`.hud__fallback a[href^="${opposite}/gigra/"]`, opposite + '/gigra/' + search);
      await click('.hud__language');
      await see(prefix + '/');
      await matchHref(`.hud__fallback a[href^="${gigra}"]`, gigra + search);
      await click('.cinema__index button:first-child');
      await matchHref('.cinema__link', gigra + search);
      await click('.cinema__link');
      await see(gigra + search);
      await matchHref('.gx-nav-cta', waitlist + search);
      await clickTracked('.gx-hero-in a[data-qa-primary-cta]', locale, 'hero', waitlist + search);
      await matchHref('.gx-language', opposite + '/gigra/waitlist/' + search);
      await click('.gx-language');
      await see(opposite + '/gigra/waitlist/' + search);
      await navigate(opposite + '/gigra/waitlist/');
      await reload();
      await matchHref('.gx-language', waitlist + search);
      await click('.gx-language');
      await see(waitlist + search);

      await navigate(prefix + '/');
      await matchHref(`.hud__fallback a[href^="${gigra}"]`, gigra + search);
      await click('#lab-tab-gigra');
      const lab = '#lab-panel-gigra .lab-info__actions a.inline-link';
      await matchHref(lab, waitlist + search);
      await clickTracked(lab, locale, 'research_lab', waitlist + search);

      await navigate(prefix + '/research/?node=gigra');
      const architecture = '.arch-spec__links a.inline-link';
      await matchHref(architecture, waitlist + search);
      await clickTracked(architecture, locale, 'architecture', waitlist + search);

      for (const [page, cta, placement] of [
        ['', '.gx-nav-cta', 'nav'], ['', '.gx-footer a[href*="/waitlist/"]', 'footer'],
        ['features/', 'main a.gx-button[href*="/waitlist/"]', 'page_end'],
        ['features/ai/', 'main a.gx-button[href*="/waitlist/"]', 'page_end'],
        ['pricing/', 'main a.gx-button--mint[href*="/waitlist/"]', 'pricing'],
        ['release-notes/', 'main a.gx-button[href*="/waitlist/"]', 'page_end'],
      ]) {
        await navigate(gigra + page);
        await matchHref(cta, waitlist + search);
        await clickTracked(cta, locale, placement, waitlist + search);
      }
    });
  }

  await t.test('unmarked visits stay unmarked and direct tagged form survives a clean-URL reload', async () => {
    await evaluate('sessionStorage.clear()');
    for (const prefix of ['', '/en']) {
      const gigra = prefix + '/gigra/';
      await navigate(prefix + '/');
      await matchHref(`.hud__fallback a[href^="${gigra}"]`, gigra);
      await click(`.hud__fallback a[href^="${gigra}"]`);
      await see(gigra);
      await reload();
      await matchHref('.gx-nav-cta', gigra + 'waitlist/');
      await click('.gx-nav-cta');
      await see(gigra + 'waitlist/');
      assert.equal(await evaluate('sessionStorage.length'), 0);
    }

    await navigate('/en/gigra/waitlist/' + rawFive);
    await navigate('/en/gigra/waitlist/');
    await reload();
    await matchHref('.gx-language', '/gigra/waitlist/' + five);
    await until(() => evaluate('!!document.querySelector(".gx-waitlist button[type=submit]")'), 'form did not hydrate');
    async function submit(email, trap = '') {
      await evaluate(`
        document.querySelector('[name=email]').value = ${JSON.stringify(email)};
        document.querySelector('[name=website]').value = ${JSON.stringify(trap)};
        document.querySelector('.gx-waitlist button[type=submit]').click();
      `);
      await until(() => evaluate('!!document.getElementById("waitlist-status").textContent'), 'form did not respond');
    }
    await submit('local@test');
    assert.equal(lastSignup, undefined);
    assert.equal((await events()).filter(({ n }) => n === 'Waitlist Submitted').length, 0);
    await submit('browser-test@example.invalid');
    assert.deepEqual(lastSignup?.utm, Object.fromEntries(new URLSearchParams(five)));
    const [event] = (await events()).filter(({ n }) => n === 'Waitlist Submitted');
    assert.ok(event);
    assert.equal(event.p, undefined);
    assert.equal(event.r, null);
    assert.doesNotMatch(JSON.stringify(event), /example\.invalid|private%40|drop-me/);
    await reload();
    await submit('honeypot@example.invalid', 'filled');
    assert.equal(lastSignup.email, 'browser-test@example.invalid');
    assert.equal((await events()).filter(({ n }) => n === 'Waitlist Submitted').length, 0);
  });

  await t.test('automatic pageview and custom event keep only approved campaign tags and clear referrer', async () => {
    const waitlist = '/en/gigra/waitlist/';
    const query = rawFive + '&utm_unknown=drop-me';
    const referrer = origin + '/en/?email=referrer-private%40example.invalid&token=referrer-secret';
    await navigate(waitlist + query + '#private-fragment', referrer);
    assert.match(await evaluate('document.referrer'), /referrer-secret/);
    const pageview = await until(async () => (await events()).find(({ n }) => n === 'pageview'), 'pageview did not send');
    assert.equal(pageview.u, origin + waitlist + five);
    assert.equal(pageview.r, null);
    await evaluate(`window.plausible('Analytics Sanitizer Probe', { url: ${JSON.stringify(origin + waitlist + query + '#private-fragment')} })`);
    const custom = await until(async () => (await events()).find(({ n }) => n === 'Analytics Sanitizer Probe'), 'probe event did not send');
    assert.equal(custom.u, pageview.u);
    assert.equal(custom.r, null);
    assert.doesNotMatch(JSON.stringify(await events()), /private|example\.invalid|drop-me|secret/);
  });

  await t.test('four action pages and their static and percent-encoded aliases emit no analytics or UTM writes', async () => {
    const token = 'a'.repeat(43);
    const previous = await evaluate('sessionStorage.getItem("gigra.waitlist.utm")');
    for (const prefix of ['', '/en']) {
      for (const action of ['confirm', 'unsubscribe']) {
        const encodedAction = '%' + action.charCodeAt(0).toString(16) + action.slice(1);
        const dir = prefix + '/gigra/waitlist/';
        for (const path of [dir + action + '/', dir + action + '/index.html',
          dir + encodedAction + '/', prefix + '/gigra/waitlist%2f' + encodedAction + '/%69ndex.html']) {
          const query = '?utm_source=newsletter&token=' + token;
          const response = await fetch(local + path + query);
          assert.equal(response.status, 200);
          assert.equal(response.headers.get('referrer-policy'), 'no-referrer');
          assert.doesNotMatch(response.headers.get('content-security-policy'), /plausible/);
          assert.doesNotMatch(await response.text(), /<script[^>]+plausible/i);
          const start = requests.length;
          await navigate(path + query);
          await until(() => evaluate('document.querySelector("main button[data-qa-primary-cta]")?.disabled === false'), 'action did not enable');
          const language = await href('.gx-language');
          assert.ok(language.endsWith('#token=' + token));
          assert.ok(!language.includes('utm_'));
          assert.equal(await href('.gx-nav-cta'), prefix + '/gigra/waitlist/');
          await click('main button[data-qa-primary-cta]');
          await until(() => evaluate('!!document.querySelector("main [role=status]").textContent'), 'action did not respond');
          assert.equal(actions.at(-1), action);
          assert.deepEqual(await events(), []);
          assert.equal(await evaluate('typeof window.plausible'), 'undefined');
          assert.equal(await evaluate('sessionStorage.getItem("gigra.waitlist.utm")'), previous);
          assert.ok(!requests.slice(start).some((url) => /plausible/.test(url)));
        }
      }
    }
    assert.equal(actions.length, 16);
  });

  await t.test('both action pages return through a new document and its form emits Waitlist Submitted', async () => {
    const token = 'b'.repeat(43);
    for (const [prefix, action] of [['', 'confirm'], ['/en', 'unsubscribe']]) {
      const waitlist = prefix + '/gigra/waitlist/';
      await navigate(waitlist + action + '/#token=' + token);
      assert.equal(await evaluate('typeof window.plausible'), 'undefined');
      assert.deepEqual(await events(), []);
      const marker = await evaluate('window.documentMarker');
      await click('.gx-nav-cta');
      await waitForLoad(marker);
      await see(waitlist);
      await until(() => evaluate('typeof window.plausible === "function" && !!document.querySelector(".gx-waitlist button[type=submit]")'), 'destination did not initialize');
      const email = action + '@example.invalid';
      await evaluate(`
        document.querySelector('[name=email]').value = ${JSON.stringify(email)};
        document.querySelector('.gx-waitlist button[type=submit]').click();
      `);
      await until(async () => (await events()).some(({ n }) => n === 'Waitlist Submitted'), 'destination submission did not emit analytics');
      assert.equal(lastSignup.email, email);
      assert.equal((await events()).filter(({ n }) => n === 'Waitlist Submitted').length, 1);
    }
  });
});
