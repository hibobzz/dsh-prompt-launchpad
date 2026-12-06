import { randomUUID } from 'node:crypto';
import { PALETTE, defaultTargets } from './defaults.js';

export const MAX_TEXT = 20000;
export const MAX_TARGETS = 30;
export const MAX_TAGS = 8;
export const MAX_TAG_LENGTH = 24;
export const MAX_PROMPTS = 5000;
export const MAX_LAUNCHES = 5000;
export const MAX_NAME = 40;
export const MAX_URL = 2048;
export const MAX_PATH = 500;
export const MAX_PROCESS = 120;

const ID_RE = /^[A-Za-z0-9_-]{1,80}$/;
const STATUSES = new Set(['pending', 'opened', 'started', 'already-running', 'failed']);
const FALLBACK_COLOR = '#8b95a5';

/** A user-facing validation failure; `code` is stable for the Client to localize. */
export class ValidationError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'ValidationError';
    this.code = code;
  }
}

export function makeId(prefix) {
  return `${prefix}_${randomUUID().replace(/-/g, '').slice(0, 20)}`;
}

export function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export function normalizeText(value) {
  if (typeof value !== 'string') {
    throw new ValidationError('text_required', 'Prompt text is required.');
  }
  const text = value.replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
  if (text.length === 0) {
    throw new ValidationError('text_required', 'Prompt text is required.');
  }
  if (text.length > MAX_TEXT) {
    throw new ValidationError('text_too_long', `Prompt text must stay under ${MAX_TEXT} characters.`);
  }
  return text;
}

export function normalizeTag(value) {
  if (typeof value !== 'string') return null;
  const tag = value
    .trim()
    .replace(/^#+/, '')
    .replace(/\s+/g, ' ')
    .slice(0, MAX_TAG_LENGTH);
  if (tag.length === 0 || /[\u0000-\u001f]/.test(tag)) return null;
  return tag;
}

export function normalizeTags(value) {
  if (!Array.isArray(value)) return [];
  const tags = [];
  const seen = new Set();
  for (const raw of value) {
    const tag = normalizeTag(raw);
    if (tag === null) continue;
    const key = tag.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    tags.push(tag);
    if (tags.length >= MAX_TAGS) break;
  }
  return tags;
}

export function normalizeColor(value, index = 0) {
  if (value === undefined || value === null || value === '') {
    return PALETTE[index % PALETTE.length];
  }
  if (typeof value !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(value.trim())) {
    throw new ValidationError('invalid_color', 'Color must be a #rrggbb value.');
  }
  return value.trim().toLowerCase();
}

export function normalizeUrl(value) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new ValidationError('invalid_url', 'A web target needs a URL.');
  }
  let text = value.trim();
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(text)) text = `https://${text}`;
  if (text.length > MAX_URL) {
    throw new ValidationError('invalid_url', `URL must stay under ${MAX_URL} characters.`);
  }
  let url;
  try {
    url = new URL(text);
  } catch {
    throw new ValidationError('invalid_url', 'That URL could not be parsed.');
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new ValidationError('invalid_url', 'Only http and https URLs are supported.');
  }
  if (url.username !== '' || url.password !== '') {
    throw new ValidationError('invalid_url', 'URLs with embedded credentials are not supported.');
  }
  return url.toString();
}

export function normalizeAppPath(value) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new ValidationError('invalid_path', 'An app target needs an executable path.');
  }
  const appPath = value.trim();
  if (appPath.length > MAX_PATH) {
    throw new ValidationError('invalid_path', `Path must stay under ${MAX_PATH} characters.`);
  }
  if (appPath.includes('\u0000') || !/^(?:[A-Za-z]:[\\/]|\\\\|\/)/.test(appPath)) {
    throw new ValidationError('invalid_path', 'Use an absolute path, such as C:\\Apps\\App.exe.');
  }
  return appPath;
}

export function normalizeProcessName(value) {
  if (value === undefined || value === null) return '';
  if (typeof value !== 'string') {
    throw new ValidationError('invalid_process', 'Process name must be text.');
  }
  const name = value.trim();
  if (name === '') return '';
  if (name.length > MAX_PROCESS || !/^[A-Za-z0-9 ._-]+$/.test(name)) {
    throw new ValidationError('invalid_process', 'Process name may contain letters, digits, spaces, dots, dashes and underscores.');
  }
  return name;
}

export function validateTarget(raw, index = 0) {
  if (!isPlainObject(raw)) {
    throw new ValidationError('invalid_target', 'Each target must be an object.');
  }
  const id = typeof raw.id === 'string' ? raw.id.trim() : '';
  if (!ID_RE.test(id)) {
    throw new ValidationError('invalid_target', 'Target id is missing or malformed.');
  }
  const name = typeof raw.name === 'string' ? raw.name.trim() : '';
  if (name.length === 0 || name.length > MAX_NAME) {
    throw new ValidationError('invalid_target', `Target name must be 1-${MAX_NAME} characters.`);
  }
  if (raw.kind !== 'web' && raw.kind !== 'app') {
    throw new ValidationError('invalid_target', 'Target kind must be "web" or "app".');
  }
  const color = normalizeColor(raw.color, index);
  if (raw.kind === 'web') {
    return {
      id,
      name,
      kind: 'web',
      url: normalizeUrl(raw.url),
      appPath: '',
      processName: '',
      color,
    };
  }
  return {
    id,
    name,
    kind: 'app',
    url: '',
    appPath: normalizeAppPath(raw.appPath),
    processName: normalizeProcessName(raw.processName),
    color,
  };
}

