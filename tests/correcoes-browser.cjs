'use strict';

const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const {chromium} = require('playwright');
const {isExternalRequest, openOfflineDocument} = require('./offline-document.cjs');

const dist = path.resolve(__dirname, '../dist');
const evidence = path.resolve(__dirname, 'artifacts/correcoes');
const key = 'usbrin-studio-free-c01';
const axeSource = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const tabs = [
  'aulas-prisma', 'escola-trilhas', 'harmonia-lab', 'luz-solar',
  'maia-advocacia', 'oficio-tecnico', 'pausa', 'vertice-digital'
];
const mime = {'.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript',
  '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2'};

function serve(request, response) {
  try {
    const url = new URL(request.url, 'http://localhost');
    const route = url.pathname === '/' ? '/index.html' : url.pathname;
    const filename = path.resolve(dist, '.' + decodeURIComponent(route));
    if (!filename.startsWith(dist + path.sep)) throw Error('Invalid path');
    const file = fs.existsSync(filename) ? filename : filename + '.html';
    const body = fs.readFileSync(file);
    response.writeHead(200, {'Content-Type': mime[path.extname(file)] || 'application/octet-stream'});
    response.end(body);
  } catch {
    response.writeHead(404);
    response.end();
  }
}

const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

async function photoCards(scope) {
  return scope.locator('#atelier-cards .product').evaluateAll(async cards => Promise.all(cards.map(async card => {
    const img = card.querySelector('img');
    img.loading = 'eager';
    await img.decode();
    return {id: card.dataset.product, src: img.currentSrc, fallback: img.dataset.fallback === '1'};
  })));
}

function sourceBytes(src) {
  if (src.startsWith('data:')) return Buffer.from(src.split(',')[1], 'base64');
  const asset = new URL(src).pathname;
  assert.match(asset, /^\/assets\/projetos\/[a-zA-Z0-9.-]+\.webp$/);
  return fs.readFileSync(path.join(dist, asset));
}

function fingerprints(photos) {
  return Object.fromEntries(photos.map(({id, src, fallback}) => {
    assert.equal(fallback, false, 'Imagem alternativa em ' + id);
    return [id, sha256(sourceBytes(src))];
  }));
}

async function verifyPhotos(browser, base, slug) {
  const context = await browser.newContext({viewport: {width: 1440, height: 900}});
  await context.route('**/*', route => route.request().url().startsWith(base + '/') ? route.continue() : route.abort());
  const page = await context.newPage();
  const requestsFailed = [];
  page.on('requestfailed', request => {
    if (/csp/i.test(request.failure()?.errorText || '')) requestsFailed.push(request.url());
  });

  try {
    await page.goto(base + '/demo-' + slug + '.html');
    const original = await photoCards(page);
    assert.equal(original.length, 6);
    const expected = fingerprints(original);
    assert.equal(new Set(Object.values(expected)).size, 6);

    await page.goto(base + '/showroom.html?demo=' + slug);
    await page.locator('[data-tool=layers]').click();
    await page.locator('.layerlist button').first().waitFor();
    const iframe = page.locator('#modelFrame');
    assert.equal(await iframe.getAttribute('sandbox'), 'allow-scripts');
    const frame = page.frameLocator('#modelFrame');
    const preview = await photoCards(frame);
    assert.ok(preview.every(photo => photo.src.startsWith('data:image/webp;base64,')));
    assert.deepEqual(fingerprints(preview), expected);
    await page.locator('#previewToggle').click();
    for (const id of Object.keys(expected)) {
      await frame.locator('[data-product="' + id + '"] .product-photo').press('Enter');
      const detail = await frame.locator('#detail-photo').evaluate(async img => {
        await img.decode();
        return {src: img.currentSrc, fallback: img.dataset.fallback === '1'};
      });
      assert.equal(detail.fallback, false);
      assert.equal(sha256(sourceBytes(detail.src)), expected[id]);
      await frame.locator('#dialog-close').press('Enter');
      await frame.locator('#atelier-dialog').waitFor({state: 'hidden'});
    }
    assert.deepEqual(requestsFailed, []);

    await page.locator('#finish').click();
    const downloaded = page.waitForEvent('download');
    await page.locator('#downloadHtml').click();
    const download = await downloaded;
    assert.equal(download.suggestedFilename(), 'index.html');

    const offline = await browser.newContext({offline: true});
    const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'usbrin-export-'));
    try {
      const file = path.join(folder, 'index.html');
      await download.saveAs(file);
      const exported = await offline.newPage();
      const external = [];
      exported.on('request', request => {
        if (isExternalRequest(request.url())) external.push(request.url());
      });
      await openOfflineDocument(exported, file);
      assert.deepEqual(fingerprints(await photoCards(exported)), expected);
      assert.deepEqual(external, []);
    } finally {
      await offline.close();
      fs.rmSync(folder, {recursive: true, force: true});
    }
    return {slug, photos: expected, detailPhotos: 6, offline: true};
  } finally {
    await context.close();
  }
}

