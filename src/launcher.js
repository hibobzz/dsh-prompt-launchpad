import { execFile as nodeExecFile, spawn as nodeSpawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

function runFile(execFile, file, args, options) {
  return new Promise((resolve) => {
    try {
      execFile(file, args, options, (error, stdout) => {
        resolve({ error: error ?? null, stdout: String(stdout ?? '') });
      });
    } catch (error) {
      resolve({ error, stdout: '' });
    }
  });
}

function spawnDetached(spawn, command, args, options = {}) {
  return new Promise((resolve) => {
    let child;
    try {
      child = spawn(command, args, {
        detached: true,
        stdio: 'ignore',
        windowsHide: true,
        ...options,
      });
    } catch (error) {
      resolve({ ok: false, error: error.message });
      return;
    }
    let settled = false;
    const finish = (result) => {
      if (settled) return;
      settled = true;
      resolve(result);
    };
    child.once('error', (error) => finish({ ok: false, error: error.message }));
    child.once('spawn', () => {
      try {
        child.unref();
      } catch {
        // A detached child that cannot be unref'd still launched.
      }
      finish({ ok: true });
    });
    const timer = setTimeout(() => finish({ ok: true }), 2000);
    if (typeof timer.unref === 'function') timer.unref();
  });
}

/**
 * Open or start one configured target. This module never accepts a command
 * string from the Client: it only receives a validated Target that the user
 * already stored in their own profile.
 */
export function createLauncher({
  platform = process.platform,
  spawn = nodeSpawn,
  execFile = nodeExecFile,
  exists = fs.existsSync,
  env = process.env,
} = {}) {
  function findEdge() {
    const candidates = [];
    if (env['ProgramFiles(x86)']) {
      candidates.push(path.join(env['ProgramFiles(x86)'], 'Microsoft', 'Edge', 'Application', 'msedge.exe'));
    }
    if (env.ProgramFiles) {
      candidates.push(path.join(env.ProgramFiles, 'Microsoft', 'Edge', 'Application', 'msedge.exe'));
    }
    if (env.LOCALAPPDATA) {
      candidates.push(path.join(env.LOCALAPPDATA, 'Microsoft', 'Edge', 'Application', 'msedge.exe'));
    }
    return candidates.find((candidate) => exists(candidate)) ?? null;
  }

  async function isRunning(processName) {
    if (typeof processName !== 'string' || processName.trim() === '') {
      return { running: false, checked: false };
    }
    if (platform === 'win32') {
      const image = /\.[a-z0-9]+$/i.test(processName) ? processName : `${processName}.exe`;
      const { error, stdout } = await runFile(execFile, 'tasklist', ['/FI', `IMAGENAME eq ${image}`, '/NH'], {
        timeout: 2000,
        windowsHide: true,
      });
      if (error) return { running: false, checked: false, error: error.message };
      return { running: stdout.toLowerCase().includes(image.toLowerCase()), checked: true };
    }
    const { error, stdout } = await runFile(execFile, 'ps', ['-A', '-o', 'comm='], { timeout: 2000 });
    if (error) return { running: false, checked: false, error: error.message };
    const want = processName.toLowerCase();
    const running = stdout
      .split(/\r?\n/)
      .map((line) => line.trim().toLowerCase())
      .filter(Boolean)
      .some((line) => line === want || path.basename(line) === want);
    return { running, checked: true };
  }

  async function openUrl(url, browser) {
    if (platform === 'win32') {
      if (browser === 'edge') {
        const edge = findEdge();
        if (edge !== null) return spawnDetached(spawn, edge, [url]);
      }
      // No shell: `rundll32` hands the URL to the default browser without a
      // command interpreter that could treat `&` in the query as syntax.
      return spawnDetached(spawn, 'rundll32.exe', ['url.dll,FileProtocolHandler', url]);
    }
    if (platform === 'darwin') {
      if (browser === 'edge') {
        return spawnDetached(spawn, 'open', ['-a', 'Microsoft Edge', url]);
      }
      return spawnDetached(spawn, 'open', [url]);
    }
    return spawnDetached(spawn, 'xdg-open', [url]);
  }

  async function launch(target, settings = {}) {
    if (target.kind === 'web') {
      const result = await openUrl(target.url, settings.browser);
      return result.ok
        ? { status: 'opened', detail: '' }
        : { status: 'failed', detail: result.error ?? 'Could not open the browser.' };
    }

    if (target.kind === 'app') {
      if (!exists(target.appPath)) {
        return { status: 'failed', detail: `Executable not found: ${target.appPath}` };
      }
      if (target.processName) {
        const check = await isRunning(target.processName);
        if (check.running) {
          return { status: 'already-running', detail: target.processName };
        }
      }
      if (platform === 'darwin' && target.appPath.endsWith('.app')) {
        const result = await spawnDetached(spawn, 'open', ['-a', target.appPath]);
        return result.ok
          ? { status: 'started', detail: '' }
          : { status: 'failed', detail: result.error ?? 'Could not open the app.' };
      }
      const result = await spawnDetached(spawn, target.appPath, [], {
        cwd: path.dirname(target.appPath),
      });
      return result.ok
        ? { status: 'started', detail: '' }
        : { status: 'failed', detail: result.error ?? 'Could not start the app.' };
    }

    return { status: 'failed', detail: 'Unknown target kind.' };
  }

  return { launch, isRunning, openUrl, findEdge };
}
