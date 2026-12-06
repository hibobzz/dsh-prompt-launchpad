import fs from 'node:fs';
import path from 'node:path';
import { defaultData } from './defaults.js';
import {
  MAX_TAGS,
  ValidationError,
  clone,
  makeId,
  normalizeSettings,
  normalizeTag,
  normalizeTags,
  normalizeText,
  sanitizeData,
  validateTargets,
} from './validate.js';

/** A storage failure the API can report without guessing at its cause. */
export class StoreError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'StoreError';
    this.code = code;
  }
}

function stamp() {
  return new Date().toISOString().replace(/[:.]/g, '-');
}

/**
 * One JSON file per profile. Every mutation runs against a clone and only
 * replaces the in-memory state after the atomic write succeeds; a failed write
 * leaves the previous state intact.
 */
export class LaunchpadStore {
  constructor({
    dir,
    now = () => new Date(),
    platform = process.platform,
    dedupeMs = 10 * 60 * 1000,
    maxLaunches = 5000,
  } = {}) {
    if (typeof dir !== 'string' || dir.trim() === '') {
      throw new StoreError('invalid_dir', 'A data directory is required.');
    }
    this.dir = dir;
    this.filePath = path.join(dir, 'data.json');
    this.now = now;
    this.platform = platform;
    this.dedupeMs = dedupeMs;
    this.maxLaunches = maxLaunches;
    this.data = null;
    this.loadError = null;
    this.reload();
  }

  reload() {
    try {
      fs.mkdirSync(this.dir, { recursive: true });
      this.data = this.readOrSeed();
      this.loadError = null;
    } catch (error) {
      this.data = null;
      this.loadError = error instanceof StoreError
        ? error
        : new StoreError('data_corrupt', error.message);
    }
  }

  readOrSeed() {
    if (!fs.existsSync(this.filePath)) {
      const data = defaultData(this.platform);
      this.write(data);
      return data;
    }
    const raw = fs.readFileSync(this.filePath, 'utf8');
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (error) {
      throw new StoreError('data_corrupt', `Data file is not valid JSON: ${error.message}`);
    }
    try {
      return sanitizeData(parsed, this.platform);
    } catch (error) {
      throw new StoreError('data_corrupt', `Data file failed validation: ${error.message}`);
    }
  }