async function verifyRecovery(browser, base) {
  const context = await browser.newContext();
  const page = await context.newPage();
  try {
    await page.goto(base + '/showroom.html?demo=linho-interiores');
    const name = page.getByLabel('Nome da marca');
    await name.fill('Rascunho anterior');
    await name.blur();
    await page.evaluate(() => {
      const write = Storage.prototype.setItem;
      window.allowAuditStorage = false;
      Storage.prototype.setItem = function (id, value) {
        if (id === 'usbrin-studio-free-c01' && !window.allowAuditStorage) {
          throw new DOMException('Quota simulada', 'QuotaExceededError');
        }
        return write.call(this, id, value);
      };
    });
    await name.fill('Alteração que precisa ser recuperada');
    await name.blur();
    await page.locator('#home').click();
    const recovery = page.locator('#saveRecovery');
    await recovery.waitFor({state: 'visible'});
    assert.equal(await name.inputValue(), 'Alteração que precisa ser recuperada');

    await page.locator('#retryLocalSave').click();
    assert.equal(await recovery.isVisible(), true);
    assert.match(await page.locator('#recoveryStatus').innerText(), /continua indisponível/);
    const download = page.waitForEvent('download');
    await page.locator('#downloadRecovery').click();
    const json = JSON.parse(fs.readFileSync(await (await download).path(), 'utf8'));
    assert.equal(json.project.name, 'Alteração que precisa ser recuperada');
    assert.equal(await page.evaluate(k => JSON.parse(localStorage.getItem(k)).name, key), 'Rascunho anterior');

    // O navegador exibe seu aviso nativo ao tentar sair de uma aba com alterações.
    let warned = false;
    page.once('dialog', async dialog => {
      warned = dialog.type() === 'beforeunload';
      await dialog.dismiss();
    });
    await page.reload().catch(() => {});
    assert.equal(warned, true);
    assert.equal(await name.inputValue(), 'Alteração que precisa ser recuperada');

    await page.evaluate(() => { window.allowAuditStorage = true; });
    await page.locator('#retryLocalSave').click();
    await recovery.waitFor({state: 'hidden'});
    await page.locator('#home').click();
    await page.locator('#resumeTop').click();
    assert.equal(await name.inputValue(), 'Alteração que precisa ser recuperada');

    await page.evaluate(() => { window.allowAuditStorage = false; });
    await name.fill('Alteração descartada conscientemente');
    await name.blur();
    await page.locator('[data-tool=models]').click();
    await page.getByRole('button', {name: 'Explorar 50 modelos'}).click();
    await page.locator('#modelGrid article').filter({hasText: 'Vereda Planejados'})
      .getByRole('button', {name: /Personalizar/}).click();
    await recovery.waitFor({state: 'visible'});
    assert.equal(await page.locator('#modelName').innerText(), 'Linho Interiores');
    page.once('dialog', dialog => dialog.accept());
    await page.locator('#discardUnsaved').click();
    await page.locator('#resumeTop').click();
    assert.equal(await name.inputValue(), 'Alteração que precisa ser recuperada');
    return {quota: true, json: true, beforeUnload: true, retry: true, modelChange: true, discard: true};
  } finally {
    await context.close();
  }
}

async function verifyMobileAndAccessibility(browser, base) {
  const page = await browser.newPage({viewport: {width: 390, height: 844}, reducedMotion: 'reduce'});
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  for (const [name, expectedPath] of [['Crie seu site', /\/showroom(?:\.html)?$/], ['50 Projetos', /\/portfolio\.html$/]]) {
    await page.goto(base + '/');
    await page.locator('.nav-toggle').press('Enter');
    await page.locator('#mobile-menu').getByRole('link', {name, exact: true}).click();
    await page.waitForURL(expectedPath);
  }
  await page.goto(base + '/');
  await page.locator('.nav-toggle').press('Enter');
  await page.locator('#mobile-menu').getByRole('link', {name: 'Soluções'}).click();
  assert.equal(await page.evaluate(() => document.activeElement.id), 'solucoes');
  assert.deepEqual(errors, []);

  const accessibility = [];
  for (const slug of [...tabs, 'fluxo', 'nimbo']) {
    await page.goto(base + '/demo-' + slug + '.html');
    await page.evaluate(axeSource);
    const result = await page.evaluate(async () => {
      const run = await axe.run({runOnly: {type: 'tag',
        values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']}});
      return run.violations.map(violation => ({id: violation.id, targets: violation.nodes.map(node => node.target)}));
    });
    assert.deepEqual(result, [], slug);
    if (tabs.includes(slug)) {
      await page.locator('[data-tab="0"]').press('ArrowRight');
      const active = page.locator('[data-tab="1"]');
      assert.equal(await active.getAttribute('aria-pressed'), 'true', slug);
      assert.equal(await page.evaluate(() => document.activeElement.dataset.tab), '1', slug);
      assert.equal(await active.getAttribute('aria-controls'), 'detail-panel');
    }
    accessibility.push({slug, violations: result});
  }
  await page.close();
  return {mobileMenu: true, accessibility};
}

(async () => {
  const server = http.createServer(serve);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = 'http://127.0.0.1:' + server.address().port;
  let browser;
  try {
    browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || undefined});
    const results = {photos: []};
    for (const slug of ['aurea-joias', 'essencia-cosmeticos']) {
      results.photos.push(await verifyPhotos(browser, base, slug));
    }
    results.recovery = await verifyRecovery(browser, base);
    Object.assign(results, await verifyMobileAndAccessibility(browser, base));
    fs.mkdirSync(evidence, {recursive: true});
    fs.writeFileSync(path.join(evidence, 'resultado.json'), JSON.stringify(results, null, 2) + '\n');
    console.log('Correções validadas: 12 identidades de foto, recuperação de rascunho, menu móvel e 10 demos com axe.');
  } finally {
    await browser?.close();
    server.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
