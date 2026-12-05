'use strict';

const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const {execFileSync} = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {test} = require('node:test');

const root = path.resolve(__dirname, '..');
const approvedCapture = '60835809b26b61edae081adfb24fec615f38f79bd49a8e7361ca2c1f80144273';

function manifest(dist) {
  return new Map(fs.readdirSync(dist, {recursive: true})
    .filter(name => fs.statSync(path.join(dist, name)).isFile())
    .sort()
    .map(name => [name, createHash('sha256').update(fs.readFileSync(path.join(dist, name))).digest('hex')]));
}

test('QA e produção usam os mesmos modelos, editor, estilos e captura homologada', () => {
  const checkout = fs.mkdtempSync(path.join(os.tmpdir(), 'usbrin-build-'));
  try {
    const entries = ['assets', 'css', 'js', 'qa', 'scripts', '_headers', 'sitemap.xml', 'robots.txt',
      ...fs.readdirSync(root).filter(name => name.endsWith('.html'))];
    for (const name of entries) {
      fs.cpSync(path.join(root, name), path.join(checkout, name), {recursive: true});
    }
    const dist = path.join(checkout, 'dist');
    const build = (CF_PAGES_PROJECT_NAME, CF_PAGES_BRANCH, PUBLIC_SITE_URL) => {
      const env = {...process.env, CF_PAGES_PROJECT_NAME, CF_PAGES_BRANCH, PUBLIC_SITE_URL};
      delete env.VERCEL_ENV;
      execFileSync(process.execPath, ['scripts/build-static.cjs'], {cwd: checkout, env});
      return manifest(dist);
    };
    const qa = build('usbrin-excelencia-qa', 'qa', 'https://usbrin-excelencia-qa.pages.dev');
    assert.equal(qa.get('assets/studio-interface-v2.webp'), approvedCapture);
    assert.ok(qa.has('_worker.js'));
    assert.ok(qa.has('_routes.json'));
    assert.match(fs.readFileSync(path.join(dist, '_headers'), 'utf8'), /noindex, nofollow/);
    const prod = build('usbrin-site', 'feature/usbrin-studio-mvp', 'https://usbrin.com.br');

    assert.equal(prod.get('assets/studio-interface-v2.webp'), approvedCapture);
    assert.equal([...prod.keys()].filter(name => /^modelo-.*\.html$/.test(name)).length, 50);
    assert.ok(!prod.has('_worker.js'));
    assert.ok(!prod.has('_routes.json'));
    assert.ok(!fs.readFileSync(path.join(dist, 'showroom.html'), 'utf8').includes('Versão de homologação'));
    const fontSheet = fs.readFileSync(path.join(dist, 'css/studio-fontes.css'), 'utf8');
    assert.ok(fontSheet.length < 4000);
    assert.doesNotMatch(fontSheet, /base64/);

    const environmentFiles = ['index.html', 'studio.html', 'parceiros.html', 'portfolio.html', '_headers', '_worker.js', '_routes.json', 'robots.txt', 'sitemap.xml'];
    const changed = [...new Set([...qa.keys(), ...prod.keys()])].filter(name => qa.get(name) !== prod.get(name));
    assert.deepEqual(changed.sort(), environmentFiles.sort());
    assert.deepEqual(build('usbrin-site', 'feature/usbrin-studio-mvp', 'https://usbrin.com.br'), prod);
  } finally {
    fs.rmSync(checkout, {recursive: true, force: true});
  }
});
