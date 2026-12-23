# Session skill shelf

“会话技能架”为 DSH 的每个会话增加一个专属技能侧栏。它不是全局技能清单：列表按当前会话的工作区与 preset 解析，只显示此刻可由用户手动调用的 skill。

## 安装

需要 DSH `0.3.0-rc.4` 或兼容的 `0.3.x` 版本。在 DSH 的 Plugins（插件）页面选择 **Add plugin**，然后选择本仓库目录即可安装；安装后在会话标题旁会出现 **技能** 入口。

## 使用

1. 打开任意已开始的会话，点击标题旁的 **技能** 按钮；也可以在现有右侧栏的引导页点击 **技能** 卡片。
2. 在“会话技能”标签中查看当前可用的 skill，使用搜索框筛选名称或说明，右上角按钮可随时刷新。
3. 点击任意 skill 即可开始：DSH 会在**当前会话**中发送 `/skill-name`。如果输入框里已有纯文本草稿或附件，它们会作为任务内容一起发送。提交被接受后输入框会正常清空；如果 DSH 拒绝或未能提交，输入区会保留调用草稿，卡片上的提示也会说明情况。
4. 如果输入框含有 `@` 结构化引用，插件不会把它悄悄降级成纯文本：提示会要求先发送或移除引用，再点击 skill。附件本身会原样随消息发送。
5. 当会话正在运行时，提交成功的调用会进入队列；侧栏会显示排队状态，并在排队期间阻止重复点击。带“仅手动”标记的 skill 只能通过用户调用，这个入口正是为它准备的快捷通道。

调用走 DSH 原生的 `/skill-name` 用户调用路径，由 `dsh-tool-skill` 在该轮中加载 skill 正文，不依赖模型先调用工具。只有成功发送的用户消息才会进入会话日志，因此刷新、恢复或重新打开会话后，调用仍可重建。

## 数据与边界

- 目录通过宿主 `sessionSkillCatalog.list` 读取，与 DSH 内置的 `/` 技能菜单使用同一会话事实来源。
- 浏览器只收到名称、说明、用途提示与是否可由模型自动调用，不收到 skill 正文或本地路径。
- 首次读取后使用长轮询：`skills/change`、会话选择新 preset 或工作区根变更会立即让目录重新读取；另有 12 秒兜底重读。连接中断时保留上次目录，但禁止继续点击并自动重试。
- 输入处于发送中、正在确认提交、已有调用排队或该 skill 已从最新目录移除时，不会发起调用。
- 插件只添加文字与图标，不请求新权限、不保存凭据、不写入技能文件。

## English

Adds a session-scoped Skills tab. Open it from the **Skills** button beside a started session title or from the **Skills** card on the right-sidebar guide. It lists the manually invocable skills resolved for that conversation’s workspace and preset, with filtering and refresh. Clicking a skill sends `/skill-name` in the current conversation, carrying a plain-text composer draft or any attachments along. The view reflects submission progress and queued invocations; a rejected or failed submission keeps the draft in the composer. It refuses to flatten structured `@` references and asks you to send or remove them first. “Manual only” marks skills that the model cannot load by itself. The browser receives summary metadata only, never skill bodies or local paths.

Requires DSH `0.3.0-rc.4` or a compatible `0.3.x` release. In DSH, open Plugins → **Add plugin** and select this repository directory. After installation, a **Skills** entry appears beside a started session title.
