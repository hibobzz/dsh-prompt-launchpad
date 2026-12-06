# AI 发射台 · Launchpad

写一次首轮提示词，选一个（或几个）AI 入口发出去；回来时能按时间、入口、标签找到它。

> **当前状态：需求评估阶段，尚未开始产品实现。**
> 先读 [docs/需求评估.md](docs/需求评估.md)，拍板后再进 P0。

## 这个项目想解决什么

入口太多（ChatGPT / DeepSeek / 豆包 / DSH / zcode，原生 + 网页），每次都从零开始写提示词，
发完就散落在各个应用里。缺的不是又一个聊天客户端，而是**发射的起点**和**发射的台账**。

三条边界：

- 只记**首轮提示词**，不记回答、不记多轮对话；
- 只做**单人、本地、离线可用**，不做账号和云；
- 记录必须是**发射的副产物**，不靠事后补录。

## 目录

```
ai-launchpad/
├─ README.md
├─ docs/
│  └─ 需求评估.md        # 需求、约束、方案对比、数据模型、分期、风险
└─ prototype/
   └─ index.html         # 讨论用静态草图（假数据，双击即可打开）
```

## 怎么看看草图

直接双击 `prototype/index.html`，或用浏览器打开。它不依赖网络、不依赖构建，数据全是假的，
刷新即还原。草图只用来讨论**布局和交互**，不代表最终实现。

可以试：输入一段话 → 点几个 AI 芯片 → `Ctrl/Cmd + Enter` 发射；左侧按时间/入口/标签筛选；
右上切换分组；卡片上「复制 / 再发」。

## 下一步

评估文档第 11 节列了 4 个需要拍板的问题。确认后进入 P0：

- 本地 Web（Composer + 多选入口 + 深链/剪贴板 + 时间线 + 分面筛选 + 规则标签 + 本地日志）；
- 验收标准见文档第 12 节；
- 止损线：上线两周后每周使用少于 5 次，就停下来，不要加功能。

## 开发环境备注

本机 `node` / `pnpm` 不在 PATH，DSH 自带运行时在：

```
C:\Users\xlk\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\node\bin\node.exe
C:\Users\xlk\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\pnpm\bin\pnpm.mjs
```

P0 动工时会在仓库里包一层 `dev.cmd`，不依赖全局 PATH。
