/** Palette used when a target does not pick a color. */
export const PALETTE = [
  '#10a37f',
  '#6366f1',
  '#f97316',
  '#0ea5e9',
  '#a855f7',
  '#eab308',
  '#ef4444',
  '#14b8a6',
];

/**
 * The first-run targets. They are generic on purpose: a published plugin must
 * not ship someone's private shortcuts or executable paths.
 */
export const DEFAULT_TARGETS = [
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    kind: 'web',
    url: 'https://chatgpt.com/',
    appPath: '',
    processName: '',
    color: '#10a37f',
  },
  {
    id: 'claude',
    name: 'Claude',
    kind: 'web',
    url: 'https://claude.ai/new',
    appPath: '',
    processName: '',
    color: '#d97757',
  },
  {
    id: 'gemini',
    name: 'Gemini',
    kind: 'web',
    url: 'https://gemini.google.com/app',
    appPath: '',
    processName: '',
    color: '#4285f4',
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    kind: 'web',
    url: 'https://chat.deepseek.com/',
    appPath: '',
    processName: '',
    color: '#4d6bfe',
  },
  {
    id: 'doubao',
    name: '豆包',
    kind: 'web',
    url: 'https://www.doubao.com/chat/',
    appPath: '',
    processName: '',
    color: '#f97316',
  },
];

/** A fresh copy of the default targets. */
export function defaultTargets() {
  return DEFAULT_TARGETS.map((target) => ({ ...target }));
}

/** The empty ledger written on first run. */
export function defaultData(platform = process.platform) {
  return {
    version: 1,
    targets: defaultTargets(),
    prompts: [],
    launches: [],
    settings: { browser: platform === 'win32' ? 'edge' : 'system' },
  };
}