export function validateTargets(value) {
  if (!Array.isArray(value)) {
    throw new ValidationError('invalid_target', 'Targets must be an array.');
  }
  if (value.length > MAX_TARGETS) {
    throw new ValidationError('too_many_targets', `At most ${MAX_TARGETS} targets are supported.`);
  }
  const ids = new Set();
  const targets = value.map((raw, index) => {
    const target = validateTarget(raw, index);
    if (ids.has(target.id)) {
      throw new ValidationError('duplicate_target', `Target id "${target.id}" appears twice.`);
    }
    ids.add(target.id);
    return target;
  });
  return targets;
}

export function normalizeSettings(value, platform = process.platform) {
  const fallback = platform === 'win32' ? 'edge' : 'system';
  if (!isPlainObject(value)) return { browser: fallback };
  return { browser: value.browser === 'edge' || value.browser === 'system' ? value.browser : fallback };
}

function normalizeTimestamp(value) {
  if (typeof value !== 'string' || Number.isNaN(Date.parse(value))) {
    throw new ValidationError('invalid_data', 'A stored timestamp is missing or malformed.');
  }
  return new Date(value).toISOString();
}

function normalizeStoredText(value) {
  if (typeof value !== 'string') {
    throw new ValidationError('invalid_data', 'A stored prompt has no text.');
  }
  const text = value.replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
  if (text.length === 0 || text.length > MAX_TEXT) {
    throw new ValidationError('invalid_data', 'A stored prompt has invalid text.');
  }
  return text;
}

/**
 * Validate a complete ledger read from disk or supplied by an import.
 * Orphan launches are dropped; malformed structure is refused so a caller can
 * preserve the original file instead of silently overwriting it.
 */
export function sanitizeData(raw, platform = process.platform) {
  if (!isPlainObject(raw)) {
    throw new ValidationError('invalid_data', 'The data file must contain an object.');
  }
  if (raw.version !== 1) {
    throw new ValidationError('invalid_data', 'Unsupported data version.');
  }
  const targets = Array.isArray(raw.targets) ? validateTargets(raw.targets) : defaultTargets();
  const targetById = new Map(targets.map((target) => [target.id, target]));

  const prompts = [];
  const promptIds = new Set();
  const rawPrompts = Array.isArray(raw.prompts) ? raw.prompts : [];
  if (rawPrompts.length > MAX_PROMPTS) {
    throw new ValidationError('invalid_data', `At most ${MAX_PROMPTS} prompts are supported.`);
  }
  for (const item of rawPrompts) {
    if (!isPlainObject(item) || typeof item.id !== 'string' || !ID_RE.test(item.id)) {
      throw new ValidationError('invalid_data', 'A stored prompt has an invalid id.');
    }
    if (promptIds.has(item.id)) {
      throw new ValidationError('invalid_data', 'A stored prompt id appears twice.');
    }
    promptIds.add(item.id);
    prompts.push({
      id: item.id,
      text: normalizeStoredText(item.text),
      createdAt: normalizeTimestamp(item.createdAt),
      tags: normalizeTags(item.tags),
    });
  }

  const launches = [];
  const launchIds = new Set();
  const rawLaunches = Array.isArray(raw.launches) ? raw.launches : [];
  if (rawLaunches.length > MAX_LAUNCHES) {
    throw new ValidationError('invalid_data', `At most ${MAX_LAUNCHES} launches are supported.`);
  }
  for (const item of rawLaunches) {
    if (!isPlainObject(item) || typeof item.id !== 'string' || !ID_RE.test(item.id)) {
      throw new ValidationError('invalid_data', 'A stored launch has an invalid id.');
    }
    if (launchIds.has(item.id)) continue;
    if (typeof item.promptId !== 'string' || !promptIds.has(item.promptId)) continue;
    launchIds.add(item.id);
    const target = targetById.get(item.targetId);
    const status = STATUSES.has(item.status) ? item.status : 'pending';
    const targetKind = item.targetKind === 'app' || item.targetKind === 'web'
      ? item.targetKind
      : target?.kind ?? 'web';
    launches.push({
      id: item.id,
      promptId: item.promptId,
      targetId: typeof item.targetId === 'string' ? item.targetId : '',
      at: normalizeTimestamp(item.at),
      status,
      targetName: typeof item.targetName === 'string' && item.targetName.trim() !== ''
        ? item.targetName.trim().slice(0, MAX_NAME)
        : target?.name ?? 'Unknown',
      targetColor: typeof item.targetColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(item.targetColor)
        ? item.targetColor.toLowerCase()
        : target?.color ?? FALLBACK_COLOR,
      targetKind,
      detail: typeof item.detail === 'string' ? item.detail.slice(0, 500) : '',
    });
  }

  prompts.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  launches.sort((a, b) => b.at.localeCompare(a.at));

  return {
    version: 1,
    targets,
    prompts,
    launches,
    settings: normalizeSettings(raw.settings, platform),
  };
}
