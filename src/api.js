import fs from 'node:fs';
import { StoreError } from './store.js';
import { ValidationError } from './validate.js';
import { defaultTargets } from './defaults.js';

export const ROUTE = '/prompt-launchpad/api';
const MAX_BODY = 2 * 1024 * 1024;
const NOT_FOUND_CODES = new Set(['target_not_found', 'prompt_not_found', 'launch_not_found']);

/** Write one JSON response with no-store caching. */
export function sendJson(response, status, payload) {
  if (response.headersSent) {
    response.destroy();
    return;
  }
  response.writeHead(status, {
    'cache-control': 'no-store',
    'content-type': 'application/json; charset=utf-8',
    'x-content-type-options': 'nosniff',
  });
  response.end(JSON.stringify(payload));
}

function hostName(host) {
  const lower = host.toLowerCase();
  if (lower.startsWith('[')) {
    const end = lower.indexOf(']');
    return end === -1 ? lower : lower.slice(0, end + 1);
  }
  return lower.split(':')[0];
}

/** Whether a Host header names a loopback authority. */
export function isLoopbackHost(host) {
  if (typeof host !== 'string' || host === '') return false;
  const name = hostName(host);
  return name === '127.0.0.1' || name === 'localhost' || name === '[::1]';
}

function isTrustedHost(host, trustedHosts) {
  const lower = host.toLowerCase();
  const name = hostName(lower);
  return trustedHosts.some((entry) => {
    if (typeof entry !== 'string') return false;
    const trusted = entry.toLowerCase();
    return trusted === lower || trusted === name;
  });
}

/**
 * Same-origin check for a route outside the Host's `/api` fence.
 *
 * Host is the one header a DNS-rebinding page cannot forge, so it must name
 * loopback or a host the deployment declared. An absent Host/Origin is allowed:
 * the Desktop proxy strips them before forwarding to the in-process host, and a
 * request without them did not come from a page.
 */
export function sameOrigin(request, trustedHosts = []) {
  const host = request.headers.host;
  if (host !== undefined && !isLoopbackHost(host) && !isTrustedHost(host, trustedHosts)) {
    return false;
  }
  if (request.headers['sec-fetch-site'] === 'cross-site') return false;
  const origin = request.headers.origin;
  if (origin === undefined) return true;
  try {
    const originUrl = new URL(origin);
    if (host !== undefined && originUrl.host === host) return true;
    // Chrome may serialize a loopback Origin without its explicit port.
    if (originUrl.port === '' && host !== undefined && isLoopbackHost(host)) {
      return originUrl.hostname === hostName(host).replace(/^\[|\]$/g, '');
    }
    return false;
  } catch {
    return false;
  }
}

/** Read one JSON body, refusing anything larger than `maxBytes`. */
export async function readJsonBody(request, maxBytes = MAX_BODY) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += buffer.length;
    if (size > maxBytes) {
      throw new ValidationError('body_too_large', 'Request body is too large.');
    }
    chunks.push(buffer);
  }
  if (size === 0) return {};
  const text = Buffer.concat(chunks).toString('utf8');
  try {
    return JSON.parse(text);
  } catch {
    throw new ValidationError('invalid_json', 'Request body is not valid JSON.');
  }
}

function connectionOf(getConnection) {
  try {
    return typeof getConnection === 'function' ? getConnection() : undefined;
  } catch {
    return undefined;
  }
}

function trustedHostsOf(getConnection) {
  const connection = connectionOf(getConnection);
  return Array.isArray(connection?.trustedHosts)
    ? connection.trustedHosts.filter((entry) => typeof entry === 'string')
    : [];
}

/**
 * Ask the Host's own request gate first: it carries the deployment's browser
 * authentication and Host/Origin policy. Older Hosts simply have no gate and
 * the route falls back to `sameOrigin`.
 */
function refuseUnadmitted(getConnection, request, response) {
  const connection = connectionOf(getConnection);
  const gate = connection?.requestRejection;
  if (typeof gate !== 'function') return false;
  let status;
  try {
    status = gate.call(connection, request);
  } catch {
    status = 403;
  }
  if (status === undefined) return false;
  sendJson(response, status, {
    error: {
      code: status === 401 ? 'login_required' : 'untrusted_origin',
      message: status === 401
        ? 'Open the authenticated DSH URL that the launcher printed at startup.'
        : 'This request came from an untrusted origin and was refused.',
    },
  });
  return true;
}

function sendError(response, error) {
  if (error instanceof ValidationError) {
    sendJson(response, NOT_FOUND_CODES.has(error.code) ? 404 : 400, {
      error: { code: error.code, message: error.message },
    });
    return;
  }
  if (error instanceof StoreError) {
    sendJson(response, 500, {
      error: { code: error.code, message: error.message },
      dataDir: error.code === 'data_corrupt' ? error.dataDir : undefined,
    });
    return;
  }
  if (error instanceof SyntaxError) {
    sendJson(response, 400, {
      error: { code: 'invalid_json', message: 'Request body is not valid JSON.' },
    });
    return;
  }
  sendJson(response, 500, {
    error: { code: 'internal', message: error instanceof Error ? error.message : String(error) },
  });
}

/**
 * Build the route handler. `getConnection` is read per request because the
 * Host connection service mounts asynchronously.
 */
