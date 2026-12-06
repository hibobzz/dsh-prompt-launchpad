import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { LaunchpadStore } from '../src/store.js';

function makeStore(t, options = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'prompt-launchpad-store-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return { dir, store: new LaunchpadStore({ dir, ...options }) };
}

test('seeds five generic web targets and an empty ledger', (t) => {
  const { store } = makeStore(t);
  const state = store.state();
  assert.equal(state.version, 1);
  assert.equal(state.targets.length, 5);
  assert.equal(state.prompts.length, 0);
  assert.equal(state.launches.length, 0);
  assert.equal(state.targets.every((target) => target.kind === 'web'), true);
  assert.equal(state.settings.browser, process.platform === 'win32' ? 'edge' : 'system');
});

test('one prompt reused for several targets inside the dedupe window', (t) => {
  let now = new Date('2026-01-01T09:00:00Z');
  const { store } = makeStore(t, { now: () => now });
  const first = store.recordLaunch({ text: 'Compare two plans.', targetId: 'chatgpt', tags: ['cost'] });
  now = new Date('2026-01-01T09:04:00Z');
  const second = store.recordLaunch({ text: 'Compare two plans.', targetId: 'deepseek', tags: ['cost'] });
  assert.equal(second.prompt.id, first.prompt.id);
  assert.equal(second.reused, true);
  assert.equal(store.state().prompts.length, 1);
  assert.equal(store.state().launches.length, 2);

  now = new Date('2026-01-01T09:30:00Z');
  const third = store.recordLaunch({ text: 'Compare two plans.', targetId: 'claude' });
  assert.notEqual(third.prompt.id, first.prompt.id);
  assert.equal(store.state().prompts.length, 2);
});

test('launch status, target snapshots, and tags survive a reload', (t) => {
  const { dir, store } = makeStore(t);
  const { prompt, launch } = store.recordLaunch({ text: 'Ship the release.', targetId: 'claude', tags: ['report'] });
  store.updateLaunch(launch.id, 'opened');
  store.addTag(prompt.id, 'manual');
  store.removeTag(prompt.id, 'report');

  const reloaded = new LaunchpadStore({ dir });
  const state = reloaded.state();
  assert.equal(state.launches[0].status, 'opened');
  assert.equal(state.launches[0].targetName, 'Claude');
  assert.equal(state.launches[0].targetColor, '#d97757');
  assert.deepEqual(state.prompts[0].tags, ['manual']);
});

test('target edits keep historical launch snapshots', (t) => {
  const { store } = makeStore(t);
  store.recordLaunch({ text: 'Keep history.', targetId: 'chatgpt' });
  const targets = store.state().targets.map((target) =>
    target.id === 'chatgpt' ? { ...target, name: 'ChatGPT (renamed)' } : target);
  store.setTargets(targets);
  assert.equal(store.state().targets.find((target) => target.id === 'chatgpt').name, 'ChatGPT (renamed)');
  assert.equal(store.state().launches[0].targetName, 'ChatGPT');
});

test('rejects malformed targets before writing', (t) => {
  const { store } = makeStore(t);
  assert.throws(() => store.setTargets([{ id: 'x', name: 'X', kind: 'web', url: 'javascript:alert(1)' }]), (error) => error.code === 'invalid_url');
  assert.throws(() => store.setTargets([{ id: 'x', name: 'X', kind: 'app', appPath: 'relative.exe' }]), (error) => error.code === 'invalid_path');
  assert.throws(() => store.setTargets([
    { id: 'x', name: 'X', kind: 'web', url: 'https://example.com' },
    { id: 'x', name: 'Y', kind: 'web', url: 'https://example.org' },
  ]), (error) => error.code === 'duplicate_target');
  assert.equal(store.state().targets.length, 5);
});

test('export and import round-trip with a backup', (t) => {
  const first = makeStore(t);
  first.store.recordLaunch({ text: 'Export me.', targetId: 'gemini', tags: ['compare'] });
  const exported = first.store.exportData();

  const second = makeStore(t);
  second.store.importData(exported);
  assert.equal(second.store.state().prompts.length, 1);
  assert.equal(second.store.state().prompts[0].text, 'Export me.');
  assert.equal(second.store.state().launches.length, 1);
  const backups = fs.readdirSync(second.dir).filter((name) => name.startsWith('data.backup-'));
  assert.equal(backups.length, 1);
});

test('clear backs up and restores the default targets', (t) => {
  const { dir, store } = makeStore(t);
  store.recordLaunch({ text: 'Clear me.', targetId: 'doubao' });
  store.clear();
  assert.equal(store.state().prompts.length, 0);
  assert.equal(store.state().launches.length, 0);
  assert.equal(store.state().targets.length, 5);
  assert.equal(fs.readdirSync(dir).filter((name) => name.startsWith('data.backup-')).length, 1);
});

test('a corrupt file is refused, preserved, and recoverable', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'prompt-launchpad-corrupt-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.writeFileSync(path.join(dir, 'data.json'), '{not json', 'utf8');

  const store = new LaunchpadStore({ dir });
  assert.equal(store.loadError?.code, 'data_corrupt');
  assert.throws(() => store.state(), (error) => error.code === 'data_corrupt');

  store.recover();
  assert.equal(store.state().targets.length, 5);
  assert.equal(store.state().prompts.length, 0);
  const corrupt = fs.readdirSync(dir).filter((name) => name.startsWith('data.corrupt-'));
  assert.equal(corrupt.length, 1);
});