  write(data) {
    fs.mkdirSync(this.dir, { recursive: true });
    const temporary = `${this.filePath}.tmp-${process.pid}-${Date.now()}`;
    try {
      fs.writeFileSync(temporary, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
      fs.renameSync(temporary, this.filePath);
    } catch (error) {
      try {
        fs.rmSync(temporary, { force: true });
      } catch {
        // Best effort: the original error is the one worth reporting.
      }
      throw new StoreError('write_failed', `Could not write the data file: ${error.message}`);
    }
  }

  ensure() {
    if (this.loadError !== null) throw this.loadError;
    if (this.data === null) throw new StoreError('data_corrupt', 'The data file is unavailable.');
    return this.data;
  }

  state() {
    return clone(this.ensure());
  }

  mutate(operation) {
    this.ensure();
    const before = clone(this.data);
    try {
      const result = operation(this.data);
      this.write(this.data);
      return result;
    } catch (error) {
      this.data = before;
      throw error;
    }
  }

  get settings() {
    return clone(this.ensure().settings);
  }

  findTarget(targetId) {
    return this.ensure().targets.find((target) => target.id === targetId) ?? null;
  }

  recordLaunch({ text, targetId, tags = [] }) {
    const cleanText = normalizeText(text);
    const cleanTags = normalizeTags(tags);
    const target = this.findTarget(targetId);
    if (target === null) {
      throw new ValidationError('target_not_found', 'That target no longer exists.');
    }
    const at = new Date(this.now());
    const atIso = at.toISOString();
    const result = this.mutate((data) => {
      let prompt = null;
      for (const candidate of data.prompts) {
        const age = at.getTime() - Date.parse(candidate.createdAt);
        if (age > this.dedupeMs) break;
        if (candidate.text === cleanText) {
          prompt = candidate;
          break;
        }
      }
      let reused = true;
      if (prompt === null) {
        reused = false;
        prompt = {
          id: makeId('p'),
          text: cleanText,
          createdAt: atIso,
          tags: cleanTags,
        };
        data.prompts.unshift(prompt);
      } else if (cleanTags.length > 0) {
        prompt.tags = normalizeTags([...prompt.tags, ...cleanTags]);
      }
      const launch = {
        id: makeId('l'),
        promptId: prompt.id,
        targetId: target.id,
        at: atIso,
        status: 'pending',
        targetName: target.name,
        targetColor: target.color,
        targetKind: target.kind,
        detail: '',
      };
      data.launches.unshift(launch);
      this.prune(data);
      return { prompt: clone(prompt), launch: clone(launch), reused };
    });
    return result;
  }

  updateLaunch(launchId, status, detail = '') {
    if (typeof launchId !== 'string' || launchId === '') {
      throw new ValidationError('launch_not_found', 'That launch no longer exists.');
    }
    return this.mutate((data) => {
      const launch = data.launches.find((item) => item.id === launchId);
      if (launch === undefined) {
        throw new ValidationError('launch_not_found', 'That launch no longer exists.');
      }
      launch.status = status;
      launch.detail = typeof detail === 'string' ? detail.slice(0, 500) : '';
      return clone(launch);
    });
  }

  prune(data) {
    if (data.launches.length > this.maxLaunches) {
      data.launches = data.launches.slice(0, this.maxLaunches);
    }
    const active = new Set(data.launches.map((launch) => launch.promptId));
    data.prompts = data.prompts.filter((prompt) => active.has(prompt.id));
  }

  setTargets(targets) {
    const clean = validateTargets(targets);
    this.mutate((data) => {
      data.targets = clean;
    });
    return this.state();
  }

  setSettings(patch) {
    const next = normalizeSettings({ ...this.ensure().settings, ...patch }, this.platform);
    this.mutate((data) => {
      data.settings = next;
    });
    return this.state();
  }

  addTag(promptId, value) {
    const tag = normalizeTag(value);
    if (tag === null) {
      throw new ValidationError('invalid_tag', 'Tag must be 1-24 visible characters.');
    }
    this.mutate((data) => {
      const prompt = data.prompts.find((item) => item.id === promptId);
      if (prompt === undefined) {
        throw new ValidationError('prompt_not_found', 'That prompt no longer exists.');
      }
      const exists = prompt.tags.some((item) => item.toLowerCase() === tag.toLowerCase());
      if (exists) return;
      if (prompt.tags.length >= MAX_TAGS) {
        throw new ValidationError('too_many_tags', `At most ${MAX_TAGS} tags are supported per prompt.`);
      }
      prompt.tags.push(tag);
    });
    return this.state();
  }

  removeTag(promptId, value) {
    const tag = normalizeTag(value);
    this.mutate((data) => {
      const prompt = data.prompts.find((item) => item.id === promptId);
      if (prompt === undefined) {
        throw new ValidationError('prompt_not_found', 'That prompt no longer exists.');
      }
      prompt.tags = prompt.tags.filter((item) => item.toLowerCase() !== (tag ?? '').toLowerCase());
    });
    return this.state();
  }

  deletePrompt(promptId) {
    let removed = false;
    this.mutate((data) => {
      const before = data.prompts.length;
      data.prompts = data.prompts.filter((prompt) => prompt.id !== promptId);
      data.launches = data.launches.filter((launch) => launch.promptId !== promptId);
      removed = data.prompts.length !== before;
    });
    if (!removed) {
      throw new ValidationError('prompt_not_found', 'That prompt no longer exists.');
    }
    return this.state();
  }

  deleteLaunch(launchId) {
    let promptId = null;
    this.mutate((data) => {
      const launch = data.launches.find((item) => item.id === launchId);
      if (launch === undefined) {
        throw new ValidationError('launch_not_found', 'That launch no longer exists.');
      }
      promptId = launch.promptId;
      data.launches = data.launches.filter((item) => item.id !== launchId);
      if (!data.launches.some((item) => item.promptId === promptId)) {
        data.prompts = data.prompts.filter((prompt) => prompt.id !== promptId);
      }
    });
    return this.state();
  }

  exportData() {
    return {
      app: 'dsh-prompt-launchpad',
      version: 1,
      exportedAt: new Date(this.now()).toISOString(),
      data: this.state(),
    };
  }

  importData(raw) {
    const candidate = raw !== null && typeof raw === 'object' && 'data' in raw ? raw.data : raw;
    let clean;
    try {
      clean = sanitizeData(candidate, this.platform);
    } catch (error) {
      throw new ValidationError('invalid_import', `Import failed validation: ${error.message}`);
    }
    this.backup('import');
    this.mutate((data) => {
      data.targets = clean.targets;
      data.prompts = clean.prompts;
      data.launches = clean.launches;
      data.settings = clean.settings;
    });
    return this.state();
  }

  clear() {
    this.backup('clear');
    this.mutate((data) => {
      const fresh = defaultData(this.platform);
      data.targets = fresh.targets;
      data.prompts = [];
      data.launches = [];
      data.settings = fresh.settings;
    });
    return this.state();
  }

  recover() {
    if (fs.existsSync(this.filePath)) {
      const target = path.join(this.dir, `data.corrupt-${stamp()}.json`);
      fs.renameSync(this.filePath, target);
    }
    this.loadError = null;
    this.data = defaultData(this.platform);
    this.write(this.data);
    return this.state();
  }

  backup(reason) {
    if (!fs.existsSync(this.filePath)) return;
    const target = path.join(this.dir, `data.backup-${stamp()}-${reason}.json`);
    try {
      fs.copyFileSync(this.filePath, target);
      this.pruneBackups();
    } catch {
      // A backup is best effort; the mutation itself must not fail because of it.
    }
  }

  pruneBackups() {
    try {
      const backups = fs.readdirSync(this.dir)
        .filter((name) => /^data\.backup-.*\.json$/.test(name))
        .map((name) => ({ name, at: fs.statSync(path.join(this.dir, name)).mtimeMs }))
        .sort((a, b) => b.at - a.at);
      for (const entry of backups.slice(5)) {
        fs.rmSync(path.join(this.dir, entry.name), { force: true });
      }
    } catch {
      // Best effort only.
    }
  }
}
