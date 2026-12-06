window.__ModuleLoader__.load({
  id: 'dsh-prompt-launchpad',
  factory(require) {
    'use strict';

    const React = require('react');
    const h = React.createElement;
    const { useCallback, useEffect, useMemo, useRef, useState } = React;

    const NS = 'prompt-launchpad';
    const PANEL_ID = 'prompt-launchpad';
    const API_BASE = '/prompt-launchpad/api';
    const DRAFT_KEY = 'dsh-prompt-launchpad:draft';
    const MAX_TEXT = 20000;
    const COLORS = ['#10a37f', '#6366f1', '#f97316', '#0ea5e9', '#a855f7', '#eab308', '#ef4444', '#14b8a6'];

    /* ------------------------------------------------------------------ */
    /* Dictionaries                                                        */
    /* ------------------------------------------------------------------ */

    const zh = {
      panel: '发射台',
      title: '提示词发射台',
      subtitle: '写一次首轮提示词，点一个入口；提示词会复制到剪贴板。',
      settings: '设置',
      settingsHint: '管理入口、打开方式和本地数据。',
      back: '返回',
      refresh: '刷新',
      stepCompose: '写下首轮提示词',
      stepComposeHint: '长文本可粘贴',
      stepTarget: '选择入口',
      stepTargetHint: '点击即复制并打开',
      flowStep1: '① 点击入口',
      flowStep2: '② 到入口里 Ctrl+V',
      flowStep3: '③ 回来看记录',
      placeholder: '写下这次任务的首轮提示词…',
      copyOnly: '仅复制',
      clear: '清空',
      hint: '点击入口 = 复制 + 唤醒。网页按设置里的打开方式打开（默认 Edge）；原生应用按进程名判断是否已运行，已运行则只复制、不抢焦点。到入口里 Ctrl+V 即可。',
      needText: '先写一段提示词',
      copyFailed: '复制失败，请手动复制',
      copied: '已复制',
      opened: '已打开',
      started: '已启动',
      alreadyRunning: '已在运行，切过去粘贴',
      launchFailed: '打开失败',
      pending: '已记录',
      launchHint: '复制并发往',
      opening: '正在打开…',
      weekLaunches: '本周',
      todayLaunches: '今天',
      times: '次',
      recent: '发射记录',
      searchPlaceholder: '搜索提示词、标签、入口…',
      all: '全部',
      today: '今天',
      yesterday: '昨天',
      filterTarget: '入口',
      anyTarget: '全部入口',
      clearFilters: '清除筛选',
      noResults: '没有匹配的记录',
      noResultsHint: '换个关键词，或清除筛选。',
      emptyTitle: '还没有发射记录',
      emptyHint: '写一段提示词，点上面的入口。第一次点击会复制并打开对应页面。',
      example1: '对比两个方案的成本，按三年算，给出建议。',
      example2: '把这份周报改写成给老板看的 5 条结论。',
      example3: '帮我拆解这个需求，列出优先级和风险。',
      targets: '入口',
      targetsHint: '网页入口直接打开；本机应用先查进程，没开才启动。',
      webTargets: '网页入口',
      appTargets: '本机应用',
      webTargetHint: '网址入口',
      appTargetHint: '本机 exe',
      addWebTarget: '添加网页',
      addAppTarget: '添加本机应用',
      appOnboardingTitle: '还没有本机应用入口',
      appOnboardingHint: 'ChatGPT 桌面版、豆包、zcode 都可以加。路径这样找：右键桌面快捷方式 → 属性 → 目标，复制 exe 路径；进程名填 exe 文件名（可选，填了才会判断是否已运行）。',
      addTarget: '添加入口',
      addTargetHint: '网页或本机应用',
      editTarget: '编辑入口',
      deleteTarget: '删除入口',
      confirmDeleteTarget: '确定删除这个入口？历史记录会保留。',
      restoreDefaults: '恢复默认入口',
      confirmRestore: '恢复默认的五个网页入口？当前入口列表会被替换。',
      name: '名称',
      kind: '类型',
      web: '网页',
      app: '应用',
      url: '网址',
      appPath: '程序路径',
      processName: '进程名（可选）',
      processNameHint: '填了就会先查进程；已在运行则不重复启动。',
      appPathHint: '绝对路径，例如 C:\\Program Files\\App\\App.exe。',
      color: '颜色',
      save: '保存',
      cancel: '取消',
      targetSaved: '入口已保存',
      targetDeleted: '入口已删除',
      settingsSaved: '设置已保存',
      errName: '请填写名称',
      errUrl: '请填写有效的 http(s) 网址',
      errPath: '请填写程序路径',
      errColor: '颜色格式不对',
      checkTarget: '检查路径与进程',
      checking: '检查中…',
      pathExists: '路径存在',
      pathMissing: '路径不存在',
      processRunning: '进程运行中',
      processNotRunning: '进程未运行',
      checkFailed: '检查失败',
      noTargets: '还没有入口',
      noTargetsHint: '先加一个网页或应用入口。',
      addFirstTarget: '去添加入口',
      openingMethod: '打开方式',
      browser: '浏览器',
      edge: 'Microsoft Edge',
      system: '系统默认浏览器',
      browserHint: '网页入口用哪个浏览器打开。你在 Edge 里登录了那些账号，就选 Edge。',
      data: '本地数据',
      dataHint: '所有提示词和记录只存在这台机器上，不上传网络。',
      dataPath: '数据位置',
      export: '导出 JSON',
      import: '导入 JSON',
      imported: '导入完成',
      importFailed: '导入失败',
      confirmImport: '导入会替换当前全部数据（会先自动备份）。继续？',
      clearData: '清空数据',
      confirmClear: '清空全部提示词、记录和标签？入口配置会恢复默认。',
      exported: '已导出',
      cleared: '已清空',
      about: '关于',
      version: '版本',
      localOnly: '本地优先 · 无账号 · 无云同步',
      license: 'MIT License',
      tags: '标签',
      editTags: '编辑标签',
      addTag: '添加标签',
      tagPlaceholder: '新标签',
      removeTag: '移除标签',
      expand: '点击展开',
      copy: '复制',
      load: '载入',
      delete: '删除',
      confirmDeletePrompt: '删除这条记录？对应的发射记录也会一起删除。',
      promptDeleted: '记录已删除',
      dataCorrupt: '数据文件损坏',
      dataCorruptHint: '原文件没有被覆盖。你可以先手动备份，或让插件备份后重建一个空账本。',
      confirmRecover: '把损坏的数据文件改名备份，然后重建空账本？',
      recover: '重建数据',
      recovered: '已重建数据文件',
      apiError: '连不上本地服务',
      loading: '正在读取本地记录…',
      retry: '重试',
      createdAt: '创建于',
      stateSent: '已发',
      stateStarted: '已启动',
      stateAlready: '已运行',
      stateFailed: '失败',
      statePending: '记录',
      'tag.cost': '成本',
      'tag.hiring': '招聘',
      'tag.report': '周报',
      'tag.code': '代码',
      'tag.risk': '风险',
      'tag.meeting': '会议',
      'tag.compare': '对比',
      'tag.algorithm': '算法',
      'tag.writing': '写作',
      'tag.learning': '学习',
      'tag.uncategorized': '未分类',
    };

    const en = {
      panel: 'Launchpad',
      title: 'Prompt launchpad',
      subtitle: 'Write the first prompt once, click a target, and it lands on your clipboard.',
      settings: 'Settings',
      settingsHint: 'Manage targets, the browser, and local data.',
      back: 'Back',
      refresh: 'Refresh',
      stepCompose: 'Write the first prompt',
      stepComposeHint: 'Long text and paste welcome',
      stepTarget: 'Choose a target',
      stepTargetHint: 'Click to copy and open',
      flowStep1: '1. Click a target',
      flowStep2: '2. Paste with Ctrl+V',
      flowStep3: '3. Find it in the history',
      placeholder: 'Write the first prompt for this task…',
      copyOnly: 'Copy only',
      clear: 'Clear',
      hint: 'Click a target to copy and wake it. Web targets use the browser selected in Settings (Edge by default); app targets are checked by process name first, and an already-running app is not focused. Paste with Ctrl+V in the target.',
      needText: 'Write a prompt first',
      copyFailed: 'Copy failed — copy manually',
      copied: 'Copied',
      opened: 'Opened',
      started: 'Started',
      alreadyRunning: 'Already running — switch to it and paste',
      launchFailed: 'Could not open',
      pending: 'Recorded',
      launchHint: 'Copy and launch',
      opening: 'Opening…',
      weekLaunches: 'This week',
      todayLaunches: 'Today',
      times: 'launches',
      recent: 'Launch history',
      searchPlaceholder: 'Search prompts, tags, targets…',
      all: 'All',
      today: 'Today',
      yesterday: 'Yesterday',
      filterTarget: 'Target',
      anyTarget: 'All targets',
      clearFilters: 'Clear filters',
      noResults: 'No matching records',
      noResultsHint: 'Try another keyword or clear the filters.',
      emptyTitle: 'No launches yet',
      emptyHint: 'Write a prompt and click a target above. The first click copies it and opens the destination.',
      example1: 'Compare the three-year cost of two plans and recommend one.',
      example2: 'Rewrite this weekly report as five conclusions for my manager.',
      example3: 'Break this requirement into priorities and risks.',
      targets: 'Targets',
      targetsHint: 'Web targets open directly; app targets check the process first and start only when absent.',
      webTargets: 'Web targets',
      appTargets: 'Native apps',
      webTargetHint: 'Web URL',
      appTargetHint: 'Local exe',
      addWebTarget: 'Add web target',
      addAppTarget: 'Add native app',
      appOnboardingTitle: 'No native app targets yet',
      appOnboardingHint: 'Add ChatGPT desktop, Doubao, zcode, and more. To find the path: right-click the shortcut → Properties → Target, then copy the exe path. The process name is optional; when set, the plugin checks it before starting.',
      addTarget: 'Add target',
      addTargetHint: 'Web or local app',
      editTarget: 'Edit target',
      deleteTarget: 'Delete target',
      confirmDeleteTarget: 'Delete this target? Its history is kept.',
      restoreDefaults: 'Restore defaults',
      confirmRestore: 'Restore the five default web targets? The current target list will be replaced.',
      name: 'Name',
      kind: 'Kind',
      web: 'Web',
      app: 'App',
      url: 'URL',
      appPath: 'App path',
      processName: 'Process name (optional)',
      processNameHint: 'When set, the plugin checks it first and does not start a second copy.',
      appPathHint: 'Absolute path, for example C:\\Program Files\\App\\App.exe.',
      color: 'Color',
      save: 'Save',
      cancel: 'Cancel',
      targetSaved: 'Target saved',
      targetDeleted: 'Target deleted',
      settingsSaved: 'Settings saved',
      errName: 'Enter a name',
      errUrl: 'Enter a valid http(s) URL',
      errPath: 'Enter the app path',
      errColor: 'Invalid color',
      checkTarget: 'Check path & process',
      checking: 'Checking…',
      pathExists: 'Path exists',
      pathMissing: 'Path not found',
      processRunning: 'Process is running',
      processNotRunning: 'Process is not running',
      checkFailed: 'Check failed',
      noTargets: 'No targets yet',
      noTargetsHint: 'Add a web or app target first.',
      addFirstTarget: 'Add a target',
      openingMethod: 'Opening method',
      browser: 'Browser',
      edge: 'Microsoft Edge',
      system: 'System default browser',
      browserHint: 'Which browser opens web targets. Pick Edge if that is where your chat accounts live.',
      data: 'Local data',
      dataHint: 'Prompts and launch records stay on this machine and are never uploaded.',
      dataPath: 'Data location',
      export: 'Export JSON',
      import: 'Import JSON',
      imported: 'Import complete',
      importFailed: 'Import failed',
      confirmImport: 'Importing replaces all current data (a backup is written first). Continue?',
      clearData: 'Clear data',
      confirmClear: 'Clear every prompt, launch, and tag? Targets return to the defaults.',
      exported: 'Exported',
      cleared: 'Cleared',
      about: 'About',
      version: 'Version',
      localOnly: 'Local-first · no account · no cloud sync',
      license: 'MIT License',
      tags: 'Tags',
      editTags: 'Edit tags',
      addTag: 'Add tag',
      tagPlaceholder: 'New tag',
      removeTag: 'Remove tag',
      expand: 'Click to expand',
      copy: 'Copy',
      load: 'Load',
      delete: 'Delete',
      confirmDeletePrompt: 'Delete this record? Its launch entries are removed too.',
      promptDeleted: 'Record deleted',
      dataCorrupt: 'The data file is corrupted',
      dataCorruptHint: 'The original file was not overwritten. Back it up manually, or let the plugin rename it and start a fresh ledger.',
      confirmRecover: 'Rename the corrupted data file as a backup and start a fresh ledger?',
      recover: 'Reset data',
      recovered: 'Data file rebuilt',
      apiError: 'Cannot reach the local service',
      loading: 'Reading the local ledger…',
      retry: 'Retry',
      createdAt: 'Created',
      stateSent: 'Sent',
      stateStarted: 'Started',
      stateAlready: 'Running',
      stateFailed: 'Failed',
      statePending: 'Recorded',
      'tag.cost': 'Cost',
      'tag.hiring': 'Hiring',
      'tag.report': 'Report',
      'tag.code': 'Code',
      'tag.risk': 'Risk',
      'tag.meeting': 'Meeting',
      'tag.compare': 'Compare',
      'tag.algorithm': 'Algorithm',
      'tag.writing': 'Writing',
      'tag.learning': 'Learning',
      'tag.uncategorized': 'Uncategorized',
    };

    /* ------------------------------------------------------------------ */
    /* Helpers                                                             */
    /* ------------------------------------------------------------------ */

    const TAG_RULES = [
      [/成本|报价|预算|费用|授权/, 'cost'],
      [/招聘|JD|面试|候选人/, 'hiring'],
      [/周报|日报|汇报|总结/, 'report'],
      [/代码|仓库|实现|重构|bug|接口|代码库/i, 'code'],
      [/合同|条款|风险/, 'risk'],
      [/会议|待办|纪要|行动项/, 'meeting'],
      [/对比|选型|方案|取舍/, 'compare'],
      [/算法|数据|模型|训练|推理/, 'algorithm'],
      [/写作|文案|改写|润色/, 'writing'],
      [/学习|解释|原理|入门/, 'learning'],
    ];

    const ICONS = {
      settings: [
        ['path', { d: 'M4 6h16M4 12h16M4 18h16' }],
        ['circle', { cx: 9, cy: 6, r: 2 }],
        ['circle', { cx: 15, cy: 12, r: 2 }],
        ['circle', { cx: 8, cy: 18, r: 2 }],
      ],
      refresh: [
        ['path', { d: 'M20 11a8 8 0 1 0-2.3 5.7' }],
        ['path', { d: 'M20 4v7h-7' }],
      ],
      back: [['path', { d: 'M15 18l-6-6 6-6' }]],
      arrow: [
        ['path', { d: 'M4 12h15' }],
        ['path', { d: 'M13 6l6 6-6 6' }],
      ],
      copy: [
        ['rect', { x: 9, y: 9, width: 11, height: 11, rx: 2 }],
        ['path', { d: 'M5 15V6a2 2 0 0 1 2-2h9' }],
      ],
      load: [
        ['path', { d: 'M12 3v12' }],
        ['path', { d: 'M7 10l5 5 5-5' }],
        ['path', { d: 'M4 20h16' }],
      ],
      trash: [
        ['path', { d: 'M4 7h16' }],
        ['path', { d: 'M9 7V5h6v2' }],
        ['path', { d: 'M7 7l1 13h8l1-13' }],
      ],
      edit: [
        ['path', { d: 'M4 20h4L19 9l-4-4L4 16v4z' }],
        ['path', { d: 'M13 5l4 4' }],
      ],
      plus: [
        ['path', { d: 'M12 5v14M5 12h14' }],
      ],
      search: [
        ['circle', { cx: 11, cy: 11, r: 7 }],
        ['path', { d: 'M20 20l-4-4' }],
      ],
      x: [['path', { d: 'M6 6l12 12M18 6 6 18' }]],
    };

    function cx(...parts) {
      return parts.filter(Boolean).join(' ');
    }

    function Icon({ name, size = 15 }) {
      const shapes = ICONS[name] ?? [];
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.8,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
      }, shapes.map(([tag, attrs], index) => h(tag, Object.assign({ key: index }, attrs))));
    }

    function PanelIcon({ size }) {
      return h('svg', {
        width: size || 18,
        height: size || 18,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.8,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
      },
        h('path', { key: 'plane', d: 'M4 12l16-8-6 16-2.5-6.5L4 12z' }),
        h('path', { key: 'pad', d: 'M4 20h16' }));
    }

    function hexA(hex, alpha) {
      const value = parseInt(String(hex).replace('#', ''), 16);
      if (Number.isNaN(value)) return `rgba(127,127,127,${alpha})`;
      return `rgba(${(value >> 16) & 255},${(value >> 8) & 255},${value & 255},${alpha})`;
    }

    function apiPath(pathname) {
      const relative = String(pathname).replace(/^\/+/, '');
      if (typeof document === 'undefined') return `/${relative}`;
      return new URL(relative, document.baseURI).pathname;
    }

    async function request(suffix, options = {}) {
      const init = { cache: 'no-store', ...options };
      if (init.body !== undefined && typeof init.body !== 'string') {
        init.headers = { 'content-type': 'application/json', ...(init.headers || {}) };
        init.body = JSON.stringify(init.body);
      }
      const response = await fetch(apiPath(API_BASE + suffix), init);
      let payload = null;
      try {
        payload = await response.json();
      } catch {
        payload = null;
      }
      if (!response.ok) {
        const error = new Error(payload?.error?.message || `HTTP ${response.status}`);
        error.code = payload?.error?.code;
        error.dataDir = payload?.dataDir;
        throw error;
      }
      return payload;
    }

    async function copyText(value, fallbackElement = null) {
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          await navigator.clipboard.writeText(value);
          return true;
        }
      } catch {
        // Fall through to the in-page fallback; a denied clipboard is not fatal.
      }
      try {
        const area = fallbackElement ?? document.createElement('textarea');
        const temporary = fallbackElement === null;
        const previousFocus = document.activeElement;
        const previousValue = area.value;
        if (temporary) {
          area.setAttribute('readonly', '');
          area.style.position = 'fixed';
          area.style.top = '-1000px';
          area.style.opacity = '0';
          document.body.appendChild(area);
        }
        area.value = value;
        area.focus();
        area.select();
        area.setSelectionRange(0, value.length);
        const ok = document.execCommand('copy');
        if (temporary) {
          area.remove();
        } else {
          area.value = previousValue;
          if (previousFocus && typeof previousFocus.focus === 'function') previousFocus.focus();
        }
        return ok;
      } catch {
        return false;
      }
    }

    function readDraft() {
      try {
        return localStorage.getItem(DRAFT_KEY) || '';
      } catch {
        return '';
      }
    }

    function writeDraft(value) {
      try {
        if (value) localStorage.setItem(DRAFT_KEY, value);
        else localStorage.removeItem(DRAFT_KEY);
      } catch {
        // A browser with storage disabled still gets the in-memory draft.
      }
    }

    function startOfDay(date = new Date()) {
      const value = new Date(date);
      value.setHours(0, 0, 0, 0);
      return value;
    }

    function startOfWeek(date = new Date()) {
      const value = startOfDay(date);
      const offset = (value.getDay() + 6) % 7;
      value.setDate(value.getDate() - offset);
      return value;
    }

    function dayKey(iso) {
      const date = new Date(iso);
      return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
    }

    function formatTime(iso) {
      return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    function formatDay(iso, t) {
      const date = new Date(iso);
      const diff = Math.round((startOfDay().getTime() - startOfDay(date).getTime()) / 86400000);
      if (diff === 0) return t('today');
      if (diff === 1) return t('yesterday');
      return date.toLocaleDateString([], { month: 'short', day: 'numeric', weekday: 'short' });
    }

    function autoTags(text) {
      const tags = [];
      for (const [pattern, tag] of TAG_RULES) {
        if (pattern.test(text) && !tags.includes(tag)) tags.push(tag);
        if (tags.length >= 3) break;
      }
      return tags.length > 0 ? tags : ['uncategorized'];
    }

    function tagLabel(tag, t) {
      const key = `tag.${tag}`;
      const label = t(key);
      return label === key ? tag : label;
    }

    function statusLabel(t, status) {
      if (status === 'opened') return t('opened');
      if (status === 'started') return t('started');
      if (status === 'already-running') return t('alreadyRunning');
      if (status === 'failed') return t('launchFailed');
      return t('pending');
    }

    function launchStateLabel(t, status) {
      if (status === 'opened') return t('stateSent');
      if (status === 'started') return t('stateStarted');
      if (status === 'already-running') return t('stateAlready');
      if (status === 'failed') return t('stateFailed');
      return t('statePending');
    }

    function blankTarget(kind = 'web') {
      return {
        id: `t_${Math.random().toString(36).slice(2, 12)}`,
        name: '',
        kind: kind === 'app' ? 'app' : 'web',
        url: '',
        appPath: '',
        processName: '',
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
      };
    }

    /* ------------------------------------------------------------------ */
    /* Components                                                          */
    /* ------------------------------------------------------------------ */

    function Header({ t, view, onSettings, onBack, onRefresh }) {
      const settings = view === 'settings';
      return h('header', { className: 'lp-head' },
        h('div', { className: 'lp-head-text' },
          h('h1', { className: 'lp-title' }, settings ? t('settings') : t('title')),
          h('p', { className: 'lp-sub' }, settings ? t('settingsHint') : t('subtitle'))),
        h('div', { className: 'lp-head-actions' },
          settings
            ? h('button', { className: 'lp-btn', onClick: onBack, type: 'button' },
              h(Icon, { name: 'back' }), t('back'))
            : h('button', {
              className: 'lp-icon-btn',
              onClick: onSettings,
              title: t('settings'),
              'aria-label': t('settings'),
              type: 'button',
            }, h(Icon, { name: 'settings' })),
          h('button', {
            className: 'lp-icon-btn',
            onClick: onRefresh,
            title: t('refresh'),
            'aria-label': t('refresh'),
            type: 'button',
          }, h(Icon, { name: 'refresh' }))));
    }

    function EmptyState({ t, onExample }) {
      return h('div', { className: 'lp-empty' },
        h('h3', null, t('emptyTitle')),
        h('p', null, t('emptyHint')),
        h('div', { className: 'lp-examples' },
          [t('example1'), t('example2'), t('example3')].map((example, index) => h('button', {
            key: index,
            className: 'lp-example',
            type: 'button',
            onClick: () => onExample(example),
          }, example))));
    }

    function PromptCard({ t, prompt, launches, tagFilter, onTagFilter, onCopy, onLoad, onDelete, onAddTag, onRemoveTag }) {
      const [open, setOpen] = useState(false);
      const [tagEdit, setTagEdit] = useState(false);
      const [tagDraft, setTagDraft] = useState('');

      function submitTag() {
        const value = tagDraft.trim();
        if (value === '') return;
        onAddTag(prompt.id, value);
        setTagDraft('');
      }

      const latestAt = launches.length > 0 ? launches[0].at : prompt.createdAt;
      return h('article', { className: 'lp-card' },
        h('div', { className: 'lp-card-top' },
          h('time', {
            className: 'lp-card-time',
            title: `${t('createdAt')} ${formatTime(prompt.createdAt)}`,
          }, formatTime(latestAt)),
          h('div', { className: 'lp-launches' },
            launches.map((launch) => h('span', {
              key: launch.id,
              className: cx(
                'lp-launch',
                launch.status === 'failed' && 'is-error',
                launch.status === 'already-running' && 'is-muted',
              ),
              title: `${formatTime(launch.at)} · ${statusLabel(t, launch.status)}`,
            },
              h('span', { className: 'lp-dot', style: { background: launch.targetColor } }),
              launch.targetName,
              h('span', { className: 'lp-launch-state' }, launchStateLabel(t, launch.status))))),
          h('div', { className: 'lp-card-actions' },
            h('button', {
              className: 'lp-icon-btn',
              type: 'button',
              title: t('copy'),
              'aria-label': t('copy'),
              onClick: () => onCopy(prompt.text),
            }, h(Icon, { name: 'copy' })),
            h('button', {
              className: 'lp-icon-btn',
              type: 'button',
              title: t('load'),
              'aria-label': t('load'),
              onClick: () => onLoad(prompt.text),
            }, h(Icon, { name: 'load' })),
            h('button', {
              className: 'lp-icon-btn',
              type: 'button',
              title: t('delete'),
              'aria-label': t('delete'),
              onClick: () => onDelete(prompt.id),
            }, h(Icon, { name: 'trash' })))),
        h('p', {
          className: cx('lp-card-text', open && 'open'),
          role: 'button',
          tabIndex: 0,
          'aria-expanded': open,
          onClick: () => setOpen((value) => !value),
          onKeyDown: (event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              setOpen((value) => !value);
            }
          },
          title: t('expand'),
        }, prompt.text),
        h('div', { className: 'lp-card-foot' },
          h('div', { className: 'lp-tags' },
            prompt.tags.map((tag) => h('span', {
              key: tag,
              className: cx('lp-tag', tagFilter === tag && 'on'),
            },
              h('button', {
                className: 'lp-tag-btn',
                type: 'button',
                'aria-pressed': tagFilter === tag,
                onClick: () => onTagFilter(tagFilter === tag ? '' : tag),
              }, `#${tagLabel(tag, t)}`),
              tagEdit ? h('button', {
                className: 'lp-tag-x',
                type: 'button',
                'aria-label': t('removeTag'),
                onClick: () => onRemoveTag(prompt.id, tag),
              }, '×') : null)),
            tagEdit
              ? h('span', { className: 'lp-tag-edit' },
                h('input', {
                  className: 'lp-tag-input',
                  value: tagDraft,
                  maxLength: 24,
                  placeholder: t('tagPlaceholder'),
                  onChange: (event) => setTagDraft(event.target.value),
                  onKeyDown: (event) => {
                    if (event.key === 'Enter') {
                      event.preventDefault();
                      submitTag();
                    }
                    if (event.key === 'Escape') {
                      setTagEdit(false);
                      setTagDraft('');
                    }
                  },
                }),
                h('button', { className: 'lp-tag-add', type: 'button', onClick: submitTag }, '+'))
              : h('button', {
                className: 'lp-icon-btn',
                type: 'button',
                title: t('editTags'),
                'aria-label': t('editTags'),
                onClick: () => setTagEdit((value) => !value),
              }, h(Icon, { name: 'edit', size: 13 })))));
    }

    function LaunchView(props) {
      const {
        t, data, text, setText, inputRef, onLaunch, onCopyOnly, onCopyPrompt, busy,
        query, setQuery, range, setRange, targetFilter, setTargetFilter,
        tagFilter, setTagFilter, onLoad, onDelete, onAddTag, onRemoveTag,
        onAddTarget, onDeletePrompt,
      } = props;

      const launches = data.launches || [];
      const prompts = data.prompts || [];
      const targets = data.targets || [];
      const webTargets = targets.filter((target) => target.kind === 'web');
      const appTargets = targets.filter((target) => target.kind === 'app');

      const launchMap = useMemo(() => {
        const map = new Map();
        for (const launch of launches) {
          const list = map.get(launch.promptId);
          if (list === undefined) map.set(launch.promptId, [launch]);
          else list.push(launch);
        }
        for (const list of map.values()) list.sort((a, b) => b.at.localeCompare(a.at));
        return map;
      }, [launches]);

      const targetOptions = useMemo(() => {
        const map = new Map();
        for (const target of targets) map.set(target.id, { id: target.id, name: target.name, color: target.color });
        for (const launch of launches) {
          if (!map.has(launch.targetId)) {
            map.set(launch.targetId, { id: launch.targetId, name: launch.targetName, color: launch.targetColor });
          }
        }
        return [...map.values()];
      }, [targets, launches]);

      const filtered = useMemo(() => {
        const start = range === 'today' ? startOfDay().getTime() : range === 'week' ? startOfWeek().getTime() : 0;
        const needle = query.trim().toLowerCase();
        return prompts.filter((prompt) => {
          if (Date.parse(prompt.createdAt) < start) return false;
          const promptLaunches = launchMap.get(prompt.id) || [];
          if (targetFilter !== '' && !promptLaunches.some((launch) => launch.targetId === targetFilter)) return false;
          if (tagFilter !== '' && !prompt.tags.includes(tagFilter)) return false;
          if (needle !== '') {
            const haystack = [
              prompt.text,
              prompt.tags.join(' '),
              promptLaunches.map((launch) => launch.targetName).join(' '),
            ].join(' ').toLowerCase();
            if (!haystack.includes(needle)) return false;
          }
          return true;
        }).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      }, [prompts, launchMap, range, targetFilter, tagFilter, query]);

      const groups = useMemo(() => {
        const result = [];
        for (const prompt of filtered) {
          const key = dayKey(prompt.createdAt);
          const last = result[result.length - 1];
          if (last !== undefined && last.key === key) last.items.push(prompt);
          else result.push({ key, label: formatDay(prompt.createdAt, t), items: [prompt] });
        }
        return result;
      }, [filtered, t]);

      const weekCount = launches.filter((launch) => Date.parse(launch.at) >= startOfWeek().getTime()).length;
      const todayCount = launches.filter((launch) => Date.parse(launch.at) >= startOfDay().getTime()).length;
      const activeFilters = query !== '' || range !== 'all' || targetFilter !== '' || tagFilter !== '';
      const canLaunch = text.trim() !== '' && busy === null;

      function clearFilters() {
        setQuery('');
        setRange('all');
        setTargetFilter('');
        setTagFilter('');
      }

      function targetCard(target) {
        return h('button', {
          key: target.id,
          className: 'lp-target',
          type: 'button',
          disabled: !canLaunch,
          title: `${t('launchHint')} ${target.name}`,
          onClick: () => onLaunch(target),
          style: {
            borderColor: hexA(target.color, 0.32),
            background: `linear-gradient(180deg, ${hexA(target.color, 0.10)}, ${hexA(target.color, 0.04)})`,
          },
        },
          h('span', { className: 'lp-target-text' },
            h('span', { className: 'lp-target-name' },
              h('span', { className: 'lp-dot', style: { background: target.color } }),
              target.name),
            h('span', { className: 'lp-target-meta' },
              busy === target.id
                ? t('opening')
                : target.kind === 'web'
                  ? t('web')
                  : `${t('app')}${target.processName ? ' · ' + target.processName : ''}`)),
          h('span', { className: 'lp-target-go' }, h(Icon, { name: 'arrow', size: 14 })));
      }

      function addTargetCard(kind) {
        const app = kind === 'app';
        return h('button', {
          key: `add-${kind}`,
          className: 'lp-target lp-target-add',
          type: 'button',
          onClick: () => onAddTarget(kind),
        },
          h(Icon, { name: 'plus', size: 16 }),
          h('span', { className: 'lp-target-text' },
            h('span', { className: 'lp-target-name' }, app ? t('addAppTarget') : t('addWebTarget')),
            h('span', { className: 'lp-target-meta' }, app ? t('appTargetHint') : t('webTargetHint'))));
      }

      return h('div', { className: 'lp-launch-view' },
        h('section', { className: 'lp-composer' },
          h('div', { className: 'lp-composer-head' },
            h('span', { className: 'lp-step-no' }, '1'),
            h('span', { className: 'lp-step-title' }, t('stepCompose')),
            h('span', { className: 'lp-step-meta' }, t('stepComposeHint'))),
          h('textarea', {
            ref: inputRef,
            className: 'lp-input',
            value: text,
            maxLength: MAX_TEXT,
            spellCheck: false,
            placeholder: t('placeholder'),
            'aria-label': t('placeholder'),
            onChange: (event) => setText(event.target.value),
          }),
          h('div', { className: 'lp-composer-bar' },
            h('span', { className: 'lp-count' }, `${text.length} / ${MAX_TEXT}`),
            h('div', { className: 'lp-actions' },
              h('button', {
                className: 'lp-btn',
                type: 'button',
                onClick: onCopyOnly,
                disabled: text.trim() === '',
              }, h(Icon, { name: 'copy' }), t('copyOnly')),
              h('button', {
                className: 'lp-btn',
                type: 'button',
                onClick: () => setText(''),
                disabled: text === '',
              }, t('clear'))))),

        h('div', { className: 'lp-step-head' },
          h('span', { className: 'lp-step-no' }, '2'),
          h('span', { className: 'lp-step-title' }, t('stepTarget')),
          h('span', { className: 'lp-step-meta' }, t('stepTargetHint'))),

        h('div', { className: 'lp-target-group' },
          h('div', { className: 'lp-target-group-head' },
            h('span', null, t('webTargets')),
            h('span', { className: 'lp-target-group-count' }, webTargets.length)),
          h('div', { className: 'lp-targets' },
            webTargets.map(targetCard),
            addTargetCard('web'))),

        h('div', { className: 'lp-target-group' },
          h('div', { className: 'lp-target-group-head' },
            h('span', null, t('appTargets')),
            h('span', { className: 'lp-target-group-count' }, appTargets.length)),
          appTargets.length === 0
            ? h('div', { className: 'lp-app-onboarding' },
              h('div', { className: 'lp-app-onboarding-text' },
                h('strong', null, t('appOnboardingTitle')),
                h('p', null, t('appOnboardingHint'))),
              h('button', {
                className: 'lp-btn lp-btn-primary',
                type: 'button',
                onClick: () => onAddTarget('app'),
              }, h(Icon, { name: 'plus' }), t('addAppTarget')))
            : h('div', { className: 'lp-targets' },
              appTargets.map(targetCard),
              addTargetCard('app'))),

        h('p', { className: 'lp-flow' },
          h('span', null, t('flowStep1')),
          h('span', { className: 'lp-flow-arrow' }, '→'),
          h('span', null, t('flowStep2')),
          h('span', { className: 'lp-flow-arrow' }, '→'),
          h('span', null, t('flowStep3'))),

        h('section', { className: 'lp-recent' },
          h('div', { className: 'lp-section-head' },
            h('h2', { className: 'lp-section-title' }, t('recent')),
            h('span', { className: 'lp-section-meta' },
              `${t('weekLaunches')} ${weekCount} ${t('times')} · ${t('todayLaunches')} ${todayCount} ${t('times')}`)),
          h('div', { className: 'lp-toolbar' },
            h('label', { className: 'lp-search' },
              h(Icon, { name: 'search', size: 14 }),
              h('input', {
                value: query,
                placeholder: t('searchPlaceholder'),
                'aria-label': t('searchPlaceholder'),
                onChange: (event) => setQuery(event.target.value),
              })),
            h('div', { className: 'lp-seg', role: 'group', 'aria-label': t('recent') },
              [['all', t('all')], ['today', t('today')], ['week', t('weekLaunches')]].map(([value, label]) => h('button', {
                key: value,
                type: 'button',
                'aria-pressed': range === value,
                className: range === value ? 'on' : '',
                onClick: () => setRange(value),
              }, label))),
            h('select', {
              className: 'lp-select',
              value: targetFilter,
              'aria-label': t('filterTarget'),
              onChange: (event) => setTargetFilter(event.target.value),
            },
              h('option', { value: '' }, t('anyTarget')),
              targetOptions.map((option) => h('option', { key: option.id, value: option.id }, option.name))),
            activeFilters
              ? h('button', { className: 'lp-btn', type: 'button', onClick: clearFilters }, t('clearFilters'))
              : null),

          prompts.length === 0
            ? h(EmptyState, { t, onExample: (value) => { setText(value); inputRef.current?.focus(); } })
            : filtered.length === 0
              ? h('div', { className: 'lp-empty' },
                h('h3', null, t('noResults')),
                h('p', null, t('noResultsHint')),
                h('button', { className: 'lp-btn', type: 'button', onClick: clearFilters }, t('clearFilters')))
              : groups.map((group) => h('div', { key: group.key, className: 'lp-group' },
                h('div', { className: 'lp-group-head' },
                  h('span', null, group.label),
                  h('span', { className: 'lp-group-count' }, group.items.length)),
                group.items.map((prompt) => h(PromptCard, {
                  key: prompt.id,
                  t,
                  prompt,
                  launches: launchMap.get(prompt.id) || [],
                  tagFilter,
                  onTagFilter: setTagFilter,
                  onCopy: onCopyPrompt,
                  onLoad,
                  onDelete: onDeletePrompt,
                  onAddTag,
                  onRemoveTag,
                }))))));
    }

    function TargetRow({ t, target, onEdit, onDelete }) {
      return h('div', { className: 'lp-target-row' },
        h('span', { className: 'lp-dot', style: { background: target.color } }),
        h('div', { className: 'lp-target-row-main' },
          h('div', { className: 'lp-target-row-name' },
            target.name,
            h('span', { className: 'lp-badge' }, target.kind === 'web' ? t('web') : t('app'))),
          h('div', { className: 'lp-target-row-detail' },
            target.kind === 'web'
              ? target.url
              : `${target.appPath}${target.processName ? ' · ' + target.processName : ''}`)),
        h('button', {
          className: 'lp-icon-btn',
          type: 'button',
          title: t('editTarget'),
          'aria-label': t('editTarget'),
          onClick: onEdit,
        }, h(Icon, { name: 'edit' })),
        h('button', {
          className: 'lp-icon-btn',
          type: 'button',
          title: t('deleteTarget'),
          'aria-label': t('deleteTarget'),
          onClick: onDelete,
        }, h(Icon, { name: 'trash' })));
    }

    function TargetForm({ t, initial, isNew, onSave, onCancel }) {
      const [draft, setDraft] = useState(initial);
      const [error, setError] = useState('');
      const [check, setCheck] = useState(null);

      useEffect(() => {
        setDraft(initial);
        setError('');
        setCheck(null);
      }, [initial]);

      function update(patch) {
        setDraft((previous) => ({ ...previous, ...patch }));
        setError('');
        setCheck(null);
      }

      async function runCheck() {
        setCheck({ status: 'checking' });
        try {
          const result = await request('/check', {
            method: 'POST',
            body: {
              appPath: draft.appPath.trim(),
              processName: draft.processName.trim(),
            },
          });
          setCheck({ status: 'done', ...result });
        } catch (failure) {
          setCheck({ status: 'error', message: failure.message });
        }
      }

      function submit(event) {
        event.preventDefault();
        if (draft.name.trim() === '') {
          setError(t('errName'));
          return;
        }
        if (draft.kind === 'web') {
          let value = draft.url.trim();
          if (value === '') {
            setError(t('errUrl'));
            return;
          }
          if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(value)) value = `https://${value}`;
          try {
            const url = new URL(value);
            if (url.protocol !== 'http:' && url.protocol !== 'https:') throw new Error('scheme');
          } catch {
            setError(t('errUrl'));
            return;
          }
        } else if (draft.appPath.trim() === '') {
          setError(t('errPath'));
          return;
        }
        if (!/^#[0-9a-f]{6}$/i.test(draft.color)) {
          setError(t('errColor'));
          return;
        }
        onSave({
          id: draft.id,
          name: draft.name.trim(),
          kind: draft.kind,
          url: draft.kind === 'web' ? draft.url.trim() : '',
          appPath: draft.kind === 'app' ? draft.appPath.trim() : '',
          processName: draft.kind === 'app' ? draft.processName.trim() : '',
          color: draft.color,
        });
      }

      return h('form', { className: 'lp-form', onSubmit: submit },
        h('div', { className: 'lp-field' },
          h('label', { htmlFor: 'lp-target-name' }, t('name')),
          h('input', {
            id: 'lp-target-name',
            value: draft.name,
            maxLength: 40,
            autoFocus: true,
            onChange: (event) => update({ name: event.target.value }),
          })),
        h('div', { className: 'lp-field' },
          h('label', { htmlFor: 'lp-target-kind' }, t('kind')),
          h('select', {
            id: 'lp-target-kind',
            value: draft.kind,
            onChange: (event) => update({ kind: event.target.value }),
          },
            h('option', { value: 'web' }, t('web')),
            h('option', { value: 'app' }, t('app')))),
        draft.kind === 'web'
          ? h('div', { className: 'lp-field full' },
            h('label', { htmlFor: 'lp-target-url' }, t('url')),
            h('input', {
              id: 'lp-target-url',
              value: draft.url,
              placeholder: 'https://chatgpt.com/',
              onChange: (event) => update({ url: event.target.value }),
            }))
          : h('div', { className: 'lp-field full' },
            h('label', { htmlFor: 'lp-target-path' }, t('appPath')),
            h('input', {
              id: 'lp-target-path',
              value: draft.appPath,
              placeholder: 'C:\\Program Files\\App\\App.exe',
              onChange: (event) => update({ appPath: event.target.value }),
            }),
            h('span', { className: 'lp-field-hint' }, t('appPathHint'))),
        draft.kind === 'app'
          ? h('div', { className: 'lp-field' },
            h('label', { htmlFor: 'lp-target-process' }, t('processName')),
            h('input', {
              id: 'lp-target-process',
              value: draft.processName,
              placeholder: 'App.exe',
              onChange: (event) => update({ processName: event.target.value }),
            }),
            h('span', { className: 'lp-field-hint' }, t('processNameHint')))
          : h('div', { className: 'lp-field' },
            h('label', { htmlFor: 'lp-target-color' }, t('color')),
            h('input', {
              id: 'lp-target-color',
              type: 'color',
              className: 'lp-color',
              value: draft.color,
              onChange: (event) => update({ color: event.target.value }),
            })),
        draft.kind === 'app'
          ? h('div', { className: 'lp-field' },
            h('label', { htmlFor: 'lp-target-color-app' }, t('color')),
            h('input', {
              id: 'lp-target-color-app',
              type: 'color',
              className: 'lp-color',
              value: draft.color,
              onChange: (event) => update({ color: event.target.value }),
            }))
          : null,
        draft.kind === 'app'
          ? h('div', { className: 'lp-form-check' },
            h('button', {
              className: 'lp-btn',
              type: 'button',
              onClick: runCheck,
              disabled: check?.status === 'checking',
            }, check?.status === 'checking' ? t('checking') : t('checkTarget')),
            check?.status === 'done'
              ? h('span', { className: 'lp-check' },
                check.exists === null
                  ? null
                  : h('span', { className: check.exists ? 'lp-check-ok' : 'lp-check-bad' },
                    check.exists ? t('pathExists') : t('pathMissing')),
                check.exists !== null && check.running !== null ? ' · ' : null,
                check.running === null
                  ? null
                  : h('span', { className: check.running ? 'lp-check-ok' : 'lp-check-bad' },
                    check.running ? t('processRunning') : t('processNotRunning')))
              : check?.status === 'error'
                ? h('span', { className: 'lp-check lp-check-bad' }, `${t('checkFailed')}: ${check.message}`)
                : null)
          : null,
        error !== '' ? h('div', { className: 'lp-form-error' }, error) : null,
        h('div', { className: 'lp-form-actions' },
          h('button', { className: 'lp-btn', type: 'button', onClick: onCancel }, t('cancel')),
          h('button', { className: 'lp-btn lp-btn-primary', type: 'submit' }, isNew ? t('addTarget') : t('save'))));
    }

    function SettingsView(props) {
      const {
        t, data, meta, editing, setEditing, onSaveTargets, onSaveSettings,
        onExport, onImportFile, onClear, onRestoreDefaults, onSetSettingsError,
        settingsError, fileRef,
      } = props;

      async function commit(draft, isNew) {
        const next = isNew
          ? [...data.targets, draft]
          : data.targets.map((target) => (target.id === draft.id ? draft : target));
        const ok = await onSaveTargets(next, t('targetSaved'));
        if (ok) setEditing(null);
      }

      async function remove(target) {
        if (!window.confirm(t('confirmDeleteTarget'))) return;
        const ok = await onSaveTargets(
          data.targets.filter((item) => item.id !== target.id),
          t('targetDeleted'),
        );
        if (ok) onSetSettingsError('');
      }

      return h('div', { className: 'lp-settings' },
        h('section', { className: 'lp-section' },
          h('h2', null, t('targets')),
          h('p', { className: 'lp-section-desc' }, t('targetsHint')),
          data.targets.map((target) => h(TargetRow, {
            key: target.id,
            t,
            target,
            onEdit: () => { onSetSettingsError(''); setEditing({ mode: 'edit', target }); },
            onDelete: () => remove(target),
          })),
          data.targets.length === 0
            ? h('p', { className: 'lp-section-desc' }, t('noTargets'))
            : null,
          editing !== null
            ? h(TargetForm, {
              t,
              initial: editing.target,
              isNew: editing.mode !== 'edit',
              onCancel: () => setEditing(null),
              onSave: (draft) => commit(draft, editing.mode !== 'edit'),
            })
            : h('div', { className: 'lp-section-actions' },
              h('button', {
                className: 'lp-btn',
                type: 'button',
                onClick: () => { onSetSettingsError(''); setEditing({ mode: 'new', target: blankTarget('web') }); },
              }, h(Icon, { name: 'plus' }), t('addWebTarget')),
              h('button', {
                className: 'lp-btn',
                type: 'button',
                onClick: () => { onSetSettingsError(''); setEditing({ mode: 'new', target: blankTarget('app') }); },
              }, h(Icon, { name: 'plus' }), t('addAppTarget')),
              h('button', {
                className: 'lp-btn',
                type: 'button',
                onClick: async () => {
                  if (!window.confirm(t('confirmRestore'))) return;
                  await onRestoreDefaults();
                },
              }, t('restoreDefaults'))),
          settingsError !== '' ? h('div', { className: 'lp-form-error' }, settingsError) : null),

        h('section', { className: 'lp-section' },
          h('h2', null, t('openingMethod')),
          h('p', { className: 'lp-section-desc' }, t('browserHint')),
          h('div', { className: 'lp-field' },
            h('label', { htmlFor: 'lp-browser' }, t('browser')),
            h('select', {
              id: 'lp-browser',
              value: data.settings.browser,
              onChange: (event) => onSaveSettings({ browser: event.target.value }),
            },
              h('option', { value: 'edge' }, t('edge')),
              h('option', { value: 'system' }, t('system'))))),

        h('section', { className: 'lp-section' },
          h('h2', null, t('data')),
          h('p', { className: 'lp-section-desc' }, t('dataHint')),
          h('div', { className: 'lp-data-path' }, meta?.dataDir || ''),
          h('div', { className: 'lp-data-actions' },
            h('button', { className: 'lp-btn', type: 'button', onClick: onExport }, t('export')),
            h('button', { className: 'lp-btn', type: 'button', onClick: () => fileRef.current?.click() }, t('import')),
            h('button', {
              className: 'lp-btn lp-btn-danger',
              type: 'button',
              onClick: async () => {
                if (!window.confirm(t('confirmClear'))) return;
                await onClear();
              },
            }, t('clearData'))),
          h('input', {
            ref: fileRef,
            type: 'file',
            accept: 'application/json,.json',
            style: { display: 'none' },
            onChange: onImportFile,
          })),

        h('section', { className: 'lp-section' },
          h('h2', null, t('about')),
          h('div', { className: 'lp-about' },
            h('span', null, `${t('version')} ${meta?.version || '0.1.0'}`),
            h('span', null, t('localOnly')),
            h('span', null, t('license')))));
    }

    function ErrorPanel({ t, error, onRetry, onRecover }) {
      const corrupt = error?.code === 'data_corrupt';
      return h('div', { className: 'lp-error-card' },
        h('h2', null, corrupt ? t('dataCorrupt') : t('apiError')),
        h('p', null, corrupt ? t('dataCorruptHint') : (error?.message || t('apiError'))),
        corrupt && error?.dataDir ? h('div', { className: 'lp-data-path' }, error.dataDir) : null,
        h('div', { className: 'lp-data-actions' },
          h('button', { className: 'lp-btn', type: 'button', onClick: onRetry }, t('retry')),
          corrupt
            ? h('button', { className: 'lp-btn lp-btn-danger', type: 'button', onClick: onRecover }, t('recover'))
            : null));
    }

    function Toast({ toast }) {
      const color = toast.kind === 'error'
        ? 'var(--dsw-alias-state-error-primary)'
        : toast.kind === 'warn'
          ? 'var(--dsw-alias-state-warn-primary)'
          : 'var(--dsw-alias-state-success-primary)';
      return h('div', {
        className: cx('lp-toast', `lp-toast-${toast.kind || 'ok'}`),
        role: 'status',
        'aria-live': 'polite',
      },
        h('span', { className: 'lp-dot', style: { background: color } }),
        h('span', null, toast.message));
    }

    function Page(props) {
      const t = typeof props.t === 'function' ? props.t : (key) => key;
      const [data, setData] = useState(null);
      const [meta, setMeta] = useState(null);
      const [error, setError] = useState(null);
      const [loading, setLoading] = useState(true);
      const [view, setView] = useState('launch');
      const [text, setText] = useState(readDraft);
      const [busy, setBusy] = useState(null);
      const [toast, setToast] = useState(null);
      const [query, setQuery] = useState('');
      const [range, setRange] = useState('all');
      const [targetFilter, setTargetFilter] = useState('');
      const [tagFilter, setTagFilter] = useState('');
      const [editing, setEditing] = useState(null);
      const [settingsError, setSettingsError] = useState('');
      const inputRef = useRef(null);
      const pageRef = useRef(null);
      const fileRef = useRef(null);
      const clipboardRef = useRef(null);
      const downloadRef = useRef(null);
      const loadedOnce = useRef(false);

      const showToast = useCallback((message, kind = 'ok') => {
        setToast({ message: typeof message === 'string' ? message : String(message), kind });
      }, []);

      const load = useCallback(async () => {
        setLoading(true);
        try {
          const payload = await request('/state');
          setData(payload.data);
          setMeta(payload.meta);
          setError(null);
        } catch (failure) {
          // A corrupt file after a successful first load must still reach the
          // recovery panel; a banner alone would retry forever.
          if (failure && failure.code === 'data_corrupt') setData(null);
          setError(failure);
        } finally {
          setLoading(false);
          loadedOnce.current = true;
        }
      }, []);

      useEffect(() => {
        void load();
      }, [load]);

      useEffect(() => {
        writeDraft(text);
      }, [text]);

      useEffect(() => {
        if (!toast) return undefined;
        const timer = setTimeout(() => setToast(null), 3400);
        return () => clearTimeout(timer);
      }, [toast]);

      useEffect(() => {
        if (data !== null && view === 'launch' && loadedOnce.current) {
          const timer = setTimeout(() => inputRef.current?.focus(), 30);
          return () => clearTimeout(timer);
        }
        return undefined;
      }, [data === null, view]);

      const launch = useCallback(async (target) => {
        const value = text.trim();
        if (value === '') {
          inputRef.current?.focus();
          showToast(t('needText'), 'warn');
          return;
        }
        if (busy !== null) return;
        setBusy(target.id);
        const copied = await copyText(value, clipboardRef.current);
        if (!copied) {
          setBusy(null);
          showToast(t('copyFailed'), 'error');
          return;
        }
        try {
          const payload = await request('/launch', {
            method: 'POST',
            body: { text: value, targetId: target.id, tags: autoTags(value) },
          });
          setData(payload.data);
          const result = payload.result || {};
          if (result.status === 'failed') {
            showToast(`${t('copied')} · ${t('launchFailed')}${result.detail ? `：${result.detail}` : ''}`, 'error');
          } else {
            showToast(`${t('copied')} · ${result.targetName || target.name} · ${statusLabel(t, result.status)}`, 'ok');
          }
        } catch (failure) {
          showToast(failure.message, 'error');
        } finally {
          setBusy(null);
          inputRef.current?.focus();
        }
      }, [text, busy, t, showToast]);

      const copyOnly = useCallback(async () => {
        const value = text.trim();
        if (value === '') {
          inputRef.current?.focus();
          showToast(t('needText'), 'warn');
          return;
        }
        const ok = await copyText(value, clipboardRef.current);
        showToast(ok ? t('copied') : t('copyFailed'), ok ? 'ok' : 'error');
      }, [text, t, showToast]);

      const copyPrompt = useCallback(async (value) => {
        const ok = await copyText(value, clipboardRef.current);
        showToast(ok ? t('copied') : t('copyFailed'), ok ? 'ok' : 'error');
      }, [t, showToast]);

      const loadPrompt = useCallback((value) => {
        setText(value);
        setView('launch');
        pageRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
        setTimeout(() => inputRef.current?.focus(), 60);
      }, []);

      const deletePrompt = useCallback(async (promptId) => {
        if (!window.confirm(t('confirmDeletePrompt'))) return;
        try {
          const payload = await request('/delete', { method: 'POST', body: { promptId } });
          setData(payload.data);
          showToast(t('promptDeleted'), 'ok');
        } catch (failure) {
          showToast(failure.message, 'error');
        }
      }, [t, showToast]);

      const addTag = useCallback(async (promptId, tag) => {
        try {
          const payload = await request('/tags', { method: 'POST', body: { promptId, add: tag } });
          setData(payload.data);
        } catch (failure) {
          showToast(failure.message, 'error');
        }
      }, [showToast]);

      const removeTag = useCallback(async (promptId, tag) => {
        try {
          const payload = await request('/tags', { method: 'POST', body: { promptId, remove: tag } });
          setData(payload.data);
        } catch (failure) {
          showToast(failure.message, 'error');
        }
      }, [showToast]);

      const saveTargets = useCallback(async (targets, message) => {
        setSettingsError('');
        try {
          const payload = await request('/targets', { method: 'POST', body: { targets } });
          setData(payload.data);
          showToast(message || t('targetSaved'), 'ok');
          return true;
        } catch (failure) {
          setSettingsError(failure.message);
          return false;
        }
      }, [t, showToast]);

      const restoreDefaults = useCallback(async () => {
        setSettingsError('');
        try {
          const payload = await request('/targets/restore', { method: 'POST' });
          setData(payload.data);
          setEditing(null);
          showToast(t('targetSaved'), 'ok');
        } catch (failure) {
          setSettingsError(failure.message);
        }
      }, [t, showToast]);

      const saveSettings = useCallback(async (patch) => {
        try {
          const payload = await request('/settings', { method: 'POST', body: { settings: patch } });
          setData(payload.data);
          showToast(t('settingsSaved'), 'ok');
        } catch (failure) {
          showToast(failure.message, 'error');
        }
      }, [t, showToast]);

      const exportData = useCallback(async () => {
        try {
          const payload = await request('/export');
          const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const anchor = downloadRef.current;
          if (anchor === null) return;
          anchor.href = url;
          anchor.download = `prompt-launchpad-${new Date().toISOString().slice(0, 10)}.json`;
          anchor.click();
          setTimeout(() => {
            URL.revokeObjectURL(url);
            anchor.removeAttribute('href');
          }, 1000);
          showToast(t('exported'), 'ok');
        } catch (failure) {
          showToast(failure.message, 'error');
        }
      }, [t, showToast]);

      const importFile = useCallback(async (event) => {
        const file = event.target.files && event.target.files[0];
        event.target.value = '';
        if (!file) return;
        let parsed;
        try {
          parsed = JSON.parse(await file.text());
        } catch {
          showToast(t('importFailed'), 'error');
          return;
        }
        if (!window.confirm(t('confirmImport'))) return;
        try {
          const payload = await request('/import', { method: 'POST', body: { data: parsed } });
          setData(payload.data);
          showToast(t('imported'), 'ok');
        } catch (failure) {
          showToast(`${t('importFailed')}: ${failure.message}`, 'error');
        }
      }, [t, showToast]);

      const clearData = useCallback(async () => {
        try {
          const payload = await request('/clear', { method: 'POST' });
          setData(payload.data);
          setEditing(null);
          showToast(t('cleared'), 'ok');
        } catch (failure) {
          showToast(failure.message, 'error');
        }
      }, [t, showToast]);

      const recoverData = useCallback(async () => {
        if (!window.confirm(t('confirmRecover'))) return;
        try {
          const payload = await request('/recover', { method: 'POST' });
          setData(payload.data);
          setError(null);
          showToast(t('recovered'), 'ok');
          void load();
        } catch (failure) {
          showToast(failure.message, 'error');
        }
      }, [t, showToast, load]);

      function openAddTarget(kind = 'web') {
        setView('settings');
        setEditing({ mode: 'new', target: blankTarget(kind) });
        setSettingsError('');
        pageRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      }

      function openSettings() {
        setView('settings');
        setEditing(null);
        setSettingsError('');
        pageRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      }

      function closeSettings() {
        setView('launch');
        setEditing(null);
        setSettingsError('');
        setTimeout(() => inputRef.current?.focus(), 60);
      }

      if (data === null && loading) {
        return h('div', { className: 'lp-page', ref: pageRef },
          h('style', null, CSS),
          h('div', { className: 'lp-center' },
            h('div', { className: 'lp-loading' },
              h('span', { className: 'lp-spinner' }),
              t('loading'))));
      }

      if (data === null) {
        return h('div', { className: 'lp-page', ref: pageRef },
          h('style', null, CSS),
          h('div', { className: 'lp-center' },
            h(ErrorPanel, { t, error, onRetry: load, onRecover: recoverData })));
      }

      return h('div', { className: 'lp-page', ref: pageRef },
        h('style', null, CSS),
        h('div', { className: 'lp-wrap' },
          h(Header, {
            t,
            view,
            onSettings: openSettings,
            onBack: closeSettings,
            onRefresh: load,
          }),
          error !== null
            ? h('div', { className: 'lp-banner' },
              h('span', null, `${t('apiError')}: ${error.message || ''}`),
              h('button', { className: 'lp-btn', type: 'button', onClick: load }, t('retry')))
            : null,
          view === 'settings'
            ? h(SettingsView, {
              t,
              data,
              meta,
              editing,
              setEditing,
              onSaveTargets: saveTargets,
              onSaveSettings: saveSettings,
              onExport: exportData,
              onImportFile: importFile,
              onClear: clearData,
              onRestoreDefaults: restoreDefaults,
              onSetSettingsError: setSettingsError,
              settingsError,
              fileRef,
            })
            : h(LaunchView, {
              t,
              data,
              text,
              setText,
              inputRef,
              onLaunch: launch,
              onCopyOnly: copyOnly,
              onCopyPrompt: copyPrompt,
              busy,
              query,
              setQuery,
              range,
              setRange,
              targetFilter,
              setTargetFilter,
              tagFilter,
              setTagFilter,
              onLoad: loadPrompt,
              onDelete: deletePrompt,
              onAddTag: addTag,
              onRemoveTag: removeTag,
              onAddTarget: openAddTarget,
              onDeletePrompt: deletePrompt,
            })),
        h('textarea', {
          ref: clipboardRef,
          className: 'lp-clipboard',
          readOnly: true,
          tabIndex: -1,
          'aria-hidden': true,
        }),
        h('a', { ref: downloadRef, className: 'lp-download', 'aria-hidden': true }),
        toast !== null ? h(Toast, { toast }) : null);
    }

    /* ------------------------------------------------------------------ */
    /* Styles                                                              */
    /* ------------------------------------------------------------------ */

    const CSS = `
.lp-page{height:100%;min-height:100%;overflow:auto;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font-family:inherit;font-size:13px;line-height:1.55;box-sizing:border-box}
.lp-page *{box-sizing:border-box}
.lp-wrap{max-width:1040px;margin:0 auto;padding:28px 36px 80px}
html[data-platform='darwin'] .lp-wrap{padding-top:calc(28px + var(--dsh-frame-top-clearance,0px))}
.lp-head{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;margin-bottom:22px}
.lp-title{margin:0;font-size:22px;line-height:1.25;font-weight:650;letter-spacing:-.01em}
.lp-sub{margin:6px 0 0;font-size:12.5px;color:var(--dsw-alias-label-tertiary);max-width:640px}
.lp-head-actions{display:flex;gap:6px;flex:none;align-items:center}
.lp-icon-btn{width:32px;height:32px;display:inline-flex;align-items:center;justify-content:center;border:1px solid transparent;border-radius:8px;color:var(--dsw-alias-label-secondary);background:transparent;cursor:pointer;padding:0}
.lp-icon-btn:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.lp-launch-view{display:block}
.lp-composer-head{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:12px 16px 0}
.lp-step-head{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:26px 2px 10px}
.lp-step-no{width:19px;height:19px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;background:color-mix(in srgb,var(--dsw-alias-brand-primary) 14%,transparent);color:var(--dsw-alias-brand-primary);font-size:10px;font-weight:700;flex:none}
.lp-step-title{font-size:12.5px;font-weight:600;color:var(--dsw-alias-label-primary)}
.lp-step-meta{margin-left:auto;font-size:10.5px;color:var(--dsw-alias-label-tertiary)}
.lp-composer{border:1px solid var(--dsw-alias-border-l2);border-radius:14px;background:var(--dsw-alias-bg-layer-1);box-shadow:0 6px 18px rgba(0,0,0,.06);transition:border-color .15s,box-shadow .15s}
.lp-composer:focus-within{border-color:var(--dsw-alias-brand-primary);box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-brand-primary) 14%,transparent)}
.lp-input{display:block;width:100%;min-height:240px;max-height:56vh;resize:vertical;border:0;outline:none;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:15px;line-height:1.75;padding:10px 18px 8px}
.lp-input::placeholder{color:var(--dsw-alias-label-tertiary)}
.lp-composer-bar{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 14px 12px}
.lp-count{font-size:10.5px;color:var(--dsw-alias-label-tertiary);font-variant-numeric:tabular-nums}
.lp-actions{display:flex;gap:6px}
.lp-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);border-radius:8px;padding:7px 11px;font-size:12px;cursor:pointer;transition:.14s;white-space:nowrap;font-family:inherit}
.lp-btn:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.lp-btn:disabled{opacity:.45;cursor:not-allowed}
.lp-btn-primary{background:var(--dsw-alias-button-primary-fill);border-color:transparent;color:var(--dsw-alias-label-primary-foreground)}
.lp-btn-primary:hover:not(:disabled){background:var(--dsw-alias-button-primary-hover);color:var(--dsw-alias-label-primary-foreground)}
.lp-btn-danger{color:var(--dsw-alias-state-error-primary)}
.lp-btn-danger:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover-danger)}
.lp-targets{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin-top:0}
.lp-target-group{margin-top:14px}
.lp-target-group:first-of-type{margin-top:0}
.lp-target-group-head{display:flex;align-items:center;gap:8px;margin:0 2px 8px;font-size:11px;color:var(--dsw-alias-label-tertiary)}
.lp-target-group-head::after{content:'';flex:1;height:1px;background:var(--dsw-alias-border-l1)}
.lp-target-group-count{font-variant-numeric:tabular-nums}
.lp-app-onboarding{display:flex;align-items:center;gap:12px;flex-wrap:wrap;border:1px dashed var(--dsw-alias-border-l2);border-radius:10px;background:var(--dsw-alias-bg-layer-1);padding:12px 14px}
.lp-app-onboarding-text{flex:1;min-width:240px}
.lp-app-onboarding-text strong{font-size:12px;font-weight:600;color:var(--dsw-alias-label-primary)}
.lp-app-onboarding-text p{margin:4px 0 0;font-size:10.5px;color:var(--dsw-alias-label-tertiary);line-height:1.6}
.lp-target{display:flex;flex-direction:row;align-items:center;justify-content:space-between;gap:10px;padding:11px 13px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);cursor:pointer;text-align:left;transition:transform .12s,border-color .12s;min-height:66px;font-family:inherit}
.lp-target:hover:not(:disabled){transform:translateY(-1px);border-color:var(--dsw-alias-border-l3)}
.lp-target:disabled{opacity:.5;cursor:not-allowed}
.lp-target-text{display:flex;flex-direction:column;gap:2px;min-width:0;text-align:left}
.lp-target-go{display:inline-flex;align-items:center;color:var(--dsw-alias-label-tertiary);flex:none}
.lp-target:hover:not(:disabled) .lp-target-go{color:var(--dsw-alias-brand-primary)}
.lp-target-add{border-style:dashed;background:transparent;justify-content:flex-start;color:var(--dsw-alias-label-tertiary)}
.lp-target-add:hover:not(:disabled){color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-border-l3)}
.lp-target-add .lp-target-name{font-weight:500;gap:5px}
.lp-target-name{display:flex;align-items:center;gap:7px;font-size:12.5px;font-weight:600}
.lp-dot{width:7px;height:7px;border-radius:50%;flex:none;display:inline-block}
.lp-target-meta{font-size:10.5px;color:var(--dsw-alias-label-tertiary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.lp-flow{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:12px 2px 0;font-size:10.5px;color:var(--dsw-alias-label-tertiary);line-height:1.6}
.lp-flow-arrow{color:var(--dsw-alias-label-tertiary);opacity:.6}
.lp-recent{margin-top:36px;padding-top:24px;border-top:1px solid var(--dsw-alias-border-l1)}
.lp-section-head{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin-bottom:10px}
.lp-section-title{margin:0;font-size:14px;font-weight:650}
.lp-section-meta{font-size:10.5px;color:var(--dsw-alias-label-tertiary)}
.lp-toolbar{display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin-bottom:4px}
.lp-search{flex:1;min-width:180px;max-width:320px;display:flex;align-items:center;gap:7px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-layer-1);padding:6px 9px;color:var(--dsw-alias-label-tertiary)}
.lp-search input{flex:1;min-width:0;border:0;outline:none;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:12px}
.lp-seg{display:flex;gap:2px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;padding:2px;background:var(--dsw-alias-bg-layer-1)}
.lp-seg button{border:0;background:transparent;color:var(--dsw-alias-label-tertiary);font:inherit;font-size:11px;padding:4px 8px;border-radius:6px;cursor:pointer}
.lp-seg button.on{background:var(--dsw-alias-interactive-bg-active);color:var(--dsw-alias-label-primary)}
.lp-select{max-width:170px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);font:inherit;font-size:11.5px;padding:5px 8px;outline:none}
.lp-group{margin-top:18px}
.lp-group-head{display:flex;align-items:center;gap:8px;margin:0 2px 8px;font-size:11px;color:var(--dsw-alias-label-tertiary)}
.lp-group-head::after{content:'';flex:1;height:1px;background:var(--dsw-alias-border-l1)}
.lp-group-count{font-variant-numeric:tabular-nums}
.lp-card{border:1px solid var(--dsw-alias-border-l1);border-radius:11px;background:var(--dsw-alias-bg-layer-1);padding:11px 13px 10px;transition:border-color .12s}
.lp-card+.lp-card{margin-top:7px}
.lp-card:hover{border-color:var(--dsw-alias-border-l3)}
.lp-card-top{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.lp-card-time{font-size:10.5px;color:var(--dsw-alias-label-tertiary);font-variant-numeric:tabular-nums;min-width:34px}
.lp-launches{display:flex;gap:4px;flex-wrap:wrap}
.lp-launch{display:inline-flex;align-items:center;gap:4px;border:1px solid var(--dsw-alias-border-l1);border-radius:999px;padding:2px 7px;font-size:10.5px;color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-2)}
.lp-launch-state{font-size:9.5px;color:var(--dsw-alias-label-tertiary);border-left:1px solid var(--dsw-alias-border-l2);padding-left:4px;margin-left:1px;white-space:nowrap}
.lp-launch.is-error{border-color:var(--dsw-alias-state-error-primary);color:var(--dsw-alias-state-error-primary)}
.lp-launch.is-error .lp-launch-state{color:inherit;border-left-color:currentColor;opacity:.8}
.lp-launch.is-muted{opacity:.72}
.lp-card-actions{margin-left:auto;display:flex;gap:1px;opacity:.55;transition:.12s}
.lp-card:hover .lp-card-actions,.lp-card:focus-within .lp-card-actions{opacity:1}
.lp-card-text{margin:7px 0 8px;font-size:13px;line-height:1.68;color:var(--dsw-alias-label-primary);white-space:pre-wrap;cursor:pointer;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;word-break:break-word}
.lp-card-text.open{display:block;-webkit-line-clamp:unset;overflow:visible}
.lp-card-foot{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.lp-tags{display:flex;gap:4px;flex-wrap:wrap;align-items:center}
.lp-tags .lp-icon-btn{width:22px;height:22px;border-radius:5px}
.lp-tag{display:inline-flex;align-items:center;gap:2px;border:1px solid var(--dsw-alias-border-l1);border-radius:5px;background:var(--dsw-alias-bg-layer-2);padding:1px 5px;font-size:10px;color:var(--dsw-alias-label-tertiary)}
.lp-tag:hover{color:var(--dsw-alias-label-secondary);border-color:var(--dsw-alias-border-l3)}
.lp-tag.on{color:var(--dsw-alias-brand-primary);border-color:var(--dsw-alias-brand-primary)}
.lp-tag-btn{border:0;background:transparent;color:inherit;font:inherit;padding:0;cursor:pointer}
.lp-tag-x{border:0;background:transparent;color:inherit;cursor:pointer;padding:0 1px;font-size:11px;line-height:1}
.lp-tag-edit{display:inline-flex;align-items:center;gap:2px}
.lp-tag-add{border:1px dashed var(--dsw-alias-border-l2);background:transparent;color:var(--dsw-alias-label-tertiary);border-radius:5px;font-size:10px;padding:1px 5px;cursor:pointer}
.lp-tag-add:hover{color:var(--dsw-alias-label-secondary)}
.lp-tag-input{width:90px;border:1px solid var(--dsw-alias-border-l2);border-radius:5px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:10.5px;padding:1px 5px;outline:none}
.lp-empty{border:1px dashed var(--dsw-alias-border-l2);border-radius:12px;padding:44px 24px;text-align:center;color:var(--dsw-alias-label-tertiary)}
.lp-empty h3{margin:0 0 6px;font-size:13px;color:var(--dsw-alias-label-secondary)}
.lp-empty p{margin:0 0 14px;font-size:11.5px}
.lp-empty-targets{margin-top:12px;padding:22px 18px}
.lp-examples{display:flex;gap:6px;justify-content:center;flex-wrap:wrap}
.lp-example{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);border-radius:999px;padding:4px 9px;font-size:10.5px;cursor:pointer;font-family:inherit}
.lp-example:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.lp-banner{display:flex;align-items:center;gap:9px;flex-wrap:wrap;border:1px solid var(--dsw-alias-state-warn-primary);background:var(--dsw-alias-bg-layer-2);border-radius:10px;padding:9px 12px;margin-bottom:14px;font-size:11.5px;color:var(--dsw-alias-label-secondary)}
.lp-settings{display:flex;flex-direction:column;gap:22px}
.lp-section{border:1px solid var(--dsw-alias-border-l1);border-radius:12px;background:var(--dsw-alias-bg-layer-1);padding:14px 16px}
.lp-section h2{margin:0 0 2px;font-size:13px;font-weight:650}
.lp-section-desc{margin:0 0 12px;font-size:11px;color:var(--dsw-alias-label-tertiary)}
.lp-section-actions{display:flex;gap:7px;flex-wrap:wrap;margin-top:12px}
.lp-target-row{display:flex;align-items:center;gap:9px;padding:8px 0;border-top:1px solid var(--dsw-alias-border-l1)}
.lp-target-row:first-of-type{border-top:0}
.lp-target-row-main{flex:1;min-width:0}
.lp-target-row-name{display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600}
.lp-target-row-detail{font-size:10.5px;color:var(--dsw-alias-label-tertiary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lp-badge{font-size:9.5px;font-weight:400;color:var(--dsw-alias-label-tertiary);border:1px solid var(--dsw-alias-border-l1);border-radius:4px;padding:0 4px}
.lp-form{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px;border-top:1px solid var(--dsw-alias-border-l1);padding-top:12px}
.lp-field{display:flex;flex-direction:column;gap:4px;min-width:0}
.lp-field.full{grid-column:1/-1}
.lp-field label{font-size:10.5px;color:var(--dsw-alias-label-tertiary)}
.lp-field input,.lp-field select{border:1px solid var(--dsw-alias-border-l2);border-radius:7px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;padding:6px 8px;outline:none}
.lp-field input:focus,.lp-field select:focus{border-color:var(--dsw-alias-brand-primary)}
.lp-field-hint{font-size:10px;color:var(--dsw-alias-label-tertiary)}
.lp-color{width:100%;height:31px;padding:2px!important;cursor:pointer}
.lp-form-actions{grid-column:1/-1;display:flex;gap:7px;justify-content:flex-end;margin-top:4px}
.lp-form-error{grid-column:1/-1;font-size:11px;color:var(--dsw-alias-state-error-primary)}
.lp-form-check{grid-column:1/-1;display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:10.5px;color:var(--dsw-alias-label-tertiary)}
.lp-check{font-size:10.5px;color:var(--dsw-alias-label-tertiary)}
.lp-check-ok{color:var(--dsw-alias-state-success-primary)}
.lp-check-bad{color:var(--dsw-alias-state-error-primary)}
.lp-data-path{font:11px/1.5 ui-monospace,SFMono-Regular,Consolas,monospace;color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1);border-radius:7px;padding:7px 9px;word-break:break-all;margin-bottom:10px}
.lp-data-actions{display:flex;gap:7px;flex-wrap:wrap}
.lp-about{display:flex;flex-direction:column;gap:4px;font-size:11.5px;color:var(--dsw-alias-label-tertiary)}
.lp-center{display:flex;align-items:center;justify-content:center;min-height:60vh;padding:24px}
.lp-loading{display:flex;align-items:center;gap:9px;color:var(--dsw-alias-label-tertiary);font-size:12px}
.lp-spinner{width:16px;height:16px;border:2px solid var(--dsw-alias-border-l2);border-top-color:var(--dsw-alias-brand-primary);border-radius:50%;animation:lp-spin .8s linear infinite}
@keyframes lp-spin{to{transform:rotate(360deg)}}
.lp-error-card{max-width:520px;border:1px solid var(--dsw-alias-border-l2);border-radius:12px;background:var(--dsw-alias-bg-layer-1);padding:20px}
.lp-error-card h2{margin:0 0 8px;font-size:14px}
.lp-error-card p{margin:0 0 12px;font-size:12px;color:var(--dsw-alias-label-secondary);line-height:1.65}
.lp-toast{position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:80;max-width:min(560px,86vw);border:1px solid var(--dsw-alias-border-l3);background:var(--dsw-alias-bg-layer-3);color:var(--dsw-alias-label-primary);border-radius:9px;padding:8px 13px;font-size:11.5px;box-shadow:0 14px 40px rgba(0,0,0,.3);display:flex;gap:8px;align-items:center}
.lp-toast-error{border-color:var(--dsw-alias-state-error-primary)}
.lp-toast-warn{border-color:var(--dsw-alias-state-warn-primary)}
.lp-page :focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
.lp-clipboard,.lp-download{position:fixed;left:-9999px;top:-9999px;width:1px;height:1px;opacity:0;pointer-events:none}
@media (max-width:900px){
.lp-targets{grid-template-columns:repeat(3,minmax(0,1fr))}
}
@media (max-width:680px){
.lp-wrap{padding:18px 16px 70px}
.lp-head{flex-direction:column;gap:10px}
.lp-head-actions{align-self:flex-end}
.lp-input{min-height:180px}
.lp-targets{grid-template-columns:repeat(2,minmax(0,1fr))}
.lp-form{grid-template-columns:1fr}
.lp-search{max-width:none}
.lp-step-meta{margin-left:0;flex-basis:100%}
}
@media (max-width:520px){
.lp-targets{grid-template-columns:1fr}
}
@media (prefers-reduced-motion:reduce){
.lp-page *{transition:none!important;animation:none!important}
}
`;

    /* ------------------------------------------------------------------ */
    /* Plugin registration                                                 */
    /* ------------------------------------------------------------------ */

    function apply(ctx) {
      ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'prompt-launchpad: dictionaries');
      const t = ctx.locale.bind(NS);

      ctx.slots.inject('main', () => ctx.slots.register({
        name: 'main',
        key: PANEL_ID,
        locale: NS,
        inject: () => ({ t }),
      }, Page));

      ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
        name: 'sidebar.panellist',
        id: PANEL_ID,
        order: 12,
        locale: NS,
        label: () => t('panel'),
      }, PanelIcon));
    }

    return { inject: ['slots', 'locale'], apply };
  },
});
