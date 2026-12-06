'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {test} = require('node:test');

const source = fs.readFileSync(path.resolve(__dirname, '../qa/share-worker.js'), 'utf8');
const workerURL = 'data:text/javascript;base64,' + Buffer.from(source).toString('base64');
const origin = 'https://qa.example.test';

function request(body, headers = {}) {
  return new Request(origin + '/chave', {
    method: 'POST', headers: {Origin: origin, ...headers}, body, duplex: 'half'
  });
}

test('Worker de QA limita o corpo pelos bytes recebidos e cancela a leitura excedente', async () => {
  const {default: worker} = await import(workerURL);
  const bytes = new TextEncoder();
  let canceled = false;
  const body = new ReadableStream({
    start(controller) {
      controller.enqueue(bytes.encode('á'.repeat(400)));
      controller.enqueue(bytes.encode('á'.repeat(200)));
    },
    cancel() { canceled = true; }
  });
  const response = await worker.fetch(request(body), {});
  assert.equal(response.status, 413);
  assert.equal(canceled, true);
  assert.equal((await worker.fetch(request('{}', {'Content-Length': '1025'}), {})).status, 413);
});

test('Worker de QA preserva o fluxo permitido e os controles de origem e formato', async t => {
  const {default: worker} = await import(workerURL);
  const upstream = t.mock.method(globalThis, 'fetch', async (_url, options) => {
    assert.deepEqual(JSON.parse(options.body), {token: 'exemplo'});
    return new Response('{"ok":true}', {status: 200});
  });
  assert.equal((await worker.fetch(request('{"token":"exemplo"}', {Origin: 'https://outro.example.test'}), {})).status, 403);
  assert.equal((await worker.fetch(request('{"format":"outro"}'), {})).status, 400);
  const response = await worker.fetch(request('{"token":"exemplo"}'), {});
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
  assert.equal(upstream.mock.callCount(), 1);
});
