import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import test from 'node:test';
import { createLauncher } from '../src/launcher.js';

function harness({ platform = 'win32', exists = true, tasklist = '' } = {}) {
  const spawnCalls = [];
  const execCalls = [];
  const spawn = (command, args, options) => {
    spawnCalls.push({ command, args, options });
    const child = new EventEmitter();
    child.unref = () => {};
    process.nextTick(() => child.emit('spawn'));
    return child;
  };
  const execFile = (file, args, options, callback) => {
    execCalls.push({ file, args, options });
    callback(null, tasklist, '');
  };
  const launcher = createLauncher({
    platform,
    spawn,
    execFile,
    exists: () => exists,
    env: {
      ProgramFiles: 'C:\\PF',
      'ProgramFiles(x86)': 'C:\\PF86',
      LOCALAPPDATA: 'C:\\LA',
    },
  });
  return { launcher, spawnCalls, execCalls };
}

test('web target opens Microsoft Edge when asked', async () => {
  const { launcher, spawnCalls } = harness();
  const result = await launcher.launch({ kind: 'web', url: 'https://example.com/' }, { browser: 'edge' });
  assert.equal(result.status, 'opened');
  assert.match(spawnCalls[0].command, /msedge\.exe$/i);
  assert.deepEqual(spawnCalls[0].args, ['https://example.com/']);
  assert.equal(spawnCalls[0].options.detached, true);
});

test('web target falls back to the system handler without a shell', async () => {
  const { launcher, spawnCalls } = harness();
  const result = await launcher.launch({ kind: 'web', url: 'https://example.com/?a=1&b=2' }, { browser: 'system' });
  assert.equal(result.status, 'opened');
  assert.equal(spawnCalls[0].command, 'rundll32.exe');
  assert.deepEqual(spawnCalls[0].args, ['url.dll,FileProtocolHandler', 'https://example.com/?a=1&b=2']);
});

test('an already running app is not started again', async () => {
  const { launcher, spawnCalls, execCalls } = harness({
    tasklist: 'Agent.exe   1234 Console   1   10,000 K',
  });
  const result = await launcher.launch({
    kind: 'app',
    appPath: 'C:\\Apps\\Agent.exe',
    processName: 'Agent',
  }, { browser: 'edge' });
  assert.equal(result.status, 'already-running');
  assert.equal(spawnCalls.length, 0);
  assert.equal(execCalls[0].file, 'tasklist');
  assert.deepEqual(execCalls[0].args, ['/FI', 'IMAGENAME eq Agent.exe', '/NH']);
});

test('a missing app process starts the executable', async () => {
  const { launcher, spawnCalls } = harness({
    tasklist: 'INFO: No tasks are running which match the specified criteria.',
  });
  const result = await launcher.launch({
    kind: 'app',
    appPath: 'C:\\Apps\\Agent.exe',
    processName: 'Agent',
  }, { browser: 'edge' });
  assert.equal(result.status, 'started');
  assert.equal(spawnCalls[0].command, 'C:\\Apps\\Agent.exe');
  assert.deepEqual(spawnCalls[0].args, []);
});

test('an app without a process name starts directly', async () => {
  const { launcher, spawnCalls, execCalls } = harness();
  const result = await launcher.launch({
    kind: 'app',
    appPath: 'C:\\Apps\\Agent.exe',
    processName: '',
  }, { browser: 'edge' });
  assert.equal(result.status, 'started');
  assert.equal(execCalls.length, 0);
  assert.equal(spawnCalls.length, 1);
});

test('a missing executable fails without spawning', async () => {
  const { launcher, spawnCalls } = harness({ exists: false });
  const result = await launcher.launch({
    kind: 'app',
    appPath: 'C:\\Apps\\Gone.exe',
    processName: '',
  }, { browser: 'edge' });
  assert.equal(result.status, 'failed');
  assert.match(result.detail, /Executable not found/);
  assert.equal(spawnCalls.length, 0);
});

test('isRunning reports the process check it performed', async () => {
  const { launcher } = harness({ tasklist: 'Agent.exe' });
  const check = await launcher.isRunning('Agent');
  assert.equal(check.running, true);
  assert.equal(check.checked, true);
});
