import assert from 'node:assert/strict';
import path from 'node:path';
import test from 'node:test';
import { resolveDataDir } from '../index.js';

test('resolveDataDir prefers the profile context over the environment', () => {
  assert.equal(
    resolveDataDir({ DSH_PROFILE_DIR: 'C:\\env-profile', DSH_HOME: 'C:\\dsh' }, 'C:\\profile'),
    path.join('C:\\profile', 'prompt-launchpad'),
  );
});

test('resolveDataDir falls back to DSH_PROFILE_DIR and then DSH_HOME', () => {
  assert.equal(
    resolveDataDir({ DSH_PROFILE_DIR: 'C:\\env-profile', DSH_HOME: 'C:\\dsh' }, ''),
    path.join('C:\\env-profile', 'prompt-launchpad'),
  );
  assert.equal(
    resolveDataDir({ DSH_HOME: 'C:\\dsh' }, ''),
    path.join('C:\\dsh', 'prompt-launchpad'),
  );
});
