import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { createApiHandler, isLoopbackHost, sameOrigin } from '../src/api.js';
import { LaunchpadStore } from '../src/store.js';

async function startServer(t, { getConnection } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'prompt-launchpad-api-'));
  const store = new LaunchpadStore({ dir });
  const handler = createApiHandler({
    store,
    launcher: {
      launch: async () => ({ status: 'opened', detail: '' }),
      isRunning: async () => ({ running: false, checked: true }),
    },
    meta: { version: '0.1.0-test', platform: process.platform },
    getConnection,
  });
  const server = http.createServer(handler);
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  t.after(async () => {
    await new Promise((resolve) => server.close(resolve));
    fs.rmSync(dir, { recursive: true, force: true });
  });
  const base = `http://127.0.0.1:${server.address().port}/prompt-launchpad/api`;
  return { base, store };
}

function post(base, route, body) {
  return fetch(`${base}${route}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
}

test('ping and state answer with the seeded ledger', async (t) => {
  const { base } = await startServer(t);
  const ping = await fetch(`${base}/ping`);
  assert.equal(ping.status, 200);
  assert.equal((await ping.json()).ok, true);

  const state = await fetch(`${base}/state`);
  assert.equal(state.status, 200);
  const payload = await state.json();
  assert.equal(payload.data.targets.length, 5);
  assert.equal(payload.meta.version, '0.1.0-test');
});

test('launch records one prompt and reuses it for a second target', async (t) => {
  const { base, store } = await startServer(t);
  const first = await post(base, '/launch', { text: 'Compare plans.', targetId: 'chatgpt', tags: ['cost'] });
  assert.equal(first.status, 200);
  const firstBody = await first.json();
  assert.equal(firstBody.result.status, 'opened');
  assert.equal(firstBody.result.targetName, 'ChatGPT');
  assert.equal(firstBody.data.prompts.length, 1);
  assert.equal(firstBody.data.launches.length, 1);
  assert.equal(store.state().launches[0].status, 'opened');

  const second = await post(base, '/launch', { text: 'Compare plans.', targetId: 'deepseek' });
  assert.equal(second.status, 200);
  const secondBody = await second.json();
  assert.equal(secondBody.data.prompts.length, 1);
  assert.equal(secondBody.data.launches.length, 2);
});

test('the path and process check reports what it saw', async (t) => {
  const { base } = await startServer(t);
  const existing = await post(base, '/check', { appPath: process.execPath, processName: 'node' });
  assert.equal(existing.status, 200);
  const existingBody = await existing.json();
  assert.equal(existingBody.exists, true);
  assert.equal(existingBody.running, false);

  const missing = await post(base, '/check', { appPath: 'C:\\definitely-missing\\App.exe', processName: '' });
  assert.equal(missing.status, 200);
  const missingBody = await missing.json();
  assert.equal(missingBody.exists, false);
  assert.equal(missingBody.running, null);
});

test('invalid launch requests are refused with stable codes', async (t) => {
  const { base } = await startServer(t);
  const empty = await post(base, '/launch', { text: '   ', targetId: 'chatgpt' });
  assert.equal(empty.status, 400);
  assert.equal((await empty.json()).error.code, 'text_required');

  const missing = await post(base, '/launch', { text: 'Hello', targetId: 'nope' });
  assert.equal(missing.status, 404);
  assert.equal((await missing.json()).error.code, 'target_not_found');
});

test('targets, tags, and deletion round-trip through the API', async (t) => {
  const { base } = await startServer(t);
  const invalid = await post(base, '/targets', {
    targets: [{ id: 'x', name: 'X', kind: 'web', url: 'javascript:alert(1)' }],
  });
  assert.equal(invalid.status, 400);
  assert.equal((await invalid.json()).error.code, 'invalid_url');

  const launch = await post(base, '/launch', { text: 'Tag me.', targetId: 'claude' });
  const promptId = (await launch.json()).data.prompts[0].id;

  const added = await post(base, '/tags', { promptId, add: 'manual' });
  assert.equal(added.status, 200);
  assert.deepEqual((await added.json()).data.prompts[0].tags, ['manual']);

  const removed = await post(base, '/tags', { promptId, remove: 'manual' });
  assert.equal(removed.status, 200);
  assert.deepEqual((await removed.json()).data.prompts[0].tags, []);

  const deleted = await post(base, '/delete', { promptId });
  assert.equal(deleted.status, 200);
  assert.equal((await deleted.json()).data.prompts.length, 0);
});

test('export, import, and clear preserve the ledger boundary', async (t) => {
  const { base } = await startServer(t);
  await post(base, '/launch', { text: 'Export me.', targetId: 'gemini', tags: ['compare'] });

  const exported = await (await fetch(`${base}/export`)).json();
  assert.equal(exported.app, 'dsh-prompt-launchpad');
  assert.equal(exported.data.prompts.length, 1);

  const imported = await post(base, '/import', { data: exported.data });
  assert.equal(imported.status, 200);
  assert.equal((await imported.json()).data.prompts.length, 1);

  const cleared = await post(base, '/clear', {});
  assert.equal(cleared.status, 200);
  const clearedBody = await cleared.json();
  assert.equal(clearedBody.data.prompts.length, 0);
  assert.equal(clearedBody.data.targets.length, 5);
});

test('same-origin and cross-site requests are distinguished', async (t) => {
  const { base } = await startServer(t);
  const foreign = await fetch(`${base}/state`, { headers: { origin: 'http://evil.example' } });
  assert.equal(foreign.status, 403);

  const nullOrigin = await fetch(`${base}/state`, { headers: { origin: 'null' } });
  assert.equal(nullOrigin.status, 403);

  const crossSite = await fetch(`${base}/state`, { headers: { 'sec-fetch-site': 'cross-site' } });
  assert.equal(crossSite.status, 403);
});

test('a rejecting Host gate wins before the origin check', async (t) => {
  const { base } = await startServer(t, {
    getConnection: () => ({ requestRejection: () => 401, trustedHosts: [] }),
  });
  const response = await fetch(`${base}/state`);
  assert.equal(response.status, 401);
  assert.equal((await response.json()).error.code, 'login_required');
});

test('unknown routes and methods are refused', async (t) => {
  const { base } = await startServer(t);
  const unknown = await post(base, '/unknown', {});
  assert.equal(unknown.status, 404);
  const wrongMethod = await fetch(`${base}/state`, { method: 'PUT' });
  assert.equal(wrongMethod.status, 405);
});

test('sameOrigin handles loopback, trusted hosts, and port omission', () => {
  assert.equal(isLoopbackHost('127.0.0.1:1679'), true);
  assert.equal(isLoopbackHost('localhost:1679'), true);
  assert.equal(isLoopbackHost('evil.example'), false);
  assert.equal(sameOrigin({ headers: { host: '127.0.0.1:1679', origin: 'http://127.0.0.1:1679' } }), true);
  assert.equal(sameOrigin({ headers: { host: '127.0.0.1:1679', origin: 'http://127.0.0.1' } }), true);
  assert.equal(sameOrigin({ headers: { host: 'evil.example', origin: 'http://evil.example' } }), false);
  assert.equal(sameOrigin({ headers: { host: '127.0.0.1:1679', 'sec-fetch-site': 'cross-site' } }), false);
  assert.equal(sameOrigin({ headers: { host: '127.0.0.1:1679', origin: 'null' } }), false);
  assert.equal(sameOrigin({ headers: {} }), true);
  assert.equal(sameOrigin(
    { headers: { host: 'dsh.example.org:1679', origin: 'http://dsh.example.org:1679' } },
    ['dsh.example.org'],
  ), true);
});
