# 提示词发射台

[English](README.md) | [简体中文](README.zh.md)

一个 DeepSeek Harness 插件，管的是任务开始的那一刻：首轮提示词只写一次，点一个入口，提示词已经在剪贴板里，ChatGPT、Claude、Gemini、DeepSeek、豆包或本机 Agent 已经在打开。每次发射都会自动记一笔。

![提示词发射台页面](docs/preview.svg)

## 它做什么

- **一段提示词，多个去处。** 在一个地方写好首轮提示词，再点想用的入口。
- **点击 = 复制 + 唤醒。** 先把提示词复制到剪贴板，再打开目标；粘贴由你按 `Ctrl+V`，插件不会往别的应用里注入文字。
- **网页入口在 Edge 打开**（或系统浏览器）。应用入口先查进程名，已经在运行就不再启动。
- **本地发射台账。** 时间、入口、提示词、状态、标签自动记录；可搜索、按入口或标签筛选、按天分组。
- **入口由你配置。** 预置五个网页入口；本机应用填绝对路径，可选填进程名。
- **本地优先。** 数据在 DSH 配置目录里，无账号、无遥测、不发网络请求。

## 它不是什么

- 不是聊天客户端，不保存模型回答。
- 不是 DSH 输入框的提示词库；它负责把你**已有的外部入口**叫起来。
- 不会替你粘贴或自动发送。剪贴板就是交接点，这样不会误发到错误的窗口。

## 安装

从 npm：

```sh
dsh plugin --profile <profile> add dsh-prompt-launchpad
```

从本地目录：

```sh
dsh plugin --profile <profile> add /absolute/path/to/dsh-prompt-launchpad
```

也可以在 DSH 里打开 **Plugins → Add plugin**，指向这个包的目录。启用 bundle；如果 DSH 提示需要重启，就重启一次。侧边栏会出现 **发射台**。

## 用法

1. 在侧边栏打开 **发射台**。
2. 写下这次任务的首轮提示词。
3. 点一个入口。提示词被复制，目标被打开（或启动）。
4. 到目标里按 `Ctrl+V` 粘贴。
5. 回到发射台，记录已经在了。自动标签是建议，可以改、可以加；点标签即可筛选。

连续点几个入口也没问题：十分钟内同样的提示词会复用同一条记录，一条提示词下挂多次发射。

## 入口

| 类型 | 字段 | 行为 |
|---|---|---|
| 网页 | 网址 | 用 Microsoft Edge（Windows 默认）或系统浏览器打开。 |
| 应用 | 绝对路径，可选进程名 | Windows 下先查 `tasklist`。已在运行 → 不再启动；没运行 → 启动。 |

浏览器在 **设置 → 打开方式** 里选。进程检测以 Windows 为主；macOS / Linux 上应用入口会直接启动。

插件只会启动**你自己存进配置**的入口。浏览器半只发送入口 id，不发送命令字符串。

## 数据与隐私

- 数据文件：`<DSH_PROFILE_DIR>/prompt-launchpad/data.json`。
- 导入和清空会先写一份带时间戳的备份，最多保留五份。
- **导出 JSON** 下载完整台账；**导入 JSON** 确认后替换。
- 不上传任何东西，插件不发对外请求。

卸载插件不会删除数据文件；想要干净重来，手动删掉它。

## 局限

- **不自动粘贴。** 交接方式就是剪贴板。
- **网页标签页无法检测。** 点网页入口会打开 URL；即使已经开着，Edge 也可能新开一个标签。
- **已运行的应用不会被聚焦。** 插件只做到"不重复启动"，切窗口要你自己来。
- **单机。** 目前不在 profile 或电脑之间同步。
- **只记首轮提示词。** 后续追问不入账。
- **启动器有权限。** 应用入口会用 Host 的权限运行可执行文件，只添加你信任的路径。

## 开发

插件是纯 ESM，没有构建步骤。

```sh
node --check index.js
node --check client.js
node test/store.test.mjs
node test/launcher.test.mjs
node test/api.test.mjs
```

Host 半是 `index.js` + `src/`；浏览器半是 `client.js`，通过 `window.__ModuleLoader__.load` 加载。Host 在 DSH 的 web server 上注册一个前缀路由 `/prompt-launchpad/api`；浏览器半注册侧边栏入口和 `main` 页面。

本地安装时，把 `dsh plugin add` 指向这个目录（含 `package.json` 的那一层）。

## License

MIT，见 [LICENSE](LICENSE)。
