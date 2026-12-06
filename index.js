import os from 'node:os';
import path from 'node:path';
import { createApiHandler, ROUTE } from './src/api.js';
import { createLauncher } from './src/launcher.js';
import { LaunchpadStore } from './src/store.js';

const VERSION = '0.1.0';

/**
 * The ledger lives in the profile, beside the plugins the profile installed.
 * It never goes into the package directory (which may be a read-only ASAR) and
 * never into the workspace.
 *
 * The launcher exposes the profile through `profileContext.dir`; the
 * environment variable is the fallback for a profile launched by a shell that
 * does not publish the service.
 */
export function resolveDataDir(env = process.env, profileDir = '') {
  const fromContext = typeof profileDir === 'string' ? profileDir.trim() : '';
  const fromEnv = typeof env.DSH_PROFILE_DIR === 'string' ? env.DSH_PROFILE_DIR.trim() : '';
  const profile = fromContext !== '' ? fromContext : fromEnv;
  if (profile !== '') return path.join(profile, 'prompt-launchpad');
  const home = typeof env.DSH_HOME === 'string' && env.DSH_HOME.trim() !== ''
    ? env.DSH_HOME.trim()
    : path.join(os.homedir(), '.dsh');
  return path.join(home, 'prompt-launchpad');
}

function profileDirOf(ctx) {
  try {
    const context = ctx.get('profileContext') ?? ctx.profileContext;
    return typeof context?.dir === 'string' ? context.dir : '';
  } catch {
    return '';
  }
}

/**
 * Host half: one prefix route on the running web server, backed by a JSON file
 * in the profile and a launcher that only acts on targets the user configured.
 */
export function apply(ctx) {
  ctx.inject(['webServer'], (hostCtx) => {
    const store = new LaunchpadStore({ dir: resolveDataDir(process.env, profileDirOf(ctx)) });
    const launcher = createLauncher();
    const handler = createApiHandler({
      store,
      launcher,
      meta: { version: VERSION, platform: process.platform },
      getConnection: () => ctx.get('connection'),
    });
    hostCtx.effect(() => hostCtx.webServer.register({
      kind: 'prefix',
      path: ROUTE,
      handler,
    }), 'prompt-launchpad: local api route');
    console.info(`[prompt-launchpad] API ${ROUTE} · data ${store.dir}`);
  });
}