export function createApiHandler({ store, launcher, meta, getConnection }) {
  function metaInfo() {
    return {
      app: 'dsh-prompt-launchpad',
      version: meta?.version ?? '0.0.0',
      platform: meta?.platform ?? process.platform,
      dataDir: store.dir,
    };
  }

  async function handleGet(route, response) {
    if (route === '/ping') {
      sendJson(response, 200, { ok: true, app: metaInfo().app, version: metaInfo().version });
      return;
    }
    if (route === '/state') {
      sendJson(response, 200, { data: store.state(), meta: metaInfo() });
      return;
    }
    if (route === '/export') {
      sendJson(response, 200, { ...store.exportData(), meta: metaInfo() });
      return;
    }
    sendJson(response, 404, { error: { code: 'not_found', message: 'Unknown endpoint.' } });
  }

  async function launchTarget(body) {
    const text = body?.text;
    const targetId = body?.targetId;
    if (typeof targetId !== 'string' || targetId === '') {
      throw new ValidationError('target_required', 'Choose a target to launch.');
    }
    const recorded = store.recordLaunch({ text, targetId, tags: body?.tags });
    const target = store.findTarget(targetId);
    if (target === null) {
      // The target was deleted between validation and dispatch; the record
      // remains honest about what happened.
      throw new ValidationError('target_not_found', 'That target no longer exists.');
    }
    let result;
    try {
      result = await launcher.launch(target, store.settings);
    } catch (error) {
      result = { status: 'failed', detail: error instanceof Error ? error.message : String(error) };
    }
    store.updateLaunch(recorded.launch.id, result.status, result.detail);
    return {
      data: store.state(),
      result: {
        ...result,
        targetId: target.id,
        targetName: target.name,
        launchId: recorded.launch.id,
        promptId: recorded.prompt.id,
      },
    };
  }

  async function handlePost(route, request, response) {
    if (route === '/clear') {
      sendJson(response, 200, { data: store.clear() });
      return;
    }
    if (route === '/recover') {
      sendJson(response, 200, { data: store.recover() });
      return;
    }
    if (route === '/targets/restore') {
      sendJson(response, 200, { data: store.setTargets(defaultTargets()) });
      return;
    }

    const body = await readJsonBody(request);

    if (route === '/check') {
      const appPath = typeof body?.appPath === 'string' ? body.appPath.trim() : '';
      const processName = typeof body?.processName === 'string' ? body.processName.trim() : '';
      let exists = null;
      if (appPath !== '') {
        try {
          exists = fs.statSync(appPath).isFile();
        } catch {
          exists = false;
        }
      }
      let running = null;
      if (processName !== '' && typeof launcher?.isRunning === 'function') {
        try {
          const result = await launcher.isRunning(processName);
          running = result?.running === true;
        } catch {
          running = null;
        }
      }
      sendJson(response, 200, { exists, running });
      return;
    }

    if (route === '/launch') {
      sendJson(response, 200, await launchTarget(body));
      return;
    }
    if (route === '/targets') {
      sendJson(response, 200, { data: store.setTargets(body?.targets) });
      return;
    }
    if (route === '/settings') {
      sendJson(response, 200, { data: store.setSettings(body?.settings ?? body) });
      return;
    }
    if (route === '/tags') {
      const promptId = body?.promptId;
      if (typeof promptId !== 'string' || promptId === '') {
        throw new ValidationError('prompt_required', 'Choose a prompt first.');
      }
      if (typeof body?.add === 'string') {
        sendJson(response, 200, { data: store.addTag(promptId, body.add) });
        return;
      }
      if (typeof body?.remove === 'string') {
        sendJson(response, 200, { data: store.removeTag(promptId, body.remove) });
        return;
      }
      throw new ValidationError('invalid_tag', 'Provide a tag to add or remove.');
      return;
    }
    if (route === '/delete') {
      if (typeof body?.promptId === 'string') {
        sendJson(response, 200, { data: store.deletePrompt(body.promptId) });
        return;
      }
      if (typeof body?.launchId === 'string') {
        sendJson(response, 200, { data: store.deleteLaunch(body.launchId) });
        return;
      }
      throw new ValidationError('prompt_required', 'Provide a promptId or launchId.');
    }
    if (route === '/import') {
      sendJson(response, 200, { data: store.importData(body?.data ?? body) });
      return;
    }

    sendJson(response, 404, { error: { code: 'not_found', message: 'Unknown endpoint.' } });
  }

  return async function handler(request, response) {
    try {
      if (refuseUnadmitted(getConnection, request, response)) return;
      if (!sameOrigin(request, trustedHostsOf(getConnection))) {
        sendJson(response, 403, {
          error: { code: 'untrusted_origin', message: 'This request came from an untrusted origin.' },
        });
        return;
      }
      const url = new URL(request.url ?? '/', 'http://localhost');
      if (!url.pathname.startsWith(ROUTE)) {
        sendJson(response, 404, { error: { code: 'not_found', message: 'Unknown route.' } });
        return;
      }
      const route = url.pathname.slice(ROUTE.length) || '/';
      if (request.method === 'GET') {
        await handleGet(route, response);
        return;
      }
      if (request.method === 'POST') {
        await handlePost(route, request, response);
        return;
      }
      response.setHeader('allow', 'GET, POST');
      sendJson(response, 405, { error: { code: 'method_not_allowed', message: 'Use GET or POST.' } });
    } catch (error) {
      if (error instanceof StoreError && error.code === 'data_corrupt') {
        error.dataDir = store.dir;
      }
      sendError(response, error);
    }
  };
}
