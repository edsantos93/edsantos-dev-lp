const { chromium } = require('C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1123-915-0_26.1123.915.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const base = process.argv[2] || 'http://127.0.0.1:4193/v3/';
const artifacts = path.resolve(__dirname, '../../qa/v3-independent');
fs.mkdirSync(artifacts, { recursive: true });

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--disable-external-intent-requests'] });
  try {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const errors = [];
    const assetErrors = [];
    // Intercept the single external-protocol launch in a test-only script response.
    // Never opens SMS software or sends a real message.
    await context.route('**/v3/script.js', async route => {
      const response = await route.fetch();
      const original = await response.text();
      assert.ok(original.includes('window.location.href = url'), 'known SMS handoff line');
      await route.fulfill({ response, body: original.replace('window.location.href = url', 'window.__smsHandoff = url') });
    });
    let page = await context.newPage();
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => { if (response.status() >= 400) assetErrors.push(`${response.status()} ${response.url()}`); });
    const widths = [320, 360, 390, 430, 700, 701, 768, 950, 1024, 1280, 1440, 1920];
    const layouts = [];
    for (const width of widths) {
      console.log(`Testing width ${width}`);
      await page.close();
      page = await context.newPage();
      page.on('pageerror', error => errors.push(error.message));
      page.on('response', response => { if (response.status() >= 400) assetErrors.push(`${response.status()} ${response.url()}`); });
      await page.setViewportSize({ width, height: width <= 700 ? 844 : 1000 });
      const response = await page.goto(base, { waitUntil: 'networkidle' });
      assert.equal(response.status(), 200);
      await page.locator('.project-preview').scrollIntoViewIfNeeded();
      await page.locator('.project-preview img').evaluate(img => { img.loading = 'eager'; });
      await page.waitForFunction(() => [...document.images].every(img => img.complete && img.naturalWidth > 0), null, { timeout: 15000 });
      await page.evaluate(() => scrollTo(0, 0));
      const geometry = await page.evaluate(() => ({
        width: innerWidth,
        document: document.documentElement.scrollWidth,
        headlineFits: [...document.querySelectorAll('h1>span')].every(span => {
          const range = document.createRange(); range.selectNodeContents(span);
          return range.getBoundingClientRect().width <= span.clientWidth + 1;
        }),
        buttons: [...document.querySelectorAll('#hero-actions .button')].map(el => ({ width: el.offsetWidth, height: el.offsetHeight }))
      }));
      assert.ok(geometry.document <= geometry.width, `no horizontal overflow at ${width}`);
      assert.ok(geometry.headlineFits, `headline fits at ${width}`);
      assert.ok(geometry.buttons.every(button => button.height >= 44), `hero touch targets at ${width}`);
      layouts.push(geometry);
      if ([390, 1440].includes(width)) await page.screenshot({ path: path.join(artifacts, `${width}.png`), fullPage: true });
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(base, { waitUntil: 'networkidle' });
    assert.equal(await page.locator('h1').count(), 1);
    assert.equal(await page.locator('main').count(), 1);
    assert.equal(await page.locator('details').count(), 8);
    const markup = await page.evaluate(() => {
      const ids = [...document.querySelectorAll('[id]')].map(el => el.id);
      return {
        duplicateIds: ids.filter((id, index) => ids.indexOf(id) !== index),
        missingAlt: [...document.images].filter(img => !img.hasAttribute('alt')).length,
        emptyLinks: [...document.querySelectorAll('a')].filter(a => !a.textContent.trim() && !a.getAttribute('aria-label') && !a.querySelector('img[alt]')).length,
        schema: [...document.querySelectorAll('script[type="application/ld+json"]')].map(el => JSON.parse(el.textContent)),
        missingHashTargets: [...document.querySelectorAll('a[href^="#"]')].filter(a => !document.querySelector(a.getAttribute('href'))).map(a => a.href)
      };
    });
    assert.deepEqual(markup.duplicateIds, []);
    assert.equal(markup.missingAlt, 0);
    assert.equal(markup.emptyLinks, 0);
    assert.deepEqual(markup.missingHashTargets, []);
    assert.ok(markup.schema.length > 0);
    assert.equal(await page.locator('html').getAttribute('lang'), 'pt-BR');
    assert.match(await page.locator('meta[name="robots"]').getAttribute('content'), /noindex/);

    await page.evaluate(() => { window.open = url => { window.__opened = url; return null; }; });
    await page.locator('button[value="whatsapp"]').click();
    assert.equal(await page.evaluate(() => window.__opened), undefined, 'invalid form cannot launch');
    await page.locator('#name').fill('   ');
    await page.getByLabel('Site institucional', { exact: true }).check();
    await page.locator('button[value="whatsapp"]').click();
    assert.equal(await page.evaluate(() => window.__opened), undefined, 'whitespace-only name blocked');
    await page.locator('#name').fill('  Teste & João  ');
    await page.locator('#details').fill('Limpeza em Orlando & Tampa — <serviço>');
    await page.locator('button[value="whatsapp"]').click();
    let waUrl = await page.evaluate(() => window.__opened);
    assert.ok(waUrl.startsWith('https://wa.me/5521998114028?text='));
    let message = new URL(waUrl).searchParams.get('text');
    assert.ok(message.includes('Nome: Teste & João'));
    assert.ok(message.includes('Limpeza em Orlando & Tampa — <serviço>'));
    assert.ok(!message.includes('E-mail:'), 'email optional');
    assert.ok(await page.locator('#form-status').isVisible());
    assert.ok((await page.locator('#form-status').textContent()).includes('Falta confirmar o envio'));
    assert.equal(await page.locator('#form-status serviço').count(), 0, 'user input is never injected as HTML');
    await page.locator('#email').fill('invalido');
    await page.evaluate(() => { window.__opened = undefined; });
    await page.locator('button[value="whatsapp"]').click();
    assert.equal(await page.evaluate(() => window.__opened), undefined, 'bad optional email blocked when supplied');
    await page.locator('#email').fill('joao@example.com');
    await page.locator('button[value="sms"]').click();
    const smsUrl = await page.evaluate(() => window.__smsHandoff);
    assert.ok(smsUrl.startsWith('sms:+5521998114028?body='));
    assert.ok(decodeURIComponent(smsUrl).includes('E-mail: joao@example.com'));
    assert.equal(await page.locator('#form-status a').getAttribute('href'), smsUrl, 'fallback preserves the prepared SMS');
    const eventText = JSON.stringify(await page.evaluate(() => window.dataLayer));
    assert.ok(!eventText.includes('Teste') && !eventText.includes('joao@example') && !eventText.includes('Orlando'), 'events exclude PII and message body');
    assert.ok(eventText.includes('quote_prepared') && !eventText.includes('lead_received'));
    await page.getByText('Quero uma landing page', { exact: true }).click();
    assert.ok(await page.getByLabel('Landing page', { exact: true }).isChecked());

    await page.locator('#name').blur();
    await page.locator('#hero-actions').scrollIntoViewIfNeeded();
    await page.waitForTimeout(150);
    assert.ok(await page.locator('#mobile-contact').isHidden(), 'bar hidden while hero contacts visible');
    await page.locator('.project-story').scrollIntoViewIfNeeded();
    await page.waitForTimeout(150);
    assert.ok(await page.locator('#mobile-contact').isVisible(), 'bar visible in middle of page');
    await page.locator('#name').focus();
    await page.waitForTimeout(150);
    assert.ok(await page.locator('#mobile-contact').isHidden(), 'bar hidden while typing/form visible');
    await page.locator('summary').first().click();
    assert.ok(await page.locator('details').first().evaluate(el => el.open));
    const privacyResponse = await page.goto(new URL('privacidade.html', base).href, { waitUntil: 'networkidle' });
    assert.equal(privacyResponse.status(), 200);
    assert.ok((await page.locator('main').innerText()).includes('tarifas internacionais'));

    const ios = await browser.newContext({ userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1', viewport: { width: 390, height: 844 } });
    const iosPage = await ios.newPage();
    await iosPage.goto(base, { waitUntil: 'networkidle' });
    assert.ok((await iosPage.locator('[data-contact="sms"]').first().getAttribute('href')).startsWith('sms:+5521998114028&body='));
    await ios.close();
    const noJs = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
    const noJsPage = await noJs.newPage();
    await noJsPage.goto(base, { waitUntil: 'networkidle' });
    assert.ok(await noJsPage.locator('#quote-form').isHidden());
    assert.ok(await noJsPage.locator('.noscript-note').isVisible());
    assert.ok((await noJsPage.locator('#hero-actions').innerText()).includes('SMS'));
    await noJs.close();
    assert.deepEqual(errors, []);
    assert.deepEqual(assetErrors, []);
    const result = { base, widths, layouts, passed: ['responsive layout', 'hero contact touch targets', 'markup basics', 'structured data', 'form validation', 'optional email', 'WhatsApp handoff', 'SMS handoff intercepted', 'encoding', 'PII-free intent events', 'service preselection', 'sticky contact visibility', 'FAQ', 'privacy page', 'iOS SMS URL', 'no-JS fallback'], pageErrors: errors, assetErrors };
    fs.writeFileSync(path.join(artifacts, 'qa-results.json'), JSON.stringify(result, null, 2));
    console.log(JSON.stringify(result, null, 2));
    await context.close();
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
