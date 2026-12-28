# NAS / C137 分支维护指南

## 2026-11-29 官方 v1.37.11 升级

- 老大确认按更新评估升级 `v1.37.11` / `de4c768b04a162aa81667086e5599cab5713699a`。上一官方基线为 `v1.37.10` / `a2b485238f1dec58e82e339ce0b0f5eb2fbc169c`，升级前 C137 保存在 `cloudcli-pre-v1.37.11` / `2d6ee95b`。保留 pnpm、TypeScript 7.0.2 和 Codex SDK 0.166.0；没有升级本机 CLI 或安装第二份 CLI。
- 聊天布局（#1876）：官方的内缩状态条实现等价接替 `2d6ee95b` 的对齐补丁；聊天栏按容器宽度保持窄栏全宽、宽栏约 80%。保留无可见占位、立即插入、排队、草稿、附件和上下文操作。涉及 `src/index.css`、`src/modules/chat/`。
- 会话选择（#1850）：按会话保存权限模式，旧会话无该字段时继续读取原先的浏览器设置。同一项目、同一提供方的新会话可继承最近记录；仍以会话选择和新会话中手动选择为准，项目继承的模型必须仍在可选目录。保留 `codex_fast` 独立存储、主动隐藏的模型系列、主机自定义模型及仅自定义模式。发送和排队沿用一次捕获的选项，避免上传期间改变当次选择；保留 Codex 图片上下文入口。涉及 `server/modules/database/`、`server/modules/providers/`、`server/modules/websocket/`、`src/modules/chat/`、`src/shared/api.ts`。
- Agent API（#1863）沿用 API key 鉴权和既有默认权限，新增单次运行权限选项、能力与运行状态查询。插件（#1862）增加各插件对自有工具消息的展示扩展，C137 智能体面板未迁移到这套接口。搜索结果可置顶（#1865），简体中文补齐（#1875），重叠键合并时保留 C137 文案。涉及 `server/modules/{agent,plugins}/`、`src/modules/{plugins,sidebar,i18n}/`。
- 验证：pnpm 冻结安装、类型检查、lint、前后端构建通过；前端全量 1,382 项通过，后端低并发全量 1,285 项通过、1 项因无项目内 Codex CLI 跳过。首轮并发运行时编辑续跑用例偶发失败，单独复测 8 项通过。以 NAS 在线备份的副本重复执行迁移，保留会话、置顶、Fast、模型目录、偏好、草稿和排队记录；完整性、外键检查通过。通过本机 Codex 0.166.0 协议定义 核对 Fast、steer 与 Todo 字段。未执行浏览器自动化或调用真实模型。
- 按老大要求精简单测：`src/modules/plugins/tests/pluginToolRendererLifecycle.test.tsx` 合并项目切换和路径回退用例；`server/modules/websocket/tests/chat-edit-send.test.ts` 等待消息处理完成，替换固定 30 ms 延时。仅复跑受影响的 12 项，均通过；未改运行代码。
- NAS 运行实例未变更；发布需单独指令，同时更新前端和后端，重启前检查活动任务。升级前在线数据库备份和网页入口存于私有 `cloudcli/operations/upgrade-v1.37.11/before/`。源码回退参考上述标签；已发布时恢复配套前后端产物，新版本写入的会话数据不能通过恢复旧数据库覆盖。Mac/Windows 在同步源码后执行 `pnpm install --frozen-lockfile`、构建和本机重启，各自保留数据、凭据与默认同源配置。

## 2026-11-26 官方 v1.37.10 升级

- 老大确认按评估升级官方 tag `v1.37.10` / `a2b485238f1dec58e82e339ce0b0f5eb2fbc169c`。前一基线为 `v1.37.9` / `f86543fad81d5687bea98644b752fa08fa0da538`，升级前 C137 用 `cloudcli-pre-v1.37.10` 标记。继续使用 pnpm、TypeScript 7.0.2、原有 SDK 版本和同源/分离部署约定。
- 会话置顶（#1812）：每账号存储，保持 fork 的树结构，续跑替换会话时保留置顶。路径为 `server/modules/database/{schema.ts,migrations.ts,repositories/session-pins.db.ts,repositories/sessions.db.ts}`、`server/modules/providers/{provider.routes.ts,services/sessions.service.ts}`、`src/modules/sidebar/` 与中文 `sidebar.json`。数据库新增 `session_pins` 表及索引，NAS 中尚未迁移。
- 输入框和聊天记录（#1830、#1825、#1799、#1815）：宽屏共享 80% 面板宽度，小于 768px 保留全宽。焦点与输入区域保留直接插入、排队、输入法和无可见占位。保留文件跳转、附件压缩和智能体展示。归属 `src/index.css`、`src/modules/chat/`；Markdown AST 类型在 pnpm 声明直接依赖 `@types/mdast`，没有新增运行时依赖。
- 输入框对齐修复：`src/modules/chat/composer/ChatComposer.tsx` 先对运行状态条和输入框应用相同的两侧边距，再按同一宽度规则居中，让状态标签和停止按钮与输入框边缘对齐。回退只需恢复上一版前端入口及其配套静态资源。
- Codex（#1802、#1813）：只有未指定 `CODEX_CLI_PATH` 且 PATH 已有 Codex 时，设置内可调用该 CLI 自己的 `codex update`；保留运行任务保护，不安装全局或项目内第二份 CLI。NAS 继续使用全局路径和本机 daemon 升级流程。SDK、fork/侧问题及网页终端保留统一宿主入口；Fast、原生 Todo、steer 和本机模型/思考档目录不变。会话模型精确采用 provider 报告值，只有明确标记为回退时才回落到首选模型。归属 `server/modules/providers/{list/codex,services/provider-cli.service.ts,services/provider-models.service.ts}` 及 `server/modules/websocket/services/shell-websocket.service.ts`。
- 附件与鉴权（#1801、#1814、#1804、#1805）：中文显示因大小或数量被拒绝的附件；上传错误带请求 ID，跨域只额外暴露该响应头。`server/modules/assets/` 保留 C137 图片准备与压缩，`server/index.ts` 将受保护路由的 JSON/form 解析放到鉴权后。原有合法 Origin、600 秒预检和 API no-store 保持；不缓存鉴权结果。保留 API Key/MCP token 常量时间比较。不新增周期任务。
- 验证：前端 1,348 项通过；后端复跑 1,265 项通过、1 项因 C137 无内置 CLI 跳过。首轮并发编辑续跑用例失败，单独复测 8 项通过，低并发后端全量复跑无失败。类型检查、lint 和前后端构建通过；本机 Codex 0.166.0 的协议定义确认 `serviceTier`、`expectedTurnId` 和 plan 通知。没有运行浏览器自动化或调用收费模型。
- 回退：源码参考升级前标签和以上兼容边界。私有 `cloudcli/operations/upgrade-v1.37.10/before/` 存 SQLite 在线备份（`quick_check` 通过）及旧网页入口文件。将来部署前再备份当时的运行数据库。运行版回退恢复上一版网页、后端产物，按维护窗口重启；旧版可忽略新增的置顶表，不自动回写旧数据库覆盖新版会话。此轮只升级源码，前后端发布和 NAS 重启另行确认。

## 2026-11-02 永久删除对话时清理图片归档副本

- 老大要求删除对话时同时删除此前新增的归档副本。NAS 实际目录为 `/vol1/1000/appdata/cloudcli/cloudcli/codex-context-images/`，`~/.cloudcli/codex-context-images` 是同一位置；`catalogs/<SHA256-session-id>.json` 为会话目录，图片文件按内容哈希命名。共享源码仍从本机数据库路径推导目录，不硬编码 NAS 路径。
- 所属路径：`server/modules/providers/services/codex-image-context.service.ts` 增加 `withCodexImageArchiveCleanup`，由 `sessions.service.ts` 永久删除流程及 Projects 的 `project-delete.service.ts` 批量永久删除流程使用，跨模块仅通过 Providers 公共入口。清理读取目标的数据库及旧目录引用，仅删除受管目录中严格匹配的文件，保留其他会话/归档会话及其他目录仍引用的哈希；目录中超出数据库快照的旧条目也纳入清理。`database/repositories/codex-context.db.ts` 提供其他会话的图片引用集合；会话索引删除后的既有外键级联移除图片元数据。
- 写入与整段永久删除串行，解决多选并发删除共享图时最后一份副本残留的问题；正在写入的其他会话引用及新提交的索引受保护。目标会话运行中拒绝永久删除，已有设置扫描先完成，新扫描在删除期间拒绝；清理后重算容量计数。读取其他目录失败或文件清理失败返回错误，不继续删除目标的原始历史或索引，支持重试；不把失败冒充成功。没有新增接口、外部服务调用或周期任务。
- 语义：可恢复归档保留关联文件；永久删除对话或项目时执行关联清理。共享附件原图、Codex 原生历史及 WebP 全局缓存不因本清理器被全盘删除；原生历史仍由原来的永久删除流程按用户选项处理。不自动批量清理过去已经删除的会话所遗留的未知孤儿目录。
- 验证及发布：私有 `cloudcli/operations/image-cleanup-20261102/` 保留模拟测试、类型检查、lint、构建和精确候选收据；无真实模型调用或浏览器自动化。源码及候选准备完成不等于 NAS 已生效，维护操作等待活动会话结束后才切换并重启本服务，状态读 `restart-result.json`。源码不自动提交或推送。
- 回退：空闲时恢复本次记录的旧后端产物并重启 CloudCLI。已经按永久删除请求移除的独占副本不会因代码回退重建；仍有原生历史时可按哈希恢复指定图片，永久删除过原始历史则遵循原有不可恢复语义。不得通过恢复整库覆盖新增聊天，其他电脑需要同步、构建并重启各自后端。

## 2026-11-02 问题截图只保留本轮，避免图片归档阻断对话

- 根因已由原生记录核实：“地图攻略”12:59:37 及 13:10:35、13:11:34 的轮次均以 `CODEX_IMAGE_CACHE_FULL / 507` 失败。全局原图归档 1161 个文件、约 511.4 MiB，触及 512 MiB 程序限额，并非数据盘空间不足。此前 WebP 只压缩发送副本，原图先归档；默认保留 3 张历史图并注入目录，归档未回收会持续增长。旧历史读取还遗漏 `task_complete.error`，刷新后像没有回复。
- 用户确认问题截图不应持续进入模型上下文，并拒绝靠提高归档上限解决。所属路径 `server/modules/providers/services/codex-image-context.service.ts`、`.env.example`：新会话默认近期历史图为 0。本轮用户图、必要工具图及显式指定的参考图继续保留，下一轮默认移除过期图片；不为这类临时截图新增原图副本、不自动注入图片目录。打开图片设置只建立哈希/大小等元数据；显式勾选旧图时优先读已有归档，否则按哈希从当前及保留分段的原生历史恢复，只读原历史、按需发送，不依赖归档剩余额度。
- `server/shared/types.ts` 明确图片元数据的 path 可以尚未物化；原始字节继续在原生历史/附件，当前发送仍沿用公共 WebP，PNG 无损、JPEG 既有质量设置不变。共享默认不含 NAS 路径。归档总额仍 512 MiB；启用近期历史图归档的旧设置仍受限，其他会话自定义值不静默覆盖。既有归档包含旧引用，本次不删除；可重建 WebP 缓存继续使用既有容量淘汰，不新增周期任务。
- `server/modules/providers/list/codex/codex-sessions.provider.ts` 补读原生轮次结束错误，提供稳定错误 ID 和满额提示，剔除私有代理 URL；刷新后仍能看到失败原因，不把失败视为成功。
- 验证：定向后端测试 30 项通过，覆盖满归档、本轮截图 WebP、下一轮旧图移除、无目录注入、元数据索引不落原图、从原历史读回显式参考图、原历史字节不变，以及终态错误恢复。类型检查、lint（既有告警，无错误）及后端构建通过；使用模拟上游，不调用收费模型，无浏览器自动化。
- NAS 发布准备：私有 `cloudcli/operations/transient-images-20261102/` 记录精确候选/旧文件 SHA 和会话策略备份，仅切换上述两个后端编译文件；维护程序等待所有活动轮次结束再重启 `cloudcli-backend.service`。地图攻略和 CloudCLI 修复会话的近期历史图设为 0、保留已有显式选择。真实发布/健康状态以 `restart-result.json` 为准，准备完成不等于运行实例已生效。前端无需重发、官方升级仍暂停、不自动补发失败消息。
- NAS 已生效：2026-11-02 13:29:37，在活动会话为 0 后完成重启，PID 从 1338328 变为 2410143；13:29:40 健康检查通过。两个编译文件与候选 SHA 一致，运行状态接口 200、未鉴权 401；两会话图片策略均为 0，图片设置元数据读取分别返回 19/159 项且状态 200，没有因原图归档满额而失败。归档额度未提高，未中断活动任务；真实模型对话和页面交互仍由用户验收。
- 回退：只恢复维护记录中的两个旧编译文件，空闲时重启本服务；按需恢复这两个会话先前的 policy。不得恢复整库覆盖新增聊天，不删除原生历史或已有归档，不提高限额掩盖问题。源码未自动提交或推送；Mac/Windows 需要同步后端源码、构建并重启，旧会话需自行将近期数量设为 0。

## 2026-10-31 subAgent 面板进入时校准列表

- 老大反馈地图攻略新任务在插件里未显示，整页刷新后恢复。本机及 NAS 公网鉴权接口均已返回 `route_coverage_review`、`karelia_route_trace` 的原生记录；两者原生完成时间为 23:43:38，后续 `iberian_registration` 返回运行中。接口为 `Cache-Control: no-store`；日志显示当时插件请求成功，但没有保存历史响应正文，不能据此证明当时浏览器渲染状态或把聊天旧卡片的 running 视为原生任务仍在执行。
- 查明的刷新缺口：原先只有“面板打开且已选中任务”才唤醒同步，直接进入未选中任务的面板仍等待原有轮询。所属路径 `src/modules/codex-agents/context/CodexAgentsContext.tsx`，调整为进入面板即校准，继续使用现有单请求调度、失败退避及 5/20/60 秒节奏；没有新增定时器、跨标签数据广播或模型调用。
- 来源：本地修复，无上游合并，官方 1.37.7 升级按用户要求暂停，版本及官方基线保持 1.37.6。只需更新前端/standalone 插件 UI，不需重启后端或正在执行的 Codex。完整历史仍默认折叠，原生已结束任务在已结束分组；聊天卡片状态与插件状态不是同一条同步链路，此次未改聊天卡片。
- 回退：恢复上述 effect 的已选中任务条件并重新发布前端；不回退原生会话、插件清除标记或 Service Worker 修复。源码提交、测试和发布状态以本次交付记录为准。

## 2026-10-31 Service Worker 的 opaque CSS 缓存修复

- 老大在普通 Chrome 确认 `index-CllGA6Hw.css` 的 FetchEvent 报错：旧缓存的 opaque 响应不能满足当前 CORS 请求。公网 CSS 实测 200、`text/css`、允许 `https://agent.mrtreasure.cc` 的 CORS，且 SHA-256 与已发布文件一致，不是缺文件或应关闭 CORS。
- 所属路径：`public/sw.js`。资源缓存版本独立于品牌图标版本升级为 `readable-assets-v2`；只从当前缓存查找资源，激活后移除本应用旧缓存。缓存读取时验证可读响应类型、200 状态及 CSS/JS MIME；opaque、HTTP 错误和伪装成资源的 HTML 不入缓存，已有无效项删除后保留原请求权限和模式联网重取。缓存不可用/额度不足不阻断正常网络加载。
- 保留：PWA 安装、离线提示、推送通知、GET 资源缓存和 API/非 GET 绕过规则；不清 localStorage、会话、账户或其他应用缓存。品牌生成器继续更新原有 `CACHE_NAME`，不会抹掉独立的资源缓存策略版本。
- 验证：语法和差异检查，以及私有操作目录内九项无浏览器回归，覆盖 opaque→CORS、有效 CSS 命中、HTML MIME、HTTP 错误、no-cors 图片、CacheStorage/写入失败、旧缓存升级和 API/非 GET 边界。未运行浏览器自动化或截图。只发布当前前端的 Service Worker，保留正在使用的 HTML 与 JS/CSS 哈希，不重建其他未确认页面、不重启后端。
- 已发布：`c137-agent-static` 版本 `9a7d9f55-7884-402d-b5f7-9361f53a78c9`，只上传变更的 `/sw.js`。原发布器入口/PWA/鉴权检查通过；公网 `/sw.js` 返回 200 且 SHA-256 与新源码一致，原入口 HTML 哈希不变。浏览器由老大强制刷新后手动验收。
- 来源：本地修复，无上游 PR 合并。发布前后哈希、边缘检查和实际部署状态见 NAS 私有 `cloudflare-sites/operations/cloudcli-css-20261031/`。回退需整体恢复 worker 策略并使用一个新的缓存版本发布；不要重新启用已知受污染的旧缓存，也不删除登录数据。没有后端协议、服务依赖或部署关系变化。

## 2026-10-30 内存排查与元数据读取优化

- 已区分三种口径：Node 的 RSS/堆/原生缓冲区、Codex 和插件等子进程，以及 cgroup 归属的文件与内核缓存。排查时服务组约 4.45 GiB，其中匿名内存约 1.06 GiB、文件缓存约 2.66 GiB、可回收 slab 约 0.59 GiB；所有进程 PSS 合计约 1.10 GiB。Node 的 `/status` 报告堆已用约 82 MiB，不能把整组占用认作历史缓存或内存泄漏。系统当时仍可用约 9.4 GiB，PSI 接近零。
- 代码归属：`server/shared/utils.ts` 的 `readLinesBackwards` 为 Claude 标题同步与所有原生 JSONL 额度查询共用分块倒序读取；`claude-session-synchronizer.provider.ts` 保持最新值及 `custom-title > ai-title > last-prompt` 优先级；`provider-token-usage.service.ts` 保留普通 4 MiB 尾部快路径，找不到真实用量时逐行倒查，不再用整份 `readFile` 回退。忽略 sidechain 和零用量合成行后继续找主会话用量。内存仍与最长一行相关，并非任意巨型单行的固定内存保证。
- 来源：参考官方仓库 **尚未合并** 的 [PR #1178](https://github.com/siteboon/claudecodeui/pull/1178)，按本分支实现适配，未合并整条 PR，也未推进官方基线。倒序读取按字节保存跨块 UTF-8 片段，每行只拼接一次，避免长 Base64 行反复复制；I/O 错误交由调用方处理。[#1214](https://github.com/siteboon/claudecodeui/issues/1214) 记录额度整文件读取的问题；旧 [#262](https://github.com/siteboon/claudecodeui/issues/262) 与仍开放的 [#1099](https://github.com/siteboon/claudecodeui/issues/1099) 分别记录大历史和图片 Base64 问题，不代表这些旧版本问题都仍存在于本分支。
- 回放生命周期：`chat-run-registry.service.ts` 在连续回合替换时取消旧回合保留定时器并立即清空旧事件，避免旧闭包再持有最多 5000 条工具结果五分钟。正在运行的回放、最近完成且尚未替换的回合、后台任务保留门控和连接继承不变；没有缩小回放窗口或修改前端协议。
- 诊断：`commands.routes.ts` 的受鉴权 `/status` 增加 `externalMb` 和 `arrayBuffersMb`，后续无需向生产进程注入调试器即可读取原生缓冲区指标。`arrayBuffers` 包含于 `external`，不能重复相加。此次临时 inspector 脚本使用不兼容的动态导入造成未处理异常，systemd 自动重启一次；已关闭调试端口，后续只用隔离实例和现有鉴权接口验证。
- 主机异常：多个诊断进程在读同一个孤立 `runc` 的 `/proc/<pid>/cmdline` 时等待 `__access_remote_vm`；runc 自身在 `do_exit/acct_collect`，不是 CloudCLI 缓存。内存盘点使用 `/proc/*/status`、cgroup 和指定进程 `smaps_rollup`；不要全机扫描 cmdline、调用宽泛 `ps/pgrep/pkill` 或把读取包装进 Promise 超时后任其挂住。不为处理它重启 Docker/NAS，也不把发送 SIGKILL 当作确认回收。
- 运维动作：只对已有大型原生历史执行一次 `POSIX_FADV_DONTNEED`，保留文件字节和 inode；回收 227.5 MiB 驻留干净页，没有删除/改写历史、全局 drop_caches、周期清缓存或新定时业务。文件缓存会随实际读取重新建立，本次不以清零 Linux 缓存作为目标。
- 检查与发布证据位于 NAS 私有 `operations/memory-20261030/`：已有定向测试、上游边界用例的适配验证、类型/lint/后端构建、隔离 HOME/数据库的健康与鉴权验证、64 MiB 合成历史的旧新峰值 RSS 对比，以及带文件哈希守卫的空闲发布计划与 `restart-result.json`。**生产生效状态以该结果文件为准**，不能把候选构建当作已经加载。无真实模型请求、原生历史迁移或数据库 schema 变化。老大已确认提交并推送本次代码；架构审查结论为服务调用、接口协议、依赖和部署位置均不变，因此不重画拓扑；真实提交 SHA 在提交完成后记录到本次私有发布报告。
- 回退：成组恢复倒序工具、标题/用量消费者、回放定时器生命周期及诊断字段后重新构建；发布失败按记录的精确文件恢复并确认原服务健康。没有删除历史、关闭功能、改变模型或扩大权限的回退前置要求。



## 2026-10-27 用户授权部署 1.37.6 与缓存修复

用户纠正并明确要求使用最新 1.37.6 加本次修复重启服务。已针对原生历史执行 POSIX_FADV_DONTNEED，回收当时约 1.05 GiB 文件缓存，未删除/改写历史。前端通过现有发布器上传 v2 Workers 静态资源、保留旧哈希和 R2 内容；正式 Agent 发布器已完成公开首页、PWA/深层路由、鉴权边界及 CDN 验证。额外独立 IPv4 HTTPS 复核出现传输超时，未重放发布，采用正式发布器的新回执并核对当前 fingerprint、HTML 与资源 SHA 一致。

后端以冻结锁在独立 `runtime.next-20261027-215155` 打包，通过隔离 HOME/数据库启动、1.37.6 健康检查和修复模块哈希核对。既有用户数据库在线备份，旧运行目录已保留在 `runtime.previous-20261027-215155`。切换由独立 systemd 用户服务执行，避免被目标服务的 control-group 终止；用户已授权中断当前运行任务。

**切换已于北京时间 2026-10-27 22:02 验证成功。** 本机 `/vol1/1000/appdata/cloudcli/operations/release-1376-20261027-215155/result.json` 为 `status=healthy`、`version=1.37.6`、PID 136749，各检查通过：新 PID、已有账户与登录、匿名 401、zstd、编译修复模块和原生历史 inode/大小。重启后当时可用内存增加约 1.72 GiB；重新读取大历史仍有解析峰值与文件缓存，128 MiB 历史缓存预算不等于进程 RSS 上限。失败回退方案保留目录与旧前端入口，不自动覆盖数据库。此为一次性部署任务，没有新增周期调度。

## 2026-10-27 升级后侧栏更新误报修复

- 原因：`useVersionCheck` 只拿浏览器构建时版本比较官方版本，且同源 `/health` 在静态前端域名不指向 NAS。长时间打开的旧页面不能识别已经升级的后端；版本只要不相等就提示重启也会误报。
- 本地修复，无上游 PR：`src/shared/api.ts` 集中定义公开健康接口与 GitHub 发布查询；健康请求遵循本机 `VITE_API_ORIGIN`，禁止缓存，两个公开查询都不附带 CloudCLI JWT。`useVersionCheck` 同时读取前端、后端与官方版本，按已安装组件的较新版本判断是否需要下载；仅后端比前端旧时显示重启提示。复用 `useAdaptivePolling`，可见时每 5 分钟、隐藏时每 15 分钟，恢复可见/在线时重新核实，不重叠，15 秒超时、卸载取消。真实更新和发布说明入口继续保留，没有调用官方自动更新命令。
- 验证：131 个前端测试文件、983 项通过；TS7 类型检查、lint 通过；直接 TLS 健康接口返回 1.37.6、正确 CORS 和 no-store。覆盖旧浏览器/新后端、真正新版本、旧后端需重启、运行中升级后清除提示、等待健康结果、HTTP 错误、取消和分离域名凭据隔离。发布记录在本机 `operations/version-notice-20261027/`，只发布前端，无后端重启；生效与公开边缘状态以该目录的 `result.json` 为准。
- 回退依赖：一起回退 hook、集中 API 定义及对应测试；轮询工具仅补消费者注释。可恢复此次备份 HTML，保留新旧哈希资源；不改数据库、原生历史、模型参数或请求压缩。本次只确认大历史的会话元数据，没有代用户删除会话。


## 2026-10-27 官方 v1.37.6 升级与历史图片、缓存修复

- 官方来源：[v1.37.6](https://github.com/siteboon/claudecodeui/releases/tag/v1.37.6)，提交 `c17c2f6d5f7e1e1d47fe37144ce0b2030002e331`；通过普通 merge 保留官方祖先关系，升级前未提交的源码已先保存在 `2dd64b5e`。原 `nas`、`nas-clean-v1.37.5` 不改写。
- 用户确认：采用官方连续输入追加合并为同一条排队消息；继续保留“立即发送”的原生 `turn/steer`、Fast 参数、附件、状态订阅和未知执行结果不自动重发。`useChatComposerState`、`chatDrafts`、scheduled dispatcher 进行兼容适配，保留原有可见性轮询、请求合并、账户切换隔离和草稿确认写入。不是多条 FIFO。
- TypeScript 7 / pnpm、C137 品牌与头像、字号、隐藏文件及依赖过滤、跨项目文件访问、Fast/Todo/原生插入、本机模型和仅自定义模型偏好、部署脚本与当前未提交改动继续保留。官方新增 CLI 状态使用本机 Codex 入口；明确显示由原安装方式升级，不虚报依赖内置 CLI，不新增第二套 Codex。
- 缓存：`server/modules/providers/services/session-history-cache.service.ts` 按规范化结果估计堆成本，总预算 128 MiB、至多 8 会话、5 分钟闲置释放；最新大条目也受预算约束，超限照常返回但不常驻。文件身份变化和 runtime invalidate 对在途加载进行隔离，防止旧结果重新污染缓存。
- 图片与读取：`codex-history-reader.service.ts` 在流式阶段跳过 GUI 不使用的压缩上下文快照和工具图片 Base64；普通文字、调用 ID、用户图片与 fork 字节边界保留。`codex-history-images.service.ts` 对 GUI 可见的历史内嵌图片按原始字节 SHA-256 去重到受鉴权 assets，并保留原图；写盘失败回退原内嵌预览。`codex-image-context.service.ts` 合并同一文件的并发详情扫描，未变化文件不反复扫描，仍检查仅出现在旧快照中的图片。
- 限制与实测：此次修复 CloudCLI 的读取、缓存和 GUI 传输；Codex 自己记录的历史图片及 `replacement_history` 仍在原生 JSONL 中。未压缩、截断、覆盖正在使用的 1 GiB 历史；未修改模型上下文和付费 API，未改变现有请求压缩策略。详细同一冻结历史的消息等价、耗时和内存数据见 [升级与内存报告](upstream-1376-memory.md)。不能将缓存预算当作进程 RSS 限制，也不能声称已使峰值 RSS 显著下降。
- 回退：源码与部署分别回退；有新会话数据时禁止因代码回退直接恢复旧数据库。图片本地引用依赖 assets 文件，与提供鉴权的已有 assets 路由共同保留；原生历史始终可重建 GUI 引用。完整退回 1.37.5 还会撤销官方新增功能，应按升级前标签/发布产物操作，不能只覆盖共享的 composer 或 provider 文件。
- 状态：源码、测试和构建状态见报告；随后按用户授权完成前端发布及后端 1.37.6 切换，结果见上节及独立部署回执。真实浏览器交互由用户手工验收，未运行浏览器自动化或调用收费模型。


## 2026-10-25 浏览器到后端请求与传输优化

本地修复（无上游 PR），范围为 CORS 预检缓存、自适应状态/排队草稿同步、在途查询合并、隐藏页面历史刷新合并，以及 NAS JSON gzip 和去 query 的字节日志。未改 CloudCLI → CPA 压缩、模型、上下文、权限或历史；所属路径、实测与推算、发布/安全重启状态及成组回退依赖见 [浏览器到后端流量报告](browser-backend-traffic.md)。用户本次授权验证、NAS 部署及推送；真实浏览器交互仍由用户验收。其他 Agent 的未提交源码保留，发布从隔离构建输入执行。

## 待实施方案：Codex 子 Agent 监控与管理（2026-10-24）

社区候选、源码核对依据、推荐路线及验收/回退要求保存在 [Codex 子 Agent 监控与管理方案](codex-agent-monitor-plan.md)。候选包括 NAS 独立只读看板 Codex Fleet Monitor，以及参考 a0s/agent-monitor 为现有 CloudCLI Agent Monitor 增加 Codex 适配。当前仅按用户要求保存方案，未安装工具、修改插件或发布服务；完整控制需验证 CloudCLI 独立 app-server 的线程操作能力，不能把监控能力当作可停止能力。

## 2026-10-25 对话文件下载入口发布修复

- 目的：修复下载入口只在工作区、未包含在发布前端的问题。项目内文件链接右侧常驻“下载”按钮；ZIP 等浏览器无法预览的已识别二进制文件点击名称也直接下载，文本、图片、PDF 和支持的音视频继续打开既有编辑器/预览，目录仍打开文件树，外部网站链接保持浏览器跳转。
- 所属路径：`src/modules/chat/transcript/{Markdown,WorkspaceFileLink}.tsx` 复用 `MarkdownWorkspaceContext` 和 `api.readFileBlob`；`src/shared/utils.ts` 集中既有文件格式/预览能力判断，编辑器消费者同步引用，避免聊天和编辑器判断漂移；`src/modules/i18n/locales/{en,zh-CN,zh-TW}/chat.json` 提供下载、等待和错误文案；回归在 `src/modules/chat/tests/fileReferenceLinks.test.tsx`。
- 安全与行为：下载读取原始字节，移除编辑器行列号，解码中文/空格文件名；携带既有 Authorization，请求 URL 不放 token，不把私人文件上传 Cloudflare。保留工作区访问规则、等待状态、重复点击保护、错误重试及延后释放的对象 URL；按钮只在项目上下文内显示，不自动将目录打包，也不把浏览器触发保存当作磁盘写入已完成。
- 来源：本地功能修复，用户以 40 MB 素材包缺失下载按钮说明问题；未合并上游 PR，未新增后端端点或权限规则。
- 验证与发布：前端 121 文件 / 869 项测试、类型检查、lint 通过；使用已有 NAS 发布器发布前端，不重启后端。现有本机文件 API 用含中文/空格名称的模拟 ZIP 验证原始字节一致、Cache-Control no-store、未鉴权 401；临时文件已删除，不调用模型，不运行浏览器自动化。
- 回退：成组恢复 Markdown 链接组件、共享格式判断及其编辑器消费者、语言文案和测试，并重新构建/发布前端；旧哈希资源保留。无数据库、模型配置或历史文件迁移。

## 2026-10-23 Codex GUI 提问恢复

- 目的：修复“陆战地图”“科技树研发”等 Codex 普通对话缺少可点击选项的问题。此前未开启本机 CLI 0.162.0 的 `default_mode_request_user_input`，且 app-server runtime 未处理 `item/tool/requestUserInput`。
- 所属路径：`server/modules/providers/list/codex/codex-app-server.runtime.ts` 为新建/恢复线程合并提问开关，保留图片上下文配置；请求复用 `AskUserQuestion` 面板，将按问题正文提交的答案映射回原生问题 ID。待答问题按会话隔离，刷新可恢复；回答、跳过、终止时撤销面板并释放原生请求。`src/modules/chat/tools/InteractiveRenderers/AskUserQuestionPanel.tsx` 根据 provider 显示名称。回归位于 providers 的 `codex-app-server.runtime.test.ts` 与 chat 的 `AskUserQuestionPanel.test.tsx`。
- 来源：本地缺陷修复，协议通过本机 `codex app-server generate-ts --experimental` 与 `codex features list` 核对；未合并上游 PR。模型仍自行决定何时调用提问工具，既有纯文本回复不会自动转换为待答按钮。
- 回退依赖：整体回退 runtime 请求处理和开关即可；面板、测试可同时回退。未修改 CLI 全局配置、模型目录、权限模式、数据库或历史 rollout；SDK 显式回退模式不提供这条 app-server 交互链路。构建不等于线上生效，后端需在没有活动任务时重启；前端名称修正需随下次正常发布生效。

保留项与后续官方升级策略的待确认方案见 [同步策略](upstream-sync-policy.md)。确认前不改变现有分支和升级流程。

## 官方基线与历史

- 本分支 `nas-clean-v1.37.5` 直接建立在官方 `v1.37.5`（`0ce5630f46c283653359820870df1afd67cb1cf5`）之上。
- 原 `nas` 的 `2ef0d625` 保留完整旧功能及升级合并历史，作为回退参考；此前官方基线为 `v1.37.4`（`7c3049fe8e157f12b7add3e496d8d2fe6fa5c014`）。本分支没有继承旧 NAS 功能提交。
- 产品功能仅保留 Fast、实时 Todo、基础输入快捷键、界面与文件名字号、仪表盘、上下文百分比及压缩阈值布局，以及隐藏文件展示/多语言依赖过滤、C137 Logo、原用户头像和侧栏推广入口精简。重叠功能优先使用官方实现；消息排队在官方单条持久草稿上补齐发送/实时订阅修复，并按用户后续要求恢复 Codex 原生插入。命令列表、模型目录、认证和工具卡片仍采用官方实现。
- 旧 FIFO 多条队列、原生命令定制/隐藏、品牌/头像设置、额外技能描述截断、Task Queue MCP/其他本地插件不移入本分支。

## 构建及 NAS 部署适配

目的：保留同源开发与 NAS API/CDN 分离部署的能力，不在通用运行默认值中写入本机路径或凭据。

路径：`deploy/`、`vite.config.js`、`src/shared/api.ts`、`src/shared/utils.ts`、WebSocket/终端/插件传输，`server/index.ts` 的显式 CORS 和自动化 API key 作用域；`package.json`、pnpm 锁、TypeScript 配置；模块规范和变更记录脚本。

来源：原 NAS 部署适配，重建于官方 1.37.5。保留 pnpm 12.3.4、TypeScript 7 和 Codex SDK 0.162.0；使用本机安装的 CLI，避免 SDK 再携带一套 CLI。SDK 版本用于 Fast 的 `service_tier` 支持。

回退：可单独回退本次部署适配提交，但之后依赖此 SDK/传输的功能需先回退。普通电脑复制 `.env.example` 到忽略的 `.env`，安装本机 CLI，执行 `pnpm install`、`pnpm dev`；不设置 `VITE_API_ORIGIN`/`VITE_STATIC_ASSET_BASE`。NAS 按 [部署说明](../../deploy/README.md) 发布。

## 验证与生效

本次仅整理源码和提交历史；验证结果见下表。构建不会自动发布前端或重启运行中的后端。部署状态、CLI 配置和数据库不随 Git 同步。

## 保留功能与依赖

| 功能 | 目的及所属路径 | 来源 | 回退依赖 |
| --- | --- | --- | --- |
| Fast | 每个 Codex 会话独立保存开关，模型菜单顶部切换、开启时黄色闪电；`useCodexFastState.ts`、`ComposerModelMenu.tsx`、`useChatComposerState.ts`、`provider-session-settings.service.ts`、`sessions.db.ts`、数据库迁移与两个 Codex runtime | NAS 原 `642b476b`、`19474bd7`、`59c632fb`、`7a79aa69` 的必要部分 | UI/API/持久化和请求参数应一起回退；保留已增加的 `codex_fast` 列无害。排队和定时发送保留点击时的开关快照。CPA 总开关、额度、认证和模型配置没有改动。 |
| 实时 Todo | `codex-app-server.runtime.ts` 接收独立 `turn/plan/updated`，经 `codex-sessions.provider.ts` 的 TodoWrite 映射和 `useSessionStore.ts` 同 ID 原位更新，使用官方 `TodoList.tsx`/`TodoListContent.tsx` | 原 NAS `e5c0b2ec`；必要的 app-server 管理/审批桥接来自上游 PR [#1526](https://github.com/siteboon/claudecodeui/pull/1526)，仅取 FIFO 之前的运行时实现并裁剪历史接口 | 实时计划依赖 app-server；如删除该运行时，应先移除计划通知接收及设置入口。旧 SDK boolean 清单仍可渲染。写入操作完成不等于所有步骤完成，中断不强制完成。 |
| 基础快捷键 | 原生 textarea 的 Ctrl+K 删除至行尾、Ctrl+U 删除至行首（有选区时只删选区）；保留原生 Home/End、移动、撤销及 IME；`useChatComposerState.ts`、`CommandPalette.tsx` | 原 NAS `e5c0b2ec` 的编辑部分 | Composer 同时含 Fast 选项，单项回退需只移除键盘处理相关片段，避免覆盖其他保留功能。没有引入 CodeMirror 输入框。 |
| 字号 | 界面与文件名字号独立持久化、默认 16px；`useFontSizes.ts`、`App.tsx`、外观设置、文件树、编辑器文件名头部、`UiPreferencesContext.tsx` | 原 NAS `c53be685` | 回退 CSS token 的消费者后移除 hook 和设置；保留旧偏好数据不会影响官方默认值。修改其他外观开关时仍保留字号偏好。 |
| 仪表盘 | 独立插件 `local-plugins/cloudcli-host-dashboard/`，仅选中且页面可见时请求 CPU、内存、磁盘；Linux 使用可用内存口径，macOS 仅读启动盘且长路径省略 | 原 NAS `fcbf0846`、`ebfbce53`、`cc383f76`、`d4d35ba7` 的仪表盘部分 | 与核心功能独立，可禁用/移除该插件。没有引入 task-queue-mcp、项目统计、任务队列或定时提示插件。 |
| 隐藏文件与依赖过滤 | 默认展示隐藏配置，不套用完整 gitignore；排除版本控制、Node/Java/Go/Python/Rust/.NET 依赖及构建/缓存目录；`server/modules/file-tree/file-tree.service.ts`、`src/shared/api.ts` 及对应测试 | 原 NAS `5c76762e`，本次恢复 | 前端查询参数与后端过滤需成组回退；配置父目录、普通 `pkg`/`bin`/`packages` 源码保留；不删除磁盘数据。 |
| 上下文布局 | 底部只显示百分比；详情使用 K 缩写，设定/实际两行、可滚动、压缩阈值刻度；`TokenUsageSummary.tsx`、`CommandResultModal.tsx`、共享 context 工具/类型、`codex-context-limits.service.ts`、token usage/history 服务 | 原 NAS 上下文显示系列修改，重新应用于官方 1.37.5 | 前端与元数据读取一起回退。共享 Composer 和 session 服务不能整文件覆盖其他保留项。只展示压缩，不展示摘要、不添加压缩执行入口；不修改本机 CLI 阈值。 |

## 明确使用官方实现的部分

- 官方 1.37.5 的发送、后台任务确认及单条 `session_drafts` 持久排队结构保留；队列分发、草稿竞态与实时订阅已修复，另恢复 `turn/steer` 插入，不移入旧 NAS FIFO 表/队列。
- 命令菜单、模型目录、技能描述、Question 卡片、loading/会话活跃状态、注册/登录按官方实现；Logo、静态用户头像与侧栏推广入口保留 NAS 外观定制。原来隐藏的 `/help`、`/model` 等命令不再由 NAS 定制过滤。
- Codex 历史、分页、文件缓存及引用式 fork 历史继续使用官方 JSONL 读取；没有新增 app-server 历史端点。官方 fork 客户端只适配本机 CLI 入口，不改为共享长连接 fork。2026-10-27 起 GUI 历史读取额外使用下述流式投影和严格预算缓存，不改写原生 rollout。
- NAS 分离部署仅额外保留 URL/CORS、自动化 API key 作用域和根工作空间路径的必要适配。普通电脑默认同源；部署脚本中的域名、路径和密码本配置不自动应用于其他电脑。
- 未改动 `.env`、密码本、用户数据库、Codex/Claude 配置、已安装插件和系统服务；旧功能对应的数据库表/偏好数据也未删除。

## 实时 Todo 的恢复边界

本次只接通实时协议，不注入列计划的提示词，不从普通进度文字猜测 Todo。没有计划通知时不创建清单。每轮 ID 固定为 `codex-plan:<threadId>:<turnId>`，跨会话隔离，非法步骤只记诊断。终止后的更新被忽略。

计划通知不新增持久化。现有 WebSocket 事件缓冲可在有效期内支持重连回放，但整页刷新、后端重启或缓冲过期后不能保证恢复该卡片；正常聊天历史仍按官方读取。详见 [运行时说明](../codex-app-server-rollout.md)。

## 回退和后续升级

精简分支仅包含官方基线之后的整理提交，可整体 `git revert <精简提交 SHA>` 回到官方源码。单项回退按上表处理共享文件依赖；完整路径由 [文件索引](file-index.md) 记录。原 `nas` 分支及 `2ef0d625` 不被改写，需要旧功能时切回该分支；不要对远端 `nas` 强推覆盖。

后续升级先比较 `docs/nas/upstream-base.txt` 的官方基线，逐项审核保留项。无功能冲突且行为等价时优先复用官方实现；保留项与官方主分支/发布版本存在功能冲突时，必须先说明差异、影响及可选方案，由用户确认取舍，再合入和发布。未确认期间可以继续处理不受影响的升级工作。最终决定、理由、涉及路径和回退依赖记录在本指南。确认升级完成后再更新基线。提交钩子先检查暂存源码，再重新生成提交记录与文件索引，避免带入旧 NAS 的反复修订历史。

运行实例生效需要单独发布前端并重启后端。插件变更需独立构建/发布插件；切换源代码、创建提交或完成构建均不等于运行实例已更新。


## 2026-10-19 验证结果

| 命令 | 结果 |
| --- | --- |
| `pnpm run test:client` | 118 个文件、825 项测试通过，0 失败 |
| `pnpm test` | 828 项：827 通过、0 失败、1 跳过；跳过的是官方真实 fork 集成测试，前置检测依赖已排除的项目内置 `@openai/codex` CLI。实际运行使用各主机自己的 CLI；本次未声称验证了真实模型/完整 fork 联调。 |
| `pnpm run typecheck` | 前后端通过 |
| `pnpm run build` | 前后端构建通过；Vite 保留大包体积提示 |
| `pnpm run lint` | 退出码 0，无错误，存在官方及 React 规则警告 |
| 仪表盘目录 `pnpm run test` / `pnpm run build` | 4 项指标测试通过，类型检查及独立前后端构建通过 |
| Fast 定向验证 | 16 项通过，包括顶部开关/黄色闪电、会话隔离、加载/保存竞态，以及官方排队消息的参数快照 |

审查同时确认官方发送/后台任务对话框、命令/模型目录、认证、Question/Todo 渲染器和文件过滤模块未被旧 NAS 功能覆盖。只有 Todo 的协议适配/存储原位替换以及 app-server 必需审批字段有定制。

验证日志为本机 `/tmp/cloudcli-clean-{client,server,types,build,lint,fast-tests,dashboard-tests,dashboard-build}.log`，不纳入源码。没有访问公网首页、逐项探测 CDN、发布前端、推送分支或重启服务。源码与本机构建已完成，运行实例尚未应用精简分支。

### 发布脚本依赖及增量上传

部署检查发现发布器直接导入 `yaml`，精简依赖清单需要显式保留此开发依赖；已补齐以支持新电脑的干净安装。`deploy/publish-frontend.py` 将上次成功发布的本地目录交给 `deploy/publish-static.mjs`，先在本机比较资源内容，只为变更资源请求 R2。不会检测公网首页或逐个请求未变化的 CDN 文件。回退该部署修复时同时处理依赖清单和两个发布脚本；产品功能不受影响。

插件发布器只处理同时含 `package.json` 与 `manifest.json` 的源码目录，跳过切换分支后遗留的旧插件构建缓存；不会重新发布已移出分支的插件。

### 2026-10-19 精简分支发布

已重新构建并发布 NAS 前端、57 个变更静态资源，101 个未变化资源仅在本机比较后跳过，页面入口已原子替换并清理边缘入口缓存；仪表盘插件已单独构建发布，后端编译完成。未检测公网首页或遍历探测全部 CDN 资源。

后端通过独立的 systemd 用户任务重启（避免当前对话所在服务停止时中断重启），本机健康、1.37.5 版本、原账号初始化状态、登录、受保护 API 和 Fast 元数据检查结果写入 `/vol1/1000/appdata/cloudcli/operations/clean-1375-20261019-110757/result.json`，以其中 `status=healthy` 为实际激活成功依据。数据库、旧前端入口和仪表盘产物备份在同名的 `backups/before-clean-1375-20261019-110757` 目录。没有推送分支。


### 2026-10-19 恢复左上角原 Logo

按用户要求，在精简范围外额外保留原 C137 Logo：`src/assets/c137-logo.webp` 从旧 `nas` 分支复用，`src/modules/sidebar/SidebarHeader.tsx` 的共用 LogoBlock 用它替换默认对话气泡，覆盖桌面、移动端及 PWA 页头。来源为旧 NAS 资源；标题继续使用现有文案，没有恢复品牌设置、头像或其他侧栏定制。回退时将 SidebarHeader 的这一显示片段还原至官方并删除未被引用的图片即可，不依赖后端或数据库。前端重新发布后生效，无需重启后端。

验证：全量前端 118 个文件、825 项测试通过，前后端类型检查及该组件 lint 通过；生产构建确认原始 C137 图片未改变内容。前端已通过标准 NAS 发布器增量上传并原子更新入口，清理入口缓存。本次未重启后端。

## 2026-10-19 队列修复与恢复 Codex 原生插入

目的：修复排队保存/调度/实时接收链路，并恢复运行中输入的原生插入。一次“轮次”从用户发送到 AI 完整回复结束，期间可包含多次工具调用。

- Codex 运行中 Enter 或点击发送：上传附件并保存后，使用本机 Codex 的 `turn/steer`、`threadId`、`expectedTurnId` 向当前轮追加输入。由 Codex 安排在可处理输入的时机消费，不停止工具、不伪造完成、不启动第二轮。模型在纯推理期间何时处理输入由原生运行时决定。
- Codex 运行中 Shift+Enter：保存为官方单条排队消息，当前轮及其后台工作结束后发送。空闲时 Shift+Enter 仍换行。排队卡片增加“立即插入”/“立即发送”，其他 provider 不伪装支持原生插入。
- 保留官方单条队列语义：再次排队会更新该条消息，不承诺多条 FIFO。后台队列独立每秒扫描；某个长轮次不再阻塞其他会话的队列。
- 草稿保存检查 HTTP 状态、按 scope 串行并保护未确认写入；输入文字更新不再重发/清空服务端队列。后台新轮继承同用户的现有 WebSocket 订阅，序号继续递增，旧轮迟到事件被丢弃。
- 原生插入成功只生成一条用户实时回显，忽略 app-server 重复 userMessage 通知；沿用原 NAS 对历史时间回填的限定去重。轮次过期或明确拒绝保留排队消息；确认结果未知时在草稿 options 记录 `_cloudcliSteerOutcomeUnknown` 并阻止自动重发，用户核查对话后可编辑或删除。它是避免重复执行的保护，不是新的跨 Agent 队列。

所属路径：`server/index.ts`（调度器清理移至关闭流程）、`server/modules/scheduled-messages/`（独立队列扫描、原子领取、发送/插入端点）、`server/modules/user/`（文字更新保留队列）、`server/modules/providers/` 与 `server/shared/`（原生 steer 与轮次合同）、`server/modules/websocket/`（订阅继承与跨轮序号）；`src/shared/chatDrafts.ts`、`src/shared/api.ts`，`src/modules/chat/ChatInterface.tsx`、`composer/{ChatComposer,QueuedMessageCard}.tsx`、`hooks/useChatComposerState.ts`、`utils/sessionMessageReconciliation.ts`，中英繁体文案及对应测试。

来源：官方 v1.37.5 的单条持久排队；旧实现 `7bcc9ba2` / 上游 PR #1526 的原生 `turn/steer` 片段与 NAS `e7ee39b7` 去重修复。协议字段通过本机已安装 Codex 的 `app-server generate-json-schema` 核对；没有重新引入旧 FIFO 数据库、Task Queue MCP、额外提示词或模型/认证配置。

回退依赖：插入 UI、API、服务分发、provider runtime/共享合同应成组回退；草稿保存与队列调度/订阅修复可以独立保留。无需迁移数据库；回退前核查含 `_cloudcliSteerOutcomeUnknown` 的草稿，旧调度器不识别此保护标记。共享 Composer/runtime 文件同时包含 Fast/Todo 等保留项，不能整文件恢复旧版本。源码修复与本地构建不会自动更新运行实例，前端发布和后端重启均需另行执行。

验证结果：

| 命令 | 结果 |
| --- | --- |
| `pnpm run test:client` | 118 个文件、839 项全部通过 |
| `pnpm test` | 839 项，838 通过、1 项原有真实 fork 集成测试跳过、0 失败 |
| 队列定向复验 | 快照比较兼容调整后，21 项全部通过 |
| `pnpm run typecheck` | 前后端通过 |
| `pnpm run build` | 前后端构建通过，保留 Vite 大包提示 |
| `pnpm run lint` | 无错误，仍有仓库现有规则警告 |

覆盖草稿确认/失败/请求乱序/会话隔离、长任务不阻塞其他队列、一次领取、后台轮次订阅继承及旧事件隔离、原生 steer 轮次校验/附件/单条回显、拒绝及未知结果、Enter 插入与 Shift+Enter 排队。测试使用隔离数据库及模拟 Codex RPC，没有向真实模型提交任务，也未宣称已完成浏览器端真实会话联调。验证完成时尚未发布；后续已发布并重启，结果见下方发布记录。


## 2026-10-19 保留原头像与侧栏精简

目的：在已恢复 C137 Logo 的基础上，继续保留原 NAS 用户头像，隐藏“报告问题”“加入社区”和 GitHub Star。桌面、手机和折叠侧栏均移除这些入口；设置、版本信息和更新提示继续显示。

所属路径：`src/assets/user-avatar.jpg`（从旧 `nas` 复用）、`src/modules/chat/transcript/MessageComponent.tsx`（静态头像）；`src/modules/sidebar/SidebarHeader.tsx`（移除 GitHubStarBadge 挂载，避免 Star 计数请求）、`SidebarFooter.tsx` 与 `SidebarCollapsed.tsx`（移除报告/社区入口及未使用的图标和地址）。C137 Logo 继续使用 `src/assets/c137-logo.webp`。没有恢复品牌设置面板或修改账户配置。

来源：旧 `nas` 头像资源及用户明确要求保留的外观差异。回退只需恢复上述 UI 片段并移除不再引用的头像资源，勿覆盖消息插入、Fast 等其他保留修改；不依赖后端或数据库。源码修改须发布前端才能生效，本项无需后端重启。验证：全量前端 118 个文件、839 项测试通过；前后端类型检查通过；lint 无错误（保留既有警告）；前端构建通过（保留 Vite 大包提示）。后续已发布前端，结果见下方发布记录。


### 2026-10-19 消息队列、原生插入与外观发布完成

前端通过 NAS 发布器上传变更资源并原子切换入口，后端已由独立 systemd 任务重启。重启后本机健康、版本、账号登录、草稿 API、队列发送端点、Fast 元数据及未认证访问拒绝检查通过。未检测公网首页或逐个探测 CDN 文件，也未向真实模型发送验收任务。部署记录：`/vol1/1000/appdata/cloudcli/operations/queue-branding-20261019-114757/result.json`；发布前备份：`/vol1/1000/appdata/cloudcli/backups/before-queue-branding-20261019-114757`。本次整理提交记录该发布版本的源码，提交包含消息队列修复、Codex 原生插入与保留的外观调整。


### 应用显示名称

按用户要求，应用显示名称统一为“C137控制台”：各语言侧栏标题、登录/加载文案、版本行、空闲/项目浏览器标题、HTML 初始标题、Apple 安装名称和 PWA manifest 同步更新。会话打开时仍以会话标题作为浏览器标题；包名、上游项目引用、接口及认证配置不变。所属路径为 `src/modules/i18n/locales/*/{sidebar,common,auth}.json`、`src/modules/auth/{AuthLoadingScreen,AuthScreenLayout}.tsx`、`src/modules/sidebar/SidebarFooter.tsx`、`src/shared/utils.ts` 及标题测试、`index.html`、`public/manifest.json`。来源为用户 NAS 品牌要求，回退只恢复这些显示字符串，保留 C137 Logo/头像及消息链路修改；发布前端生效，不需要重启后端。

验证与发布：5 项标题测试、类型检查及 lint 通过；NAS 前端构建/增量发布完成，已核对本机页面入口和 manifest 名称为“C137控制台”，入口缓存已清理。此次只更新前端名称，后端沿用已健康重启的运行实例。


## 浏览器与安装图标统一为 C137

目的：修正只替换侧栏 Logo、favicon/PWA 仍显示官方图标的遗漏。`scripts/generate-brand-icons.mjs` 使用 `src/assets/c137-logo.webp` 和已有 sharp 生成多尺寸 PNG、包含 6 个分辨率的真实 ICO、Apple 安装图标和通知图标；同步 `index.html`、`public/manifest.json`、`public/sw.js`。版本文件名使用源图片内容哈希，绕过旧 favicon/CDN 缓存，服务工作线程同时更新缓存名称。旧固定路径 favicon/PNG 也替换为 C137，其他 provider 图标不变。

所属路径：生成脚本、`index.html`、`public/{favicon*,logo-*.png,manifest.json,sw.js}` 和 `public/icons/{c137-*.png,icon-*x*.png}`。来源为本分支原 C137 图片；调整图片后执行 `node scripts/generate-brand-icons.mjs` 并重新发布前端。回退时将图标文件与 HTML/manifest/SW 引用成组恢复，不涉及后端、账户和模型配置。浏览器采用版本化新地址；已安装 PWA 的桌面图标何时刷新由操作系统决定。

验证与发布：8 个 PWA 图标尺寸与 manifest 一致，ICO 内 6 个 PNG 帧尺寸及索引有效，Apple 180px 引用正确，生成脚本及 SW 语法检查通过。前端构建与发布完成，28 个变更资源发布、145 个未变化资源本机跳过，入口缓存已清理，本机入口及 manifest 新图标引用已确认。未检测公网首页、未逐个探测 CDN，未重启后端。


## 补充保留：隐藏文件展示与多语言依赖排除（源码已恢复）

用户补充确认此能力必须长期保留：默认展示隐藏文件/目录，同时排除 `.git`、`node_modules` 及 Java、Go、Python、Rust、C# 等语言的依赖库/缓存目录。应保留 `.env`、`.github`、`.agents`、`.vscode` 及包管理配置，避免按完整 gitignore 或通用名字误过滤正常源码。分语言示例及边界见 [同步策略](upstream-sync-policy.md#文件面板保留规则用户补充确认)。

来源：旧 `nas` 的 `5c76762e`；原所属路径 `server/modules/file-tree/file-tree.service.ts`、`src/shared/api.ts` 和对应测试。已从旧实现恢复默认浏览与分语言过滤：界面 `getFiles` 不再强制 `respectGitignore=true`，后端保留显式 gitignore 查询能力并排除依赖/缓存；隐藏 `.idea` 等配置可见，`.git` 文件（包括 worktree/submodule 指针）也不显示。已恢复对应后端用例，并在现有前端 API 测试中验证请求参数及 AbortSignal。回退时成组恢复默认浏览行为，不删除磁盘数据。若与官方文件浏览行为存在功能冲突，先由用户确认取舍。


### 本次恢复的目录规则

| 范围 | 默认排除 |
| --- | --- |
| 版本控制 / Node | `.git`、`.svn`、`.hg`、`node_modules`；`.yarn/cache`、`.yarn/unplugged` |
| 通用构建/缓存 | `dist`、`build`、`.next`、`.nuxt`、`.cache`、`.parcel-cache`、`coverage`、`.nyc_output` |
| Java | `target`、`.gradle`、`out`、`build`；`.m2/repository` |
| Go | `vendor`、`.gocache`、`.go-build`；`pkg/mod`、`pkg/sumdb`，普通 `pkg` 源码保留 |
| Python | `venv`、`.venv`、`.tox`、`.nox`、`__pycache__`、`.pytest_cache`、`.mypy_cache`、`.ruff_cache`、`__pypackages__`、`site-packages`、`.ipynb_checkpoints` |
| Rust | `target`；`.cargo/registry`、`.cargo/git`，保留 `.cargo/config.toml` |
| C# / .NET | `.vs`、`.nuget/packages`；有 `.csproj`、`.fsproj`、`.vbproj`、`.sln` 或 `.slnx` 的同级目录下排除 `bin`、`obj`、`packages`、`TestResults`；其他普通同名源码目录保留 |

验证：后端文件树定向 13 项、前端 API 定向 5 项通过；全量前端 118 个文件、840 项通过；全量后端 841 项，其中 840 通过、1 项原有真实 fork 集成测试跳过、0 失败。前后端类型检查、完整构建和 lint 通过；保留既有规则警告与 Vite 大包提示。没有新增前端单测文件，API 参数与取消信号回归补在现有 `src/shared/tests/readApiJson.test.ts`。此项尚未发布；源码提交和本地构建不等于当前运行实例已生效。最新图标修复之前已发布，本次不会重复发布或重启。


## 恢复本机自定义模型目录（使用官方配置）

- 2026-11-18 C137：`CLOUDCLI_CODEX_HIDDEN_MODEL_FAMILIES` 可在本机从 Codex 选择列表隐藏指定模型系列。`gpt-5.6` 匹配本身及 `gpt-5.6-` 开头的变体。Web、Android 和模型命令使用同一过滤结果；已有会话模型、推理能力、自定义记录、网关发现不变。默认项被隐藏时取首个可见项；若过滤会清空目录，则保留原列表。归属 `server/modules/providers/services/provider-models.service.ts`、`provider.routes.ts`、`server/modules/commands/commands.routes.ts`，无上游依赖。通过 NAS 用户服务环境启用；移除该变量并重启后端即可恢复列表，前端无需重新发布。

根因：旧 NAS 将 GPT-6.1 Sol 和 DeepSeek 写在 provider 的源码默认模型目录中。精简为官方实现后，这些硬编码随之移除，而本机 `provider_models` 自定义模型表为空、`CUSTOM_MODELS_ONLY` 未设置，界面只显示官方内置模型。这次恢复用户已有模型选择需求，使用官方自定义模型 API，不修改共享源码默认目录或 CLI/认证配置。

- Codex：新增自定义 `gpt-6.1-sol`，显示 GPT-6.1 Sol；推理档位 low/medium/high/xhigh/max，默认 medium。保留原有官方可选模型。
- Claude：新增原 NAS 的 `deepseek-v4-pro` / DeepSeek V4 Pro 与 `deepseek-flash` / DeepSeek Flash；推理档位 low/high/max，默认 high；打开官方“仅自定义模型”开关，目录默认 DeepSeek V4 Pro。
- 路径/来源：官方 `server/modules/providers/services/provider-models.service.ts`、`provider.routes.ts` 及本机 `provider_models`、`app_config`；旧 NAS 模型 ID/档位参考原 provider 目录。此次仅调整运行数据并记录维护说明，没有修改这些模块源码。
- 验证：本机认证 API 回读确认 GPT-6.1 Sol 可选、Claude 仅列出上述两个自定义模型；现有 provider-models 服务 25 项测试通过。未向真实模型发送验收请求，没有改变当前会话模型、CLI 模型配置或任何凭据。本机立即生效，已打开页面需刷新模型目录，不需要发布或重启。
- 操作前后目录与创建记录保存于 `/vol1/1000/appdata/cloudcli/operations/model-catalog-20261019-180446/`。回退通过官方模型管理删除本次新增记录、恢复此前的 custom-only 状态；删除前检查后续会话对这些模型的引用，不直接覆盖整库。

后续升级要核对并保留本机自定义模型记录与各 provider 的 custom-only 设置；源码从旧定制目录迁移到官方模型管理时，必须迁移原选择，不能只移除默认列表。模型配置属于各电脑的运行数据，Git 拉取不自动复制；Mac 若需要同样目录，使用模型库新增上述模型并设置 Claude 的“仅自定义模型”，不要将 NAS 供应商模型写入公共默认值。


## 会话活动时间修复

实际核对发现“CloudCLI更新”“控制台”等 Codex 会话 JSONL 当天持续写入，而数据库 `updated_at` 仍是十月九日。侧栏按 API 的 `lastActivity` 显示旧值，问题发生在索引同步而非相对时间格式化。

根因有两处：NAS 的 `~/.codex/sessions` 是符号链接，watcher 设置 `followSymlinks:false`，未跟进真实根目录；补偿扫描 `findFilesRecursivelyCreatedAfter` 只比较 birthtime，持续追加的老文件被已推进的扫描游标排除。

所属路径及修复：

- `server/modules/providers/services/sessions-watcher.service.ts`：先 realpath 解析可信 provider 监听根目录，保持目录内部不跟随符号链接；启动时只 stat 已登记的 transcript，补回较新的文件修改时间，并广播 session_upserted。不会重读所有历史正文或重置全局游标。
- `server/shared/utils.ts`：增量发现兼顾创建与修改时间，捕获旧会话的新内容，供各 provider 的补偿同步使用。
- `server/modules/database/repositories/sessions.db.ts`：新增单调递增的活动时间更新，只更新 timestamp，不修改标题、映射、模型或归档状态。
- `server/modules/providers/tests/sessions-watcher.test.ts`：隔离 HOME 和数据库；覆盖老文件新增内容的发现、未变文件排除、真实符号链接根目录的追加事件、启动旧时间校正及不回退时间/不改标题。NAS 临时目录的 ACL 可能呈现 mode 000，测试 fixture 显式设置 owner-read 位以符合真实 Codex 文件权限，没有修改运行目录权限。

来源为本次本机实测与现有官方 watcher/增量索引实现。回退应一并处理 watcher、共享文件发现工具、活动时间 DB 方法和对应测试；已校正的时间数据无须恢复旧值，不删除日志。已有模型配置通过官方目录管理保留，CLI 中已配置的模型不会自动进入官方静态模型选项，此行为与本次时间修复分开处理。

验证：两项定向测试通过（包含真实符号链接、真实文件追加监听及启动修复）；全量前端 840 项通过；后端 843 项中 842 通过、1 项原有真实 fork 集成测试跳过，0 失败。类型检查、前后端构建和 lint 通过（保留既有警告）。启动校正将补回旧会话时间，后续写入由 watcher 同步。此次无前端功能改动，不需要单独更新前端来修复活动时间。运行实例状态另见重启操作记录，不将构建完成视为已经生效。


活动时间后端修复已重启生效：本机健康、旧会话活动时间校正、最近会话 API、GPT-6.1 Sol 和 Claude 自定义目录检查通过。操作记录：`/vol1/1000/appdata/cloudcli/operations/session-activity-20261019-181707/result.json`。只重启后端，未重新发布前端；当时源码尚未提交，后续提交见 Git 变更记录。


## 2026-10-19 修复换行冲突并调整为先排队、手动立即发送

用户最终确认交互：默认 Enter/发送按钮在空闲时直接发送，响应中只将消息加入官方单条队列；点击队列卡片“立即发送”，Codex 才通过原生 `turn/steer` 插入当前轮。若不点击，保留已有整轮（含后台工作）结束后的自动分发。Shift+Enter 在空闲、运行中及候选菜单打开时始终交由 textarea 原生换行；已有 Ctrl+Enter 发送偏好仍生效。撤回未发布的独立“排队”按钮方案，队列卡片统一显示“立即发送”。

- 目的/取舍：用户希望先检查队列内容，再主动选择立即插入；因此删除普通提交后的自动 send-now 调用，保留卡片显式动作、失败保护与原生插入能力。不修改后端队列调度或会话隔离，不停止正在执行的工具。
- 来源：本次用户交互确认，基于官方 v1.37.5 单条队列及此前恢复的 Codex 原生插入，不是新增上游 PR。此前章节中 Enter 插入、Shift+Enter 排队属于旧交互，本节与保留项策略表为当前要求。
- 所属路径：`src/modules/chat/hooks/useChatComposerState.ts`（放行换行，响应中提交只入队）、`src/modules/chat/ChatInterface.tsx`、`src/modules/chat/composer/ChatComposer.tsx`（连接动作与入队提示）、`src/modules/chat/composer/QueuedMessageCard.tsx`（统一“立即发送”）；`src/modules/i18n/locales/{en,zh-CN,zh-TW}/chat.json`；现有 `composerSendOverBackgroundWork.test.ts` 回归测试。没有新增前端测试文件。
- 回退：整体回退上述前端动作、卡片、翻译和测试，并恢复相应文档；不回退后端 steer/队列修复，不清除用户已排队消息。仍沿用官方单条队列，新消息更新该草稿，没有引入多条 FIFO。
- 验证：37 项定向测试通过，覆盖响应中 Enter/提交仅入队、耐久附件、卡片“立即发送”触发插入、不重复 chat.send、失败后保留草稿及提示、Shift+Enter 放行、空闲正常发送和基本编辑快捷键；全量前端 118 个文件、843 项全部通过，类型检查、前端构建和 lint 通过（保留既有 lint 警告与 Vite 大包提示）。
- 发布状态：源码已修复；本轮只改前端，无须重启后端，尚未发布当前界面；本次与此前已验证的模型维护记录和活动时间修复一并提交；提交与推送不表示已发布。

## 2026-10-19 Codex 历史图片本地过滤与上下文按钮（已发布并重启）

### 用户确认和实际发送链路

用户确认采用“CloudCLI 本地转发 + 图片本地缓存 + 按需读回”，要求 NAS、Mac 不依赖 R2。先前文字交接/自动新线程草案未提交、未发布，已替换；不再把临时授权重确认和历史编辑限制施加到普通发送或自动图片裁剪。未部署 task-queue-mcp，没有跨 Agent 队列，没有改变模型库、全局 CLI 配置或认证文件。

实际链路：浏览器只上传当前附件，`chat.send` 经 WebSocket 附件校验和会话准入进入 Codex runtime；`thread/resume` 恢复原生上下文，Codex 把历史截图（包括 `compacted.payload.replacement_history` 中的 Base64）再次组装到 HTTP 请求。CloudCLI 在 Codex 请求离开本机前过滤其实际 JSON，才转发配置上游；只改聊天渲染或附件上传接口不能消除这些历史字节。

本机 Codex CLI/SDK 0.162.0 支持线程级 `config` 临时覆盖。通过 `config/read` 解析当前 cwd 的有效 provider：自定义 provider 保留 ID、认证、请求头及上游；内置 OpenAI 使用 `openai_base_url` 和本地 HTTP 426 触发原生 HTTP 回退，**不使用临时 provider 别名**，避免影响 CLI 会话选择及重启恢复。内置 provider 表不允许直接覆盖，普通 400/404 会造成 WebSocket 重试，实测 426 可立即回退并保留 Authorization。全局 `config.toml`、`auth.json` 和模型目录不写入代理地址或其他修改。

### 所属路径与策略

- `server/modules/providers/services/codex-image-proxy.service.ts`：仅监听 `127.0.0.1` 随机端口，每个稳定应用 session 有不可猜测的路由 token；转发 `/responses`、`/responses/compact` 和 `/models`，不暴露通用目标 URL 入口。匹配原生 thread header/请求 cache key 后才应用该会话策略。子 Agent、错误线程和无活跃过滤 lease 的请求透明转发，不混入主会话图片目录或指定对比图。
- HTTP 保持 gzip、deflate、br、zstd 原压缩格式，直接流式转发上游响应，不缓冲整段 SSE。原生取消关闭上游连接；不额外施加整轮超时，继续沿用 Codex 的 deadline。新增生产依赖 `proxy-agent@6.5.0`（复用锁文件已有版本）继承宿主机 HTTP_PROXY/HTTPS_PROXY/ALL_PROXY/NO_PROXY；只为 Codex 子进程补充回环 NO_PROXY，不修改宿主机环境。zstd 要求 Node 22.15+，缺失能力时明确报告，不偷偷发回大请求。
- `server/modules/providers/services/codex-image-context.service.ts`：只识别 typed inline `input_image`，归档后把可过期图替换为编号/哈希/原文件引用；图片后存在模型响应或 compaction 边界才视为已消费。保留当前用户和运行中插入消息的图片；刚返回、尚未消费的工具图片保留，后续已消费工具图可按预算裁剪。显式勾选对比图始终保留，若压缩后请求不含该图则从本地档案重新附带。重复历史图片尽量只留一份。未知图片格式和 `file_id` 不擅自移除。
- 默认近期 **3 张历史图**、历史图片 JSON **1 MiB**，可在 Token 弹窗逐会话设置。当前输入及指定对比图豁免；单张最新历史图大于预算仍保留，并显示实际超额。设置在下一次普通发送开始时冻结为该轮 lease，进行中的设置变更不让正在看的图片突然消失。
- 原图按 SHA256 保存在数据库目录旁 `codex-context-images/`，目录 0700、文件 0600，以临时文件原子重命名写入；相同图片复用副本。`catalogs/<session-hash>.json` 保存本会话编号、哈希、大小和原图路径，模型只在有明确需要时读目录并调用原生 `view_image`，沿用现有权限。无需新 MCP 服务或 R2。图片缓存总量默认 **512 MiB**，不会自动删除旧图；满时明确报错，历史原图仍留在原 rollout/附件中。请求体压缩前后均限制 **64 MiB**，避免无限制内存缓冲。
- 环境默认值见 `.env.example`、根 README：`CLOUDCLI_CODEX_HISTORY_IMAGES`、`CLOUDCLI_CODEX_HISTORY_IMAGE_BYTES`、`CLOUDCLI_CODEX_IMAGE_CACHE_BYTES`、`CLOUDCLI_CODEX_PROXY_BODY_BYTES`。会话已保存值优先。所有数据目录根据本机 DB 路径推导，不把 NAS 路径、凭据或域名放进公共默认值。
- `server/modules/database/{schema.ts,index.ts,repositories/codex-context.db.ts}` 和 `server/shared/types.ts`：`codex_context_state` 保存每会话策略、图片索引、统计和显式清理产生的历史分段。模型选择、effort、Fast、UI 权限及普通轮次原生临时授权不变；自动过滤和压缩都不切换 native thread。
- `server/modules/providers/{services/provider-runtime.service.ts,list/codex/codex-app-server.runtime.ts,list/codex/codex-runtime.provider.ts}`：通过 runtime context 接入，避免 provider registry 循环依赖。`thread/resume.excludeTurns:true` 减少本地 IPC 载入，不宣称它减少模型请求。保护已有活动线程、运行中插入和并发会话；SDK 模式不启用此过滤，手动上下文命令显式报告不支持，不作为普通提示词发送。
- `server/modules/providers/provider.routes.ts`、`src/shared/api.ts`：认证后的会话图片策略 GET/PATCH；组件不自行散布 endpoint。
- `src/modules/chat/{modals/CodexContextPanel.tsx,modals/CommandResultModal.tsx,hooks/useChatComposerState.ts,ChatInterface.tsx}` 及三种聊天语言包：增加图片数量/预算、历史图片对比勾选、请求统计、**压缩上下文**和**清理上下文**。操作沿用现有 chat.send 的准入、流和取消链路，进行中禁用，不消耗编辑中的草稿。
- 压缩调用原生 `thread/compact/start`，同线程内过滤图片并保留原生加密摘要。只有用户显式清理才通过 `thread/start` + `thread/inject_items` 建立空任务上下文，清除图片勾选，并事务性保存原 rollout 分段、superseded 标记和新映射。`codex-sessions.provider.ts` 读取完整分段历史、隐藏内部清理标记，旧分段只读、当前分段仍正常编辑。清理后原生临时授权必要时重新确认；缺失历史源明确报错，不伪装为空会话。

### 社区与官方来源

- [Codex Model Router 作者说明](https://marketplace.visualstudio.com/items?itemName=koupualen.codex-model-router) 已有“本地图片缓存、转发前按预算裁剪、历史图片按需读回”的社区架构。此次参考其思路，在 CloudCLI 内实现，不安装 VS Code 扩展、不复制其运行配置。其文档预算不当作服务商上限。
- 官方 [#40994](https://github.com/openai/codex/pull/40994) 已将 `compaction_image_budget` 默认开启，本机也是 `stable true`；token/压缩预算不是序列化上传字节预算。社区 [#33493](https://github.com/openai/codex/issues/33493)、[#41338](https://github.com/openai/codex/issues/41338) 报告这一区别及持续保留图片的问题。
- 官方 [#45794](https://github.com/openai/codex/pull/45794) 支持 `fileId` / `file_id`；本次保持这类引用，不声称 CPA 文件上传端到端已经验证。原生 `turn/start` / `thread/inject_items` 实测拒绝远程图片 URL，不等于只支持 Base64；此次没有上传截图到 R2。
- 原生 HTTP 回退和 provider 身份约束参考社区 [#27381](https://github.com/openai/codex/issues/27381)、[#43194](https://github.com/openai/codex/issues/43194)，并以本机实测为准。没有 fork/替换 Codex 二进制，没有合并额外上游 PR。

### 测量、验证与边界

日志只记录会话 ID、图片数、过滤前后 HTTP 请求体及解压后 JSON 的实际字节、请求数、累计净减少字节和压缩/清理统计。不记录 Base64、完整提示词、Cookie、密钥或上游 URL。请求体大小在写入上游请求后统计，不等于已被远端确认接收的网络字节；不含 TLS/协议头，也不能直接测得 CPA→chatgpt.com 的后续上传。没有证据将此前的问题归为重试风暴。

| 验证方式 | 过滤前 | 过滤后 | 说明 |
| --- | --- | --- | --- |
| 安装的 Codex → 本地过滤 → 隔离 Responses 模拟端，HTTP 请求体实测 | 10 张历史图 + 当前 1 张，2,954,555 字节 | 3 张历史图 + 当前 1 张，1,114,637 字节 | **减少 62.3%**，同一次请求前后比较，原线程不变；不是 CPA 公网抓包 |
| 生产长会话同一快照只读 JSON 重建 | 25 张图，4,847,623 字节 | 3 张图，1,616,180 字节 | **估算减少 66.7%**；保留全部文字和加密摘要，不进行有损文字交接；没有对真实会话发模型请求 |

隔离服务/原生协议验证通过：10 张历史截图、当前图片、勾选最早图片读回、模型实际调用 `view_image` 读回、最新图超预算、SSE 流式回复、取消抵达上游、原生压缩同线程、显式清理才切线程、重启恢复、原历史截图完整可读、源 rollout 已有前缀字节不变、模型/effort/Fast 保留、gzip/zstd 转发、加密 compaction 内容不变、子线程透明转发、两会话并发图片/策略/计数隔离，以及禁止跨会话选择他人档案图片。内置 OpenAI 另外验证 426→HTTP、API key 原样传递、provider 保持 openai、原配置/auth 文件不变及重启恢复；使用临时假凭据与本地模拟端，没有真实 OAuth 或 CPA 模型调用。

现有 runtime/history 定向 **81 项通过**；全量前端 **118 个文件、843 项通过**；全量后端 **843 项中 842 通过、1 项原有集成测试跳过、0 失败**。最终类型检查、前后端构建、lint 与 `git diff --check` 均通过；保留既有 lint 和 Vite 大包提示。按父 AGENTS 约定不新增仓库单测文件，隔离服务验证脚本/报告留在 NAS 临时目录；没有浏览器自动化。

功能边界：只处理 CloudCLI 管理的 app-server 流量，不接管其他终端独立启动的 Codex 或显式 SDK 模式。子 Agent 流量不应用主会话裁剪。保留原始历史意味着 Codex 自身 JSONL 磁盘膨胀仍可能存在；本功能不会 vacuum、改写或删除它。图片字节缓存不随 Git 迁移，Mac 使用自身缓存、数据库和已有 CLI 配置；跨电脑共享同一会话历史仍需单独迁移运行数据。Mac 真机界面及真实 CPA 上游仍需发布后手动验收，不以 Linux 隔离验证宣称已经完成这两项。

### 发布与回退

用户已确认采用本地过滤方案，并授权发布、重启及提交。**源码已修复，前端已发布，后端已完成构建和重启，NAS 运行实例已加载本次修改。** 按 `deploy/README.md` 发布：57 个变更资源上传、116 个未变资源在本地跳过，原子替换入口并清理 HTML 缓存；没有检测公网首页或逐个检测 CDN 文件。后端 PID 从 459995 变为 654187，启动迁移已创建状态表。本机健康、登录、项目、草稿、最近会话、需认证的图片策略接口及默认 3 张/1 MiB 策略检查通过；发布前后 Codex/Claude 模型目录内容一致，前端产物包含上下文按钮。操作记录、数据库和旧入口备份位于 NAS 运行数据目录 `operations/image-context-release-20261019-235008/`，该目录不随 Git 同步。源码与维护记录作为本次功能提交，提交和推送结果以 Git 历史为准。

运行实例生效不代表已完成真实 CPA 上传量和 Mac 真机验收。界面仍由用户手动验收：Token 弹窗按钮、忙碌禁用、草稿保留、历史图对比、清理确认结果、刷新和切会话。

即时停用：设置 `CLOUDCLI_CODEX_IMAGE_CONTEXT_ENABLED=false` 并重启后端，恢复直接原生上游；共享 config/auth 文件无需恢复。普通图片过滤没有切换原生线程，无须迁移模型历史。若用户执行过显式清理，完整历史读取依赖 `codex_context_state` 的分段和原始 rollout；保留表、superseded 映射及图片目录。完全回退源码前备份数据库及这些文件，迁移或导出完整历史，不能仅指回最早 rollout 后隐藏后续对话。回退应整体考虑两个图片服务、runtime 接线、DB/共享类型、API、弹窗、语言包、依赖锁文件和历史 reader；不要编辑运行中的源会话文件。删除缓存会使已经提供的本地引用失效，不应当作常规回退步骤。

## 2026-10-20 CloudCLI 公共 WebP 图片转换（已发布并重启）

- 目的与用户确认：用户要求在 CloudCLI 公共层转换，供多处复用。编码不放入 Codex 专属服务：上传预处理、Claude 图片内容和 Codex 实际 HTTP 过滤复用同一函数；原始附件及既有会话记录不覆盖。未合并上游 PR，使用仓库已有 `sharp` 0.34.5，将其从开发依赖移至生产依赖以支持 NAS、Mac 等目标机安装。
- 所属路径：`server/shared/{utils.ts,index.ts,types.ts}` 提供 `optimizeImageBuffer` 及结果契约；`server/shared/image-attachments.ts` 接入 Claude 内容构造；`server/modules/assets/{assets.routes.ts,services/image-assets.service.ts}` 上传时预生成缓存，普通读取保持原图，认证图片接口可选 `?format=webp`；`server/modules/providers/services/codex-image-context.service.ts` 只转换实际保留及补回的指定图，先归档原图；`package.json`、`pnpm-lock.yaml` 维护生产依赖；`.env.example`、根 README、Providers README 说明公共入口、配置及边界。没有新增前端组件或改动模型、Fast、认证和权限配置。
- 默认策略：PNG 无损 WebP，JPEG 质量 85，不降分辨率并按 EXIF 修正方向；仅使用更小结果。GIF、SVG、已有 WebP、动画、32 MP/64 MiB 以上输入及错误均回退原图。小于 256 字节的微小输入直接保留。全局 `CLOUDCLI_IMAGE_WEBP_ENABLED=false` 可关闭，JPEG 质量由 `CLOUDCLI_IMAGE_WEBP_QUALITY` 设置。编码最多同时 2 张、32 张不同图片在途，超额回退原格式。
- 缓存：默认 `~/.cloudcli/image-variants`，可用 `CLOUDCLI_IMAGE_WEBP_CACHE_DIR` 选择本机目录；内容、编码器版本和质量构成键，重复图片共用结果，重启后可重用。`CLOUDCLI_IMAGE_WEBP_CACHE_BYTES` 默认 256 MiB，写入时淘汰较旧副本；目录 0700、文件 0600、原子重命名发布；缓存错误不阻断发送。该目录只存可再生成的编码副本/无收益标记，不记录 Base64 提示词或凭据。可以清理该副本目录，不可混同此前不可随意删除的 `codex-context-images` 原图档案。
- 兼容边界：上传返回值的原始路径、MIME、大小和默认原图读取均保持；Claude 新生成的原生历史记录实际发送的 WebP，原始上传文件仍在，已有历史不批量修改。Codex 原图 ID 和档案路径不变，历史保留准入仍用原图 JSON 预算，保留/当前字节统计反映转换后大小。Cursor/OpenCode 的路径读取及显式 Codex SDK 模式尚未自动转换，但可复用公共函数/预览接口。服务端转换不减少浏览器首次上传原图的流量，不宣称 token 或 CPA 下游流量同比下降。
- 验证：现有附件/资源定向 26 项通过，全量后端 843 项中 842 通过、1 项既有集成测试跳过、0 失败。隔离服务实际验证 PNG 43,388 → 16,138 字节且像素逐字节一致，JPEG 90,077 → 37,034 字节且分辨率保留；上传两个入口保留原文件，默认预览仍为原图，可选预览为 WebP；Claude 内容 MIME 和数据一致；重复/并发同图复用缓存；不支持/损坏/关闭时回退；Codex → 本地模拟上游的实际 HTTP 请求体 58,001 → 22,003 字节且归档原图哈希不变。这是隔离本机请求体测量，不是生产 CPA 抓包。没有新增仓库单测或浏览器自动化。类型检查、前后端构建、lint 和 `git diff --check` 通过，保留既有 lint 警告和 Vite 大包提示；未改前端源码，不重复运行全量前端测试。
- 发布状态：源码已提交为 `0eeb3edf`；本次随压缩完成通知修复重启 NAS 后端，运行实例已加载公共 WebP 转换。实际认证预览接口将原图 32,616 字节转换为 9,448 字节 WebP，原文件字节保持不变。其他电脑仍需 pnpm 安装生产依赖、构建后端并重启；Mac 真机及真实模型图片识别效果由用户验收。
- 回退：设置 `CLOUDCLI_IMAGE_WEBP_ENABLED=false` 并重启即可整体停用转换，不影响此前的 Codex 历史裁剪；也可整体撤回本节公共函数/类型/导出、上传与预览接入、Claude 构造和 Codex 转换调用及依赖变动。没有新增 DB 表或原生线程映射迁移。公共函数被三个入口共用，不能单独删除实现却保留消费者；副本缓存可删除并自动重建，原始附件、Codex 原图档案和 rollout 必须保留。


## 2026-10-20 Codex 压缩完成通知与状态恢复（已发布并重启）

- 现场：用户报告压缩超过 5 分钟无结果。本机最近一次手动压缩的原生记录从 `2026-10-20T03:11:07.807Z` 开始，于 `03:13:02.844Z` 写入 `compacted`，`03:13:02.859Z` 写入 `task_complete`，约 115 秒；检查时后端运行会话列表已无该任务。能够确认原生已完成，不能仅据截图确认浏览器遗漏完成帧的具体网络原因。检查期间没有取消真实任务、改写 rollout 或重启服务。
- 确定缺陷及修复：`server/modules/providers/list/codex/codex-sessions.provider.ts` 原来丢弃实时 `context_compaction`，历史 reader 也只识别旧 `event_msg/context_compacted`，漏读本机 0.162.0 的原生 `compacted` 边界。现复用已有 `task_notification` 展示 `Context compacted`，历史边界使用稳定 ID；不把 Base64、内部摘要和 `replacement_history` 放入聊天通知，不假造压缩比例或进度。
- 状态恢复：`src/modules/chat/hooks/useChatSessionState.ts` 仅在手动压缩/清理的活动状态下，每 5 秒及窗口重新聚焦时重发现有 `chat.subscribe`，携带已知 seq，补播遗漏结果并接受后端空闲确认。沿用既有迟到 idle ack 保护；不追加模型调用，不因超时强制 idle，不改变普通响应和自动压缩的生命周期；离开该操作或组件卸载时停止检查。网络不可用仍需恢复连接。
- 验证：在现有后端 `codex-sessions.test.ts` 覆盖实时完成通知、原生边界刷新恢复和不泄漏内部历史；在现有前端 `leaveSessionWithBackgroundWork.test.tsx` 验证按 seq 核对及空闲后停止检查，没有新增测试文件或浏览器自动化。全量前端 118 个文件、844 项通过；全量后端 845 项中 844 通过、1 项既有集成测试跳过，0 失败。初次直接运行 Vitest 继承生产环境触发 React act 错误，改用仓库 `pnpm run test:client` 的既定测试环境后通过，没有修改 React 或注入 preload。类型检查、前后端构建、lint 和 `git diff --check` 通过，保留既有 lint 警告及 Vite 大包提示。
- 发布与回退：用户授权重启后提交并同步。前端已发布（56 个变更资源上传、117 个资源本地跳过），后端构建产物已重启加载，PID 由 654187 变为 1293126。本机健康、登录、项目、草稿、最近会话、图片策略、WebP 接口及原生压缩完成历史通知验证通过，自定义模型目录前后相同；未重复向真实会话发起压缩或模型请求。记录与数据库/入口备份位于 NAS 运行数据目录 `operations/compact-webp-release-20261020-125519/`，不随 Git 同步。初次验证只查最近 100 条未覆盖早先的压缩边界，改为读取该会话完整历史后确认完成通知存在；未将采样范围问题归为服务故障。源码及发布记录本次一并提交，SHA 与推送状态以 Git 历史为准。界面由用户刷新后手动验收；不检测公网首页或逐个检查 CDN 文件。回退成组撤回 reader/normalizer、手动操作订阅 effect、相应测试和文档并重新发布/重启；无 DB/schema、权限、模型、原生线程和图片缓存迁移。


## 2026-10-20 按工作区放行跨项目文件查看与编辑（已重启生效）

- 用户确认与目的：用户要求放开聊天引用项目外文件时的 `Path must be under project root` 错误，示例为另一个项目中的 Markdown 文档。将现有工作区权限用于绝对文件引用，不修改系统目录权限、模型权限或认证，不在源码硬编码 NAS 路径或把所有电脑默认工作区改为 `/`。这是本地功能修复，未合并上游 PR。
- 所属路径：`server/modules/file-tree/file-tree.service.ts` 用 `resolveEditorPath` 统一文本读取、内容流和保存；项目外现有文件先 `realpath`，再通过注入的工作区 validator，工作区外或系统目录返回 403。`server/shared/{types.ts,utils.ts}` 更新工作区/只读例外契约注释；现有 `server/modules/file-tree/tests/file-tree.service.test.ts` 覆盖授权边界；根 README 记录跨机配置和生效要求。
- 范围：NAS 已有部署 `WORKSPACES_ROOT=/`，允许服务用户有权限的其他项目文件；普通电脑仍使用自身工作区根，默认用户主目录。只有绝对路径的现有文件可跨项目读取、预览和保存；相对路径不能通过 `../` 逃出项目。创建、上传、重命名和删除不扩大范围；项目外只读临时/Claude 输出路径继续拒绝保存。跨项目符号链接按目标真实路径校验，不能将 `/etc` 等被禁止的目的地藏在允许目录中。已有项目内路径行为保持。
- 验证：现有文件服务/路由定向 19 项通过，覆盖跨项目读取、流式预览与保存、外部只读输出、相对路径越界、结构操作边界及符号链接真实目标拒绝。隔离服务使用 NAS 相同 `WORKSPACES_ROOT=/` 策略成功读取截图所示 6,092 字节文档并校验流式内容哈希，原文件未改；另用运行数据目录下的自建文件验证项目外保存，并验证 `/etc/passwd` 及指向该路径的链接在读取/写入前被拒绝。类型检查、后端构建、lint、`git diff --check` 通过；保留既有 lint 警告。未改前端、未新增测试文件或浏览器自动化。
- 发布与回退：随请求体压缩一起重启后端，PID 1555414 已加载；实际认证 API 可跨项目读取交接文档，内容与原文件一致，`/etc/passwd` 仍返回 403。此功能本身只需后端重启。用户要求 commit/push，提交及同步以 Git 历史为准。回退 `resolveEditorPath` 及三处调用、相应测试和文档即可恢复原项目范围；无 DB、工作区配置、系统权限或原文件迁移，不能通过回退去删除其他项目文件。

## 2026-10-20 Codex 完整 HTTP 请求体压缩（已发布并开启 zstd）

- 目的与来源：按外部 `c137_cpa/docs/cloudcli-compression-handoff.md` 对接双段压缩。本地改造，未合并上游 PR。原代理只沿用入站编码，identity 请求不会主动压缩；在既有图片裁剪/WebP 后编码完整 JSON，保留工具、加密推理和缓存字段。交接当时 CPA 未部署，随后用户确认 CPA 已支持压缩并要求配套开启，本次据此开启 CloudCLI zstd，不修改 CPA。
- 所属路径：`server/modules/providers/services/codex-request-compression.service.ts` 提供原生 codec 和配置校验（初版 level 1，后按用户要求将 zstd 调至 level 3）；`codex-image-proxy.service.ts` 接入冻结的每轮策略、准确头、SSE/取消和无重放转发；`codex-image-context.service.ts` 与 `server/shared/types.ts` 保存独立起点的传输计量。`src/modules/chat/modals/CodexContextPanel.tsx` 及三种语言包展示累计请求体、平均、最大和最近编码/耗时/状态；`.env.example`、根 README、providers README 和 [详细记录](request-compression.md) 说明配置与边界。
- 策略：默认 `CLOUDCLI_CODEX_REQUEST_COMPRESSION=preserve`，显式支持 identity/zstd/gzip。小于 4 KiB 或无收益时发送前选择 identity；缺少 zstd 只向已确认部署 gzip 修复的精确 origin 降级，否则发送前失败。显式压缩体默认 16 MiB，既有入站/JSON 默认 64 MiB；不新增重试、不在错误后换编码重放。普通及 compact 共用规则，保留 `/v1`，子线程不继承主会话策略；显式 SDK 和模型列表不覆盖。
- 验证：新后端定向 10 项通过，全量后端 857 项中 856 通过、1 项既有跳过；全量前端 118 文件、845 项通过，类型检查、前后端构建和 lint 通过。模拟混合图片/不透明状态样本 420,871 字节，经 zstd 为 316,665 字节（减少 24.76%，5 次平均编码 2.019 ms）；仅本地编码实测，不能当作生产流量或 Mac 性能。未调用真实收费模型、未测 CPA→ChatGPT 流量。日志只记统计元数据，两段不相加作为梯子用量。
- 发布与回退：用户授权开启后，前端发布 56 个变更资源、117 个资源本地跳过，后端 PID 1293126 → 1555414；本地用户服务 drop-in `30-request-compression.conf` 设置 zstd，新进程环境、编译产物 codec、健康/登录/项目/草稿/最近会话及模型目录不变验证通过。不主动调用收费模型；CPA 下游真实流量未测。记录和备份在 appdata `operations/request-compression-release-20261020-165226/`。NAS 已生效，Mac 仍需自行配置部署；公共默认 preserve 不变，gzip origin 确认列表未开启。用户要求本批变更一起提交推送，SHA/同步状态以 Git 为准。设置 preserve 并重启可撤回主动压缩，identity 可明确关闭本段编码；回退 CPA 前先停用 gzip/fallback 并检查原生入站。源码回退须成组撤回 codec/proxy/metrics/弹窗/语言包及测试，无 schema/历史迁移，不删除原图或覆盖其他保留项。

## 2026-10-20 zstd 等级调整为 3（已重启生效）

- 用户要求将当前压缩等级设为 3。`server/modules/providers/services/codex-request-compression.service.ts` 的原生 zstd 参数从 1 改为 3；gzip/deflate 保持 1，编码选择、预算、取消及无重放规则不变。此为本地参数调整，无上游 PR。
- 根 README、providers README、部署指南和 `docs/nas/request-compression.md` 同步当前等级；原 level 1 基准保留并明确标记为历史数据，不冒充 level 3 性能。
- 验证：10 项请求压缩定向测试、类型检查、后端构建及 lint 通过。额外核对编译产物与同参数异步 zstd level 3 输出一致、与 level 1 输出不同，且解压逐字节恢复输入；初次同步/异步编码字节比较因帧格式不同而失败，改为同一异步 API 验证后通过，并非请求体损坏。未调用真实模型。
- NAS 已重启，PID 1555414 → 1562460，健康正常、运行模式 zstd，记录在 appdata `operations/zstd-level3-20261020-170015/`。无需前端发布；源码变更需 Git 提交供其他电脑同步，其后仍需各自构建和重启。回退仅将 zstd 参数改回 1 并构建重启，无数据或配置迁移。


## 工作区路径迁移与独立运行目录（2026-10-21）

本地部署改造：`server/shared/utils.ts` 的 `normalizeProjectPath` 支持可选 JSON 对象环境变量 `CLOUDCLI_WORKSPACE_PATH_MAP`，按完整目录边界和最长前缀映射项目路径，供项目/会话仓库及历史扫描统一使用，避免旧 rollout 的 cwd 把已迁项目写回旧路径。未配置时行为不变，不改聊天正文或原生线程ID。NAS映射存在appdata/cloudcli/config/workspace-path-map.json，由deploy/run-backend.py启动时读取，不作为其他电脑的默认值。新增定向边界/冲突/配置验证测试。

运行时由同一源码构建后独立打包到appdata/cloudcli/runtime，数据库和Codex HOME保留原用户路径。回退需同时暂停会话写入、恢复启动单元和运行版本，并逆向迁移项目路径/映射，不能直接以旧数据库覆盖新消息。此节记录实施中的功能；线上切换结果另见迁移状态记录。

## 2026-10-22 大历史请求接收与网络代理前压缩（待部署）

- 目的与来源：用户报告“科技树研发”多次无回复，定位为旧图片与工具裁图在过滤前超过 64 MiB；用户要求优化并在梯子代理转发前完成压缩。本分支本地修复，未合并上游 PR。
- 所属路径：`server/modules/providers/services/codex-image-proxy.service.ts` 将本机原生历史接收/解码预算独立为 `CLOUDCLI_CODEX_PROXY_INCOMING_BODY_BYTES`（默认 256 MiB，可设 1–256 MiB）；原 `CLOUDCLI_CODEX_PROXY_BODY_BYTES` 仍限制过滤后最终 JSON（默认 64 MiB）。图片归档/过滤、WebP、最终 JSON 校验、zstd 和压缩体校验全部在 `ProxyAgent`/上游请求创建前完成。显式压缩模式补齐子线程及关闭图片 lease 后的出站编码，保持其 JSON 内容和父线程图片/计量隔离。接收超限时先关闭迭代器再丢弃剩余本地输入，保证返回明确 413，避免 socket reset 隐藏错误。
- 配置与兼容：其他电脑仍默认 preserve，不假定其上游支持 zstd；NAS 现有用户服务已设 zstd，CPA 容器健康且其出站 zstd 开关已启用。本次未改 CPA、梯子、模型、认证或历史图片保留策略；最终 JSON/压缩体限制和压缩失败不发送原文保持。`.env.example`、providers README、[压缩说明](request-compression.md) 同步新预算和覆盖范围。
- 验证：`codex-request-compression.test.ts` 定向 12 项通过，覆盖原始/zstd 大历史先过滤、最终/解码/原始接收超限、网络代理收到压缩体、父/子线程/关闭 lease、错误不重放、SSE、取消和计量隔离。只向本地模拟上游回放真实上下文：70,109,695 字节 → 过滤后 3,878,728 字节 → zstd 2,551,798 字节（约减少 96.4%），归档替换 91 个图片项，保留当前 8 个和历史 3 个；原生 rollout 未改。该测量不是生产公网/CPA 出站流量，也未调用真实模型。
- 部署与回退：源码、定向测试、类型检查和构建可审查，运行实例尚未更新。按 `deploy/README.md` 仅在用户明确授权发布后更新后端，无需发布前端。只回退代理接收/编码逻辑与相关测试/配置说明即可；无 DB schema 或线程迁移，不删除图片档案/rollout。不覆盖同工作区已有的目录迁移及部署改动；完全回退图片/压缩体系仍须遵循前文成组依赖。


## 2026-10-22 关闭 Esc 终止对话快捷键（已发布）

- 目的与来源：按用户要求关闭 Esc 终止对话，避免聊天图片预览关闭时误停任务。本地行为调整，未合并上游 PR。
- 所属路径：`src/modules/chat/ChatInterface.tsx` 移除全局捕获阶段的 Esc 取消监听；`src/modules/chat/composer/ActivityIndicator.tsx` 移除停止按钮旁的 `esc` 提示，保留点击停止；`src/modules/quick-settings-panel/QuickSettingsPanelView.tsx` 更新相关注释。图片预览、菜单和弹窗仍沿用各自 Esc 关闭行为，所有聊天供应商统一不再通过 Esc 终止对话。
- 验证：现有 `activityIndicatorBackground.test.tsx` 覆盖停止按钮与快捷键提示，`markdownImage.test.tsx` 覆盖图片展开后 Esc 关闭并保留缩略图；全量前端 118 文件、846 项测试通过，类型检查、前端构建、lint 和 `git diff --check` 通过；保留既有 lint 警告及构建大包提示，未执行浏览器自动化。
- 发布与回退：用户明确授权后通过 `deploy/publish-frontend.py` 发布前端，57 个变更资源上传、116 个未变更资源本地跳过，前端入口原子切换并清理首页缓存；发布入口及本地 Nginx 返回内容与构建一致。刷新页面生效，未重启后端；入口备份位于 appdata `operations/esc-frontend-release-20261022-230346/`。回退时成组恢复聊天 Esc 监听和停止按钮提示并重新发布；无配置、数据库或历史迁移，也无新增开关。

### 2026-10-22：Cloudflare 前端页面托管

- 用途：`agent.mrtreasure.cc` 首页、PWA 和图标从 NAS 迁到 Workers Static Assets；JS/CSS 沿用既有 R2 CDN。
- 归属：`deploy/README.md`；部署实现独立位于 `/vol1/1000/workspace/cloudflare-sites`，同步已发布 Nginx 目录，不修改通用运行默认值。
- 上游来源：NAS 部署配置，无上游 PR。API/WebSocket 仍使用现有独立域名，鉴权与会话存储保持现状。
- 回滚依赖：保留原 Tunnel、Nginx、NAS 已发布目录与 R2 对象，运行 `pnpm run rollback:agent` 撤回域名路由并停用自动同步。


## 2026-10-22 Agent Monitor 安装恢复（NAS 本机）

- 故障与目的：用户报告插件安装失败，日志显示 GitHub `git clone` 出现 GnuTLS -110 连接中断及 443 端口连接超时。官方 API 与 codeload 归档可访问；非插件依赖或构建错误。没有修改应用安装器、全局 Git/代理配置或重启后端。
- 来源与所属路径：安装官方 `notetook/cloudcli-plugin-agent-monitor` 0.1.0，固定提交 `0383c34cdfd76b13548695d538027660c708c9d5`，位于本机 `~/.claude-code-ui/plugins/cloudcli-plugin-agent-monitor`。从官方 API 及 codeload 获取内容，文件树与上游 Git tree 核对一致，并还原哈希一致的原始浅克隆提交、origin 和 main 跟踪分支，工作树干净；保留 Git 更新能力，但后续在线拉取仍依赖 GitHub 网络恢复。无依赖、无构建步骤，没有把第三方插件或 NAS 路径写入共享运行默认值。
- 验证与范围：通过现有认证插件 API 启用，插件 health 返回 `ok: true`，status 正常返回，无错误；未调用停止进程接口。插件当前只支持 Claude Code 进程及其子代理/命令，不监控 Codex。入口与状态接口由本机验证，浏览器刷新后的实际界面由用户验收。
- 记录与回退：获取归档、API 提交信息及原始源码保存在 appdata `operations/agent-monitor-install-20261022-235125/`；本机插件列表/启用状态属于运行数据，不随 Git 同步。可通过设置里的插件卸载移除，无应用源码、DB schema 或模型历史迁移，不需要回退此前 Esc 修复。插件含停止进程功能，卸载或修复不应调用该功能来验证。


### 2026-10-23：静态资源发布脚本渐进迁出 R2（未发布新前端）

- 目的与来源：按用户要求，先修改未来发布流程，暂缓删除旧 R2 静态资源；无上游 PR。
- 所属路径：`deploy/static-cdn.json`、`deploy/publish-static.mjs`、`deploy/publish-frontend.py`、`deploy/cache-frontend.py`、`deploy/README.md`；共享 NAS 发布实现位于旁侧 `cloudflare-sites/scripts/assets.mjs` 与 `edge-request.mjs`。
- 新发布使用 `/cloudcli/v2/` Workers Static Assets，保留全部新历史哈希，资源上传及公网 CORS/解压后 SHA256 验证先于 HTML。`/cloudcli/v1/`、旧 R2 对象及其他前缀保持不变，客户端 API 与普通电脑的默认构建不变。
- 本次状态：只修改发布脚本与文档，不发布当前开发版本，不删除 R2。后续多个版本发布后检查引用和访问数据，再决定清理；无自动删除任务。
- 回滚依赖：旧 HTML 依赖保留的 `/v1/` R2，新 HTML 依赖 appdata 中保留的 `/v2/` 静态资源。回退脚本时需成组恢复 CDN base、发布器、缓存清理白名单；不要删除已被新版引用的 Worker 路由或资源。

### 2026-10-25：预检缓存后续修复

用户确认由服务器禁止业务响应缓存，替代请求侧强制 no-store，以允许 Chromium 复用跨域预检许可。入口 `/api` 的响应缓存中间件覆盖成功与错误，SSE 保持实时；前端固定版本参数避开旧缓存。归属：`server/modules/auth/response-cache.middleware.ts`、`server/index.ts`、三个 SSE 路由、`src/shared/api.ts`。来源：本地排查 Chromium 预检控制器；无上游合并。前后端需配套升级，回滚须恢复前端 no-store，NAS 继续保留 Nginx no-store。详见 [请求流量记录](browser-backend-traffic.md)。

## 2026-10-27 OpenCode 永久删除后被重新同步修复

- 目的：OpenCode 会话保存在共享 SQLite 数据库，索引的 `jsonl_path` 刻意为 NULL。原永久删除只移除 CloudCLI 索引和独立历史文件，未删除 OpenCode 原始记录，导致下次扫描重新导入。
- 所属路径：`server/shared/interfaces.ts` 的可选 `IProviderSessions.deleteFromStorage` 为共享存储提供按原生会话 ID 删除的契约；`server/modules/providers/list/opencode/opencode-sessions.provider.ts` 使用 `opencode --pure session delete <id>` 并验证原始记录确已消失；`server/modules/providers/services/sessions.service.ts` 在明确选择永久删除磁盘记录时先调用该契约，失败保留索引，成功后清理历史缓存。不会删除整个 opencode.db，归档和显式仅删除索引的行为保留；运行中的已跟踪会话拒绝磁盘删除。
- 来源：本地排查，不涉及上游合并。用户反复删除的 LUNA_OK 会话仍为 2026-09-08 的旧测试，未产生新的模型调用。2026-10-27 已通过原生 CLI 删除该特定旧会话，再删除 CloudCLI 索引；连续两轮项目同步后会话查询均为 404。原始导出仅保存在 appdata 的私有操作目录，不进入 Git。
- 验证：既有 `server/modules/providers/tests/opencode-sessions.test.ts` 增补成功删除后反复同步不复活、区分 app/native ID、保留其他会话、幂等、CLI 失败/虚假成功时保留索引及归档/仅删索引不调用原生删除的回归；OpenCode 与既有 Codex 删除回归共 29 项：28 通过、1 既有跳过，类型检查、lint、前后端构建通过；CLI 进程复用 cross-spawn 的 Windows .cmd/PATHEXT 支持。不调用真实模型，不运行浏览器自动化。
- 发布与回退：此次针对旧记录的数据清理已在 NAS 生效，无需重启；通用后端代码仍须另行发布和重启才能处理后续 OpenCode 永久删除。回退代码需成组恢复接口、Provider、Service 和测试；没有数据库结构迁移，原生 CLI 删除的会话不会因回退代码而恢复，需要时使用私有导出恢复。OpenCode CLI 不可用、版本不支持删除或存储路径不一致时返回错误并保留索引，不伪报成功。

## 2026-10-27 Codex 异步提问选择框适配

- 根因：截图对应原始 Codex rollout 的 `request_user_input_async` 调用；原生 `AgentMessage` 带有 `delivery: async`、`questions: [{title, options}]`。旧适配只处理阻塞式 `item/tool/requestUserInput`，没有传递异步消息的结构化问题。已在本机 CLI 生成的协议 `v2/ThreadItem.ts` / `AsyncUserInputQuestion.ts` 核对字段；没有从 Markdown 项目符号猜测问题。流式最终文本与正式消息去重还可能丢掉后来到达的选项元数据。
- 归属：`server/modules/providers/list/codex/{codex-app-server.runtime,codex-sessions.provider}.ts` 同时传递实时问题、恢复 rollout `item_completed/AgentMessage` 的历史问题，并隐藏重复的工具编排行；前后端 `shared/types.ts` 增加序列化问题字段。`src/modules/chat/transcript/{MessageComponent,AsyncQuestionCard}.tsx` 显示单选、自定义回答、提交等待/错误重试；`useChatMessages` 标记已有后续用户消息的旧卡片为只读，`useSessionStore` 去重时保留结构化选择项，导出仍保留原始文本。
- 答复语义：经 `TranscriptSessionContext` 和 `useChatComposerState.submitQuestionAnswer` 使用普通聊天发送或现有持久化队列；不冒充原生阻塞工具的 permission decision，不自动执行重启等操作。保留独立草稿、附件和编辑状态；忙碌时排队、后台发送确认、鉴权、模型偏好与会话隔离继续走既有机制。其他设备/刷新从后续用户消息判断旧问题结束；异步问题没有服务端“阻塞等待”状态。
- 来源：本地协议适配修复，不涉及上游合并；既有阻塞式 GUI 提问开关、接收与恢复逻辑保留。前端语言文案位于 en/zh-CN/zh-TW 的 chat.json。
- 验证：后端 Codex 定向 88 项通过；前端全量 132 文件 / 990 项通过，类型检查、lint 和前后端构建通过（保留既有警告）；结果见 appdata `operations/async-questions-20261027`。覆盖结构化问题实时/历史恢复、旧卡片只读、自由文本、失败重试、重复提交防护、发送/排队不清空既有草稿和附件、流式去重保留选项。不运行浏览器自动化或收费模型调用。
- 发布与回退：用户已明确要求部署后重启。新前端已由既有发布器发布，后端编译模块通过独立维护进程在活动会话归零后安装并重启；最终状态以 appdata `operations/async-questions-20261027/backend-restart-result.json` 为准。按最新交付偏好不做批量公网/视觉验收，用户自行检查 `https://agent.mrtreasure.cc/`。需要前后端成组升级后再手动验收，单独升级前端无法取回旧后端丢掉的 questions；此前截图所属的历史问题可由新历史读取器恢复。回退需成组恢复传输字段、适配器、前端卡片/上下文/发送桥接及测试，无数据库迁移，无模型或系统提示词修改。

- 2026-10-27 发布器验收策略：`deploy/publish-static.mjs` 仅在 `CLOUDCLI_VERIFY_PUBLIC_ASSETS=1` 时启用批量公网验收。旁侧 `cloudflare-sites/scripts/assets.mjs` 增加 `verifyPublic` 可选参数，其他调用者默认行为保持不变；跳过时不伪造已验证记录，仍保留发布锁、资源凭据/尺寸扫描、不可变文件校验、鉴权边界、旧资源保留及资源先于页面的发布顺序。回退副本位于本次 appdata 操作目录 `assets-publisher.before.mjs`。


## 2026-10-28 Codex 网关模型按需发现

- 来源：C137 本地改进，非上游合并；不修改官方对比基线。修复 CPA `/models` 已有新模型而 CloudCLI 静态目录没有的问题。
- 后端归属：`server/modules/providers/list/codex/codex-models.provider.ts` 从当前电脑 Codex 配置（支持 `CODEX_HOME`）选中的 `model_provider` / `base_url` 请求 `/models?client_version=cpa`（兼容返回 `models` 的 Codex 目录和返回 `data` 的普通网关），凭据仅在服务器内存使用，禁止跟随重定向。不读取本机密码本，不硬编码 NAS 域名或 key，不发推理请求。
- 使用 `experimental_bearer_token`、`env_key` 或明确要求 OpenAI API 鉴权时的本机 `auth.json` API key；不转发 ChatGPT OAuth 凭据。无自定义网关的同源/普通电脑继续使用内置目录。
- 成功结果按配置端点和身份缓存 60 秒，并发请求合并；5 秒请求超时、8 MiB 响应上限（完整 Codex 目录含官方指令模板，实测约 1.01 MiB；仅提取模型元数据返回浏览器）；失败保留该配置的上次成功目录并冷却 30 秒，无成功结果时用内置目录。无独立定时任务。
- `isDiscovered` 表示模型被当前配置的网关列出，不是模型厂商认证；同 ID 的手动记录仍保留 `isCustom`/`recordId` 供管理，但选择器不再显示 Custom 徽标（归属 `composer/ModelGroupList.tsx`、`modals/CommandResultModal.tsx` 及共享模型类型）。自动发现添加 GPT/o 系列与 Codex 文本模型，排除图像、音频、嵌入等非本链路模型；保留内置项、现有默认值及已声明的推理档位。从完整目录的 `supported_reasoning_levels` / `default_reasoning_level` 同步档位及默认值；新增模型无可信档位信息时不猜测，使用提供方默认值。旧手动条目未声明 effort 时继承上游能力，有明确声明时保留用户覆盖。Terra 实测上游声明 low/medium/high/xhigh/max/ultra、默认 low。成功刷新时自动发现项按最新响应重建，内置与手动项不会被上游删除。
- `server/modules/providers/services/provider-models.service.ts` 合并手动目录时同 ID 以手动记录为准，保留可编辑性、顺序、默认与 `CUSTOM_MODELS_ONLY`。启用“仅使用我的模型”时依旧只显示手动项，不擅自放开过滤。
- 前端归属：`src/modules/chat/hooks/useChatProviderState.ts`。按老大本次澄清，仅在页面加载/刷新时读取目录，保留并发合并，移除打开菜单、焦点、可见性和网络恢复触发；无持续轮询。服务端 60 秒缓存仍保留，间隔不足 60 秒的页面刷新可复用目录。
- 回退：恢复上述后端文件和前端回调改动，重新构建发布；手动模型 SQLite 数据无需回滚或删除。NAS 服务需更新后端运行产物并安全重启，Mac/Windows 同步源码后本机构建/重启才生效；每台电脑继续使用自己的 Codex 配置与凭据。

- 补充核对管理后台现有方案：`language-learning-platform/apps/backend/src/modules/admin/cpa.ts` 的 `loadAccountModels` 走 CPA 管理接口账号目录，`cpa-pricing-store.ts` 仅持久化 id/name/type 和价格，不存 reasoning 能力；该流程不是 CloudCLI 的元数据来源，本次未改动管理后台或 CPA 服务。CloudCLI 直接复用现有的 Codex 完整目录协议解决档位丢失。


## 2026-10-28 思考强度菜单本地化

- C137 本地修复：`src/modules/chat/composer/ComposerModelMenu.tsx` 按稳定 effort 值显示本地化档位名和说明；补齐 `composer` 下的标题、默认项、快速模式、加载和无障碍名称。英文保留英文，未知档位/说明回退原文；不改变 API 发出的原始 effort 值。
- 简体、繁体及英文文案归属 `src/modules/i18n/locales/{zh-CN,zh-TW,en}/chat.json`。上游新模型经现有目录接入时直接复用本地翻译，不将服务端全局改成中文，不改变推理能力和档位。
- 只需更新前端资源，无后端升级/重启；回退上述菜单和本地化键并重新发布前端。其它电脑同步后重建前端生效。


## 2026-10-28 对话文件下载入口按预览能力显示

- 老大明确交互：对话 Markdown 中能直接打开的文件只显示打开链接；不能预览的压缩包等二进制文件才显示旁侧下载入口，点击文件名也继续下载。
- 归属 `src/modules/chat/transcript/WorkspaceFileLink.tsx`，复用编辑器同一套 `isBinaryFile` / `getPreviewKind` 能力判断，保留行号路径解析、鉴权下载、原始字节、错误重试和并发保护。目录、外部链接、没有项目上下文的链接沿用原逻辑。
- 来源：C137 本地交互调整；定向验证归属 `src/modules/chat/tests/fileReferenceLinks.test.tsx`。文本、Markdown、源码、PDF、图片及支持的音视频不再显示多余下载按钮。
- 只需发布前端，无后端重启或数据迁移。回退该链接组件的条件判断并重建发布即可。


## 2026-10-28 异步问题回答直接插入当前回合

- 修复老大反馈：`AsyncQuestionCard` 原复用普通消息流程，Codex 忙碌时把回答保存到普通队列，用户必须再点“立即插入”。现提交回答一次即调用鉴权 `POST /api/providers/sessions/:sessionId/answer`，不消费、不合并现有排队消息；保留输入草稿、附件和编辑状态。
- 后端归属：`server/modules/providers/provider.routes.ts` 仅解析 content/requestId；`services/provider-runtime.service.ts` 从会话记录确定 Codex、核实当前 native turn 并调用已有 steer；`list/codex/codex-app-server.runtime.ts` 继续使用 `turn/steer` / expectedTurnId，不 abort、不新建回合。每个回合按请求 ID 合并并发和重复回答；保留成功/不确定结果直到回合释放，明确的 native 拒绝允许重试；同 ID 改内容拒绝，最多 256 条插入记录以约束内存。
- 前端归属：`src/shared/api.ts`、`chat/hooks/useChatComposerState.ts`、`chat/context/TranscriptSessionContext.ts`、`chat/transcript/AsyncQuestionCard.tsx`。卡片保持显式“发送回答”确认，提交到活跃 Codex 时等待服务器确认后关闭；相同卡片重试复用请求 ID。活动回合消失/不支持 steer 时显示失败并保留卡片，不悄悄排队；会话真正空闲后仍可按正常新消息发送。
- 定向测试：provider route/runtime 与 Codex mock app-server 覆盖参数、活动回合消失、重复/并发输入、不确定响应去重与不中断运行；卡片/composer 覆盖立即插入、原队列和草稿附件保留、失败重试。无真实模型调用或浏览器自动化。
- 来源：C137 本地交互修复。需前后端同时升级；新前端面对旧后端会保留卡片报错，不能误报已经送达。回退本节归属文件并重建/发布前端、安全重启后端即可；无数据库迁移。


## 2026-10-29 Codex 原生子 Agent 查看插件

- 来源：C137 本地实现，按老大提供的原生 Agent 列表接入；未合并上游或改变比较基线。插件名称 `codex-agents`，标签“subAgent”。只读当前机器原生 SQLite 索引及 rollout，展示任务/父会话/模型/最近工具和结果，按运行中、已结束、待确认分组，支持当前项目过滤、搜索与分页。
- 数据端归属 `local-plugins/cloudcli-codex-agents/src/{reader,server}.ts`，manifest/package/锁文件与 README 同目录。只读 `CODEX_HOME` 或用户目录，支持 NAS 原生会话软链接；客户端只传 Agent ID，不接受文件路径读取。屏蔽内部审查线程和 fork 父历史；不展示 base instructions / 加密正文 / 原始思考，不调用模型，不对原生状态写入或取消任务。
- 页面归属 `src/modules/codex-agents/`，跨端 DTO 和主机 API 契约在 `src/shared/types.ts`；插件宿主 `src/modules/plugins/{PluginTabContent,PluginIcon}.tsx` 为此内置插件从 Vite/Cloudflare 哈希资源加载 UI 和 Lucide 图标，保留外部插件的既有鉴权资源加载。RPC 错误保留 HTTP 状态供现有自适应同步识别身份失效。
- `server/modules/plugins/plugin-process.service.ts` 仅增加非秘密 `CODEX_HOME` 路径透传，不传递宿主密钥环境。运行数据经现有鉴权插件 RPC 访问，worker 仅回环监听；不发布 SQLite、会话或提示词到 Cloudflare。
- 列表40条/页，尾部最多128KiB；详情读取最多1MiB、最近80项、每项4000字符，mtime/size 缓存限制400项。单轮RPC合并列表与选中详情；revision 未变化只返回标记。运行5秒、空闲20秒、隐藏60秒，离线暂停，退出当前工作区或停用插件后停止请求，失败沿用有抖动且上限120秒退避；不新增周期业务任务。
- 状态边界：完成/停止取原生结束事件；开始/工具事件后两分钟无活动改标待确认，不把旧记录误报为正在运行。不提供臆造的原生终止控制或发消息。展示数量是当前已加载数据，不是所有历史的统计总数。
- 需发布前端并安装/启用插件；自定义 CODEX_HOME 的兼容需更新宿主后端并安全重启。普通默认目录可立即启用插件 worker，不必杀正在运行的会话。Mac/Windows 同步源码、安装构建插件并使用各自原生数据；Node需>=22.13。
- 回退依赖：停用插件即可撤下入口并停止 worker；可移除安装副本并恢复上述宿主加载改动。无数据库迁移，不删除原生记录或其他插件。界面验收留给老大，不进行浏览器自动化或全量公网验收。


## 2026-10-29 仪表盘 RPC 路由兼容与 subAgent 简称

- 来源：C137 本地修复。仪表盘 worker 已正常运行，但 `authenticatedFetch` 携带的固定 `__cloudcli_transport=2` 查询参数经宿主 RPC 转发后，被插件对 `request.url` 的精确匹配误判为不存在；直接 `/metrics` 返回200，带参数返回404。`local-plugins/cloudcli-host-dashboard/src/server.ts` 改用 URL pathname 匹配，仍只允许 GET `/metrics`，不删除浏览器传输参数、不改变鉴权或 no-store，也不暴露主机端口。
- `local-plugins/cloudcli-codex-agents/manifest.json` 与 `src/modules/codex-agents/CodexAgentsPanel.tsx` 将标签、页面标题及无障碍名称统一为 `subAgent`。内部 `codex-agents` ID、原生数据读取与同步能力保持原有契约。
- 发布依赖：重建发布插件，并仅停用/启用仪表盘插件以重载 worker；名称需发布前端及插件 manifest 后刷新页面。无需重启主后端或中断模型会话。Mac/Windows 同样需更新插件及前端。无数据库迁移；回退上述文件后重建发布插件和前端即可。
- 定向验证：仪表盘既有轮询单测1项与指标单测4项通过；构建后独立 worker 的普通/携带传输参数/额外查询参数 GET 均200且 no-store，POST/未知路径/子路径均404。两插件构建、主项目类型检查、lint和前端构建通过；保留既有 lint 警告及大包提示。没有浏览器自动化或真实模型调用。源码完成不表示运行实例已发布，发布结果由操作记录确认。


## 2026-10-29 subAgent 项目活动与任务检查器

- 来源：C137 本地实现，按老大要求由子 Agent 完成，使用 `finesse-ui` 的 product / AI-console 方案重设计。沿用应用背景/边框/字体 token；默认当前项目、活动优先，历史折叠，右侧展示任务检查器，命令输出按需展开；不新增图片、字体或视觉验收门槛。
- `src/modules/codex-agents/context/CodexAgentsContext.tsx` 是当前工作区唯一查询调度者；`CodexAgentsActivity.tsx` 在外层项目头展示运行任务名和最近动作，点击进入 `subAgent`。`WorkspaceMain` 挂载 Provider 并按认证身份隔离，插件禁用、退出项目或登出停止请求；不会因切换 Claude/新会话而漏掉同项目 Codex 后台任务。`PluginTabContent` 对此原生插件直接渲染宿主 React 组件，独立插件包仍有自己的 Provider。
- 当前项目默认 5秒活动 / 20秒空闲 / 60秒隐藏同步，离线暂停、恢复立即同步，失败有上限退避；头部与面板共用一份状态，详情仅面板打开时读取。全部项目模式仍只显示头部当前项目中已加载的任务，不将分页部分记录冒充全局统计。刷新替换已加载页，避免旧 merge 留下被清除记录；清除期间的旧在途结果通过 epoch 丢弃。
- `local-plugins/cloudcli-codex-agents/src/history.ts` 在用户目录 `.claude-code-ui/plugin-state/codex-agents/` 持久保存账户哈希文件，仅保存原生线程 ID、项目、revision；目录0700、文件0600，同 worker 同步读改写/临时文件原子 rename 防并发覆盖。`server.ts` 的 POST `/agents/clear` 只接受最多100条已完成/停止/失败且 revision 匹配的记录；运行/待确认/变更任务拒绝409。清除只从面板移出，原生索引和 rollout 不改；活动或原生记录再次变更时自动恢复显示。
- 身份由 `server/modules/plugins/plugins.routes.ts` 从既有鉴权中间件的 `req.user.id` 生成内部 `x-plugin-user-id`，仅传给该插件。客户端同名头不透传，不广播 token、不向 worker 发送 Authorization/Cookie；旧宿主没有此头时仍可读列表，但清除明确503，需更新宿主并安全重启。身份隔离依赖宿主鉴权，不信任客户端 body/query 指定账户。
- 原生能力核实：本机 CLI help 有 `codex delete --force UUID`，生成协议含 `thread/delete`、`thread/archive` 和 `thread/unsubscribe`。这些并不能证明独立插件/另起 CLI 能释放既有宿主 app-server 的子线程资源，因此本轮不调用它们、不删 SQLite 行、不改 rollout、不杀进程；清除返回 `nativeHistoryDeleted:false/resourcesReleased:false`。真正资源释放由所属 Codex 管理，面板不把任务完成当成已确认释放。
- 仪表盘上一节 pathname 修复已发布：鉴权真实带 `__cloudcli_transport=2` RPC200、无身份401，且主后端 PID 未变。此重设计、持久清除和身份头的新发布状态以本轮操作记录为准。
- 验证：6项前端定向测试（共享查询/清除同步/禁用/头部连接/仪表盘），4项后端插件测试（含伪造身份覆盖、无身份和无凭据透传）通过；隔离 native SQLite/rollout fixture 验证列表/详情 revision一致、清除跨worker重建持久、账户隔离、私有权限、活跃及待确认拒绝、活动恢复和原始数据保留。无收费模型或浏览器自动化。
- 回退：停用插件可撤入口与worker；恢复此模块、宿主原生插件分支/项目头与 `plugins.routes.ts` 后重建发布并安全重启。无数据库迁移；保留原始会话历史。若要恢复全部已移出面板的记录，可在停用插件后移走本插件账户状态文件再启用，不删除原始 Codex 数据。Mac/Windows 需同步源码，重建插件与前端，并更新各自宿主。


### 2026-10-29 历史勾选批量清除

- `CodexAgentsPanel.tsx` 的已结束记录增加独立复选框，提供“全选/取消全选”和“清除所选（N）”；全选仅包含当前已加载且搜索匹配的已结束记录，不隐式包含未加载、被搜索隐藏、活动或待确认任务。超过100条明确禁用清除并提示取消部分勾选，不静默截断。详情仍可单条清除。
- 确认框显示条数，提交时从最新快照取得所选已结束记录及 revision；轮询只剔除不再匹配/不存在/非已结束的选择，不因快照对象更新清空有效勾选。项目或身份切换清理选择。`CodexAgentsContext.tsx` 清除返回成功 ID 或 null，失败保留勾选和确认，成功只移除已成功清除的选中项。
- 本项只需更新前端；不改变后端持久标记、100条限制或原始历史与资源释放语义。回退上述两个前端文件并重建发布即可。
- 验证：既有共享状态定向测试2项、类型检查、定向lint及前端构建通过；未新增测试、未运行浏览器自动化。小屏批量工具栏允许换行，避免按钮与数量溢出。源码完成，发布状态由本轮发布记录确认。


### 2026-10-29 待确认记录可显式移出面板

- 老大 Mac 截图的旧记录均在待确认分组，没有复选框，是前端与 worker/history 的“仅终态可清除”限制；并非据此证明 Mac 未更新。未访问 Mac 原始数据，无法断言六条记录各自缺少哪一种结束事件。旧记录无可验证终态或近期活动超过两分钟时继续保守标为待确认，不按58～97天的年龄假定已完成。
- `CodexAgentsPanel.tsx` 对待确认组增加同样的单条复选框、分组全选/取消全选、批量数量确认；全选只包含本组当前已加载且匹配搜索的记录，保留100条限制及失败保留选择。确认与分组文案明确“仅移出面板，不停止任务；有新活动会恢复显示”。已结束组交互保留，运行中仍无清除操作。
- `local-plugins/cloudcli-codex-agents/src/{server,history}.ts` 的允许移出列表统一为 completed/stopped/failed/unknown，仍校验当前revision、身份及100条上限；unknown标记持久保留，但新原生记录变更或状态回到running会恢复显示。不修改原生历史、进程或资源释放语义。
- `reader.ts` 本机旧原生文件可见 assistant message 的 completed/final_answer，但无ID消息可能继承父历史；仅在明确同child thread_id时补充该终态证据，child session_meta+task_started仍不足以确认无ID消息归属，不据此推断。旧用户消息、旧工具调用或现代 item_started/工具活动出现在终态后，会恢复running，再沿用两分钟无活动降待确认规则。当前Mac截图不是此兼容分支的实测。
- 来源：C137 本地修复，无上游合并。需发布前端与重建插件并仅重载 codex-agents worker；宿主身份头已在上轮生效，本次无 server/ 修改或主后端重启。回退这四个插件/前端源文件后重建发布即可；无数据库迁移，历史标记与原生数据保留。
- 验证：既有共享状态2项通过；隔离SQLite/rollout与持久标记15项、编译worker真实HTTP7项通过，覆盖无ID父继承不推断、明确同child ID完成、新user/tool恢复running、unknown持久移出/账户隔离/新活动恢复、stale及running409。类型检查、lint、插件构建及主项目client/server构建通过（保留既有规则警告与大包提示）。未执行浏览器自动化、收费调用或Mac远程验证；此处仅记录源码和本地检查完成，发布由父Agent操作记录确认。


## 2026-10-29 新建项目目录浏览与中文补齐

- 来源：C137 本地修复。显式配置 WORKSPACES_ROOT 为文件系统根目录时，目录选择器的默认 ~ 被展开到该根，但浏览调用误用工作区创建校验而报 system-critical 错误。`server/modules/file-tree/file-tree.service.ts` 仅允许将已配置的文件系统根作为目录导航容器；其他路径继续走原有只读根与工作区策略，创建目录、项目注册、编辑权限不变，系统目录仍受限制。
- `src/modules/project-creation-wizard/FolderBrowserModal.tsx` 根目录只允许浏览下级，禁用“使用此文件夹”；加载中或失败时不允许提交当前路径，失败不再同时显示空列表提示。取消/关闭按钮改用已有中文键；常见目录错误按 HTTP 状态本地化。`utils/workspaceApi.ts` 保留错误状态并复用统一错误解析器。
- `src/modules/i18n/locales/{en,zh-CN,zh-TW}/common.json` 补齐目录选择器全部键及简繁浏览入口，保留默认同源及各机器工作区配置，无 NAS 路径硬编码。
- 验证：22项后端定向检查、133文件/995项前端既有测试通过；编译服务模拟验证根导航2项及根创建/系统目录/越界拒绝3项；简繁翻译键与中文内容检查通过。类型检查、lint、前后端构建通过，无浏览器自动化或收费模型调用。
- 发布需前端更新及后端服务文件重建、安全重启；Mac/Windows 需同步源码并各自构建重启。回退以上源文件后重建前后端即可，无数据迁移；部署状态见本轮操作收据。


## 2026-10-29 默认目录设置

- 来源：C137 本地功能。设置→外观增加“默认目录”，允许绝对路径或~，保存前调用既有鉴权目录浏览接口确认存在、可访问并规范化；留空恢复服务器默认起点，不改变工作区读写边界。
- 归属：`src/modules/settings/DefaultDirectorySetting.tsx`、`tabs/AppearanceSettingsTab.tsx`、`src/shared/hooks/useDefaultDirectory.ts`、`src/shared/userSettings.ts`、`src/modules/project-creation-wizard/FolderBrowserModal.tsx`，简繁与英文文案位于各语言 settings.json。账户偏好 defaultDirectory 复用现有 user/preferences merge-patch 与镜像/订阅机制，每次打开目录选择器从该位置开始，不添加轮询或独立调度。
- 机器边界：路径保存在连接服务器的账户偏好库，不随源码同步；NAS 本地已将当前账号 defaultDirectory 保存为 /vol1/1000 并读回验证其他偏好保留。公共默认值为空，普通电脑仍使用自身服务器的默认工作区，不硬编码 NAS 路径。
- 只需发布前端，现有后端接口无需升级或重启；Mac/Windows 同步前端后可在各自服务器设置目录。回退上述前端文件并重建发布，或将该账号 defaultDirectory 置空即可恢复旧起点，无数据库结构迁移。
- 验证：133文件/995项既有前端测试、前后端类型检查、lint及前端构建通过；NAS使用现有API验证目录浏览、偏好保存与读回，并核实未修改其他偏好。未进行浏览器自动化；界面由老大手动验收。
- 最终保存采用服务端成功回执后仅更新该键的镜像，避免整体重新hydrate覆盖其他待提交偏好；追加14项既有偏好/设置定向检查通过。前端已发布，NAS账号设置已读回；未执行浏览器交互验收。


## 2026-10-29 Codex 压缩后运行锁与回合恢复

- 来源：C137 本地修复。NAS“日常对话”原生记录显示2026-10-29北京时间15:39:39开始压缩回合，15:41:21写入compacted与task_complete；15:49:28新发送仍被CloudCLI已有active run拒绝。截图ID中bee2与be12易混淆，已通过原生会话映射确认同一对话；没有把该现象误报为Mac实例问题。
- `server/modules/providers/list/codex/codex-app-server.runtime.ts` 原通用通知处理在尚未收到回合ID时允许任何通知绑定turnId，恢复后的旧tokenUsage等通知会污染压缩回合身份，真正turn/completed随后被过滤。现在只允许turn/started或turn/start响应绑定；保留完成通知早于RPC响应的既有终态与新回合接续行为，不将自动压缩item当成整个任务完成。
- 增加原生权威校准：收到精确thread的idle状态，或同会话新请求遇到本地占用时，合并一次thread/read(includeTurns:false)与最近1回合thread/turns/list(itemsView:notLoaded)；仅确认原生idle及属于本次运行的completed/failed/interrupted终态后释放本地运行。旧回合或active/未知/接口失败均不解锁；不按超时清空、不调用模型、不传整段历史，不创建周期任务。
- 验证归属 `server/modules/providers/tests/codex-app-server.runtime.test.ts`：模拟旧usage先到、压缩后继续发送、自动压缩后继续输出、遗漏结束通知的idle校准、并发idle通知合并和旧回合拒绝。既有早终态/下一回合清理、取消/重连注册及协议回归一并检查；没有收费模型或浏览器自动化。
- 官方网页检索工具不可用且OpenAI文档页面返回403，本轮协议以本机codex-cli0.163.0生成的JSON schema核实；未变更CLI、模型或CPA配置。较旧CLI若不支持元数据校准接口则保守保留占用，生命周期绑定修复仍生效。
- 无前端或数据库迁移；需重建并更新后端runtime.js及map，在活动任务结束后安全重启CloudCLI。保留原始会话，不自动重发此前报错的用户输入。Mac/Windows需同步并各自构建重启。回退本节runtime及测试文件后重建后端并安全重启即可。
- 本轮结果：112项后端定向回归、前后端类型检查、lint及后端构建通过。NAS已在零活动窗口切换2个后端文件并重启，服务健康、运行状态接口与仪表盘200、未鉴权401；部署收据位于NAS operations/compaction-recovery-20261029，未重放业务输入。


## 2026-10-31 subAgent 大图片记录导致活动误判

- 来源：C137 本地修复。老大“地图攻略”中的 karelia_sample 确已由原生父线程派生，项目匹配正确；在截图时间点重放原始文件前缀，旧128KiB末尾窗口只剩token_count，大图片/工具输出将开始与活动事件挤出，列表因此显示待确认。此问题与未启动子Agent或筛选错误无关。
- 归属 `local-plugins/cloudcli-codex-agents/src/reader.ts`：按64KiB块向前扫描，跳过超过64KiB的整行而不拼接/解析图片正文；每次最多扫描8MiB与列表128/详情256条元数据。文件追加时复用已确认状态、有界摘要；保留400项缓存、列表3项与详情80项/单项4000字符响应限制。保留原有路径约束、父记录过滤、最近2分钟无活动转待确认规则。
- 同线程token心跳只延续已有运行证据，不将已完成任务重新置为运行。文件inode替换或截断后不沿用旧状态；公开revision格式保持兼容，避免清理标记因版本升级而失效。冷读超过扫描上限且没有执行证据仍诚实显示待确认，不用mtime假称进程存活。
- 验证：私有隔离SQLite/rollout检查11项（跨大行、冷读、追加保留、超上限保守状态、完成后心跳、响应大小、inode替换）；既有8项原生读取fixture及4项插件宿主测试通过。类型、lint、插件构建与真实原生只读查询通过，karelia_sample 当前识别为running且详情可读。没有收费模型、浏览器自动化或真实记录删除。
- 只重建发布 codex-agents 插件并重载其只读worker；前端和主后端无需重建或重启，不影响原生执行或其他插件。Mac/Windows需更新本插件源码、构建并重载worker。回退reader后重建并重载插件即可；无数据迁移，不更改已有清理标记。其他Agent正在修改的public/sw.js及既有NAS文档内容保留。
- 已发布并只重载codex-agents worker；真实鉴权列表/详情200、未登录401，主后端PID未变。检查期间该Agent持续运行，22:28:23原生完成后列表与详情均显示completed，详情28项活动。界面请刷新并展开已结束；部署收据保存在NAS operations/subagent-reader-20261031，未提交或推送。

### 2026-11-02 subAgent 标题、任务说明与状态入口纠正

- 来源：C137 用户反馈；不涉及官方升级。父会话使用本机 CloudCLI 的自定义会话标题，不使用原生索引中继承的首条用户内容。任务说明只接受归属于该子线程的 NEW_TASK 指令；加密或缺失时明确提示，不拿父提示词或子线程名称代替。
- 路径：`local-plugins/cloudcli-codex-agents/src/reader.ts`、`src/modules/codex-agents/`、`src/shared/types.ts`、`src/modules/chat/transcript/BackgroundTasksStrip.tsx`、`ChatMessagesPane.tsx`。
- 交互：Codex Agent 状态保留工作区顶部入口，使用状态 badge；移除聊天正文上方重复的 Agent 状态项，命令和工作流后台任务入口保留。
- 发布依赖：前端与本机 subAgent 插件 worker 共同更新；仅重载插件，不中断原生任务。回滚需恢复这两处产物；原生历史、任务执行和面板清除标记不改写。

### 2026-11-02 移除不兼容的 subAgent 明文请求改写

- 用户确认原因与处理：gpt-6.1-sol 对原生保留函数 schema 做一致性校验；删除 collaboration 的 message.encrypted 声明会触发 reserved function schema 错误。此前 ec1f4474 的强制明文方案不可用，立即撤销该请求改写，优先恢复会话正常执行。任务正文仍以原生可读记录为准；密文说明明确提示不可读。
- 路径：`server/modules/providers/services/codex-image-proxy.service.ts` 恢复原生请求透传，删除 schema 及 agent_message 内容改写；`.env.example` 移除可读任务开关。`CLOUDCLI_CODEX_READABLE_AGENT_TASKS` 已不再被生产代码使用，即使旧机器残留 true，也不会启用改写。
- 保留：父会话正确标题、去除重复状态条、顶部 badge、插件读取既有明文、永久删除会话时图片归档清理。未修改 CPA 或原生 Codex，不升级官方 CloudCLI。
- 验证：14 项定向测试全部通过，类型检查、lint、后端构建通过；覆盖 native 工具 schema（含 encrypted:true）、原始 agent_message 内容、推理密文、鉴权、压缩、SSE 与取消行为。使用模拟凭据和本地上游，不调用收费模型。
- 发布边界：NAS 已由用户报告使用 systemd 本机 drop-in 设置 false 并重启恢复；保留该机器本地保护，不把 NAS 配置或路径带入共享默认值。Mac/Windows 更新源码后须重新构建并重启后端，单独刷新页面不能更新已加载服务端代码。
- 回退依赖：不得单独回退到 ec1f4474 的代理实现，否则会重新引入 schema 改写。需要旧功能时保留本次透传修复；没有数据结构迁移。
- 架构关系审查：仍使用现有 CloudCLI → Codex → 已配置上游链路，无新增服务、接口协议或部署依赖，不调整 NAS 拓扑。

### 2026-11-02 清理传输测试污染的项目与对话索引

- 根因：`codex-request-compression.test.ts`、`codex-image-cleanup.test.ts` 在设置临时 DATABASE_PATH 前静态导入应用模块；鉴权模块的导入副作用提前打开正式 SQLite 单例，后续环境变量变更未切换已经打开的连接。前者写入 cloudcli-wire-* 项目和模拟会话，后者留下无会话的测试项目。
- 修复路径：上述两处测试先设置临时数据库路径并创建空文件（阻止旧数据库迁移），再动态导入应用模块；初始化前断言 PRAGMA database_list 的实际连接路径，防止测试写入宿主数据库。仅改测试，无运行时或服务拓扑变化，不需要重启。
- 本机清理：对 data-disk build-tmp 下严格匹配测试目录模式、目录已不存在、无真实原生线程且无活动会话的记录，使用现有项目永久删除 API 清理，共 16 个测试项目及 116 条模拟会话；11 条真实会话保留，原生历史未删除。私有备份与收据位于 appdata/cloudcli/operations/test-isolation-cleanup-20261102，不进 Git。未新增周期任务。
- 来源：C137 本次测试隔离缺陷修复；回退测试代码会重新引入污染，需保留导入顺序和实际连接路径断言。被清理的测试索引仅按需从私有定向备份恢复，不恢复到正常界面。
- 验证结果：24 项定向测试全部通过，类型检查、lint、后端构建通过；清理后重新运行两项测试文件，正式数据库中的测试项目和模拟会话均保持 0，关联测试元数据无残留。


## 2026-11-06 文件树超限降级与 Service Worker 响应修复

- 来源：C137 本地修复。战雷项目 `artifacts` 约 3.4 万个条目触发已有 10,000 条保护，文件树 GET 返回 413（错误正文 118 字节），并非上传过大。
- 后端归属：`server/modules/file-tree/file-tree.{service,routes}.ts`、`server/shared/types.ts`。显式 `lazy=true` 时，超限完整树降级为当前层；`directoryPath` 只读一层，保留每次 10,000 条限制、根边界、排除目录和符号链接约束。未启用 lazy 的旧调用保持原契约。
- 前端归属：`src/shared/api.ts`、`src/modules/file-tree/{FileTree.tsx,hooks/useFileTreeData.ts}` 及中英繁体文案。按展开读取分支，最多 3 个并发，重复请求合并；切换项目、刷新或卸载取消旧请求，分支失败保留其他树条目且仅显式刷新重试。小项目保留完整加载；大项目搜索范围明确提示为已加载内容。单个目录直接子条目超过 10,000 时仍拒绝并显示错误，不扩大内存上限或静默丢条目。
- `public/sw.js` 将资源缓存策略升至 v3。导航离线返回真实 503 HTML Response，不再依赖可失败的 CacheStorage；其他非资源请求交还浏览器，消除缓存未命中返回 undefined 的错误路径。API/第三方请求不缓存，静态资源规则保持现有 MIME/请求模式约束。
- 验证：既有文件树后端 19 项、前端全套 995 项通过；类型检查、lint（现有警告）、前后端构建。真实项目只读服务检查：根 35 条、artifacts 当前层 522 条；越界/排除目录拒绝。独立 Node 模拟验证离线导航、CacheStorage 不可用和 API/第三方旁路；无浏览器自动化或模型推理。
- 发布依赖：前端与 Service Worker 需发布；后端构建需待活动任务安全结束后更新 runtime 并重启。Mac/Windows 需同步源码并自行构建运行。回退上述本次文件变更并按资源先于 HTML 发布；后端恢复原模块构建后安全重启，无数据库变更。GitHub 版本接口网络失败与 i18next 推广提示属于独立事项。
- 本次交付状态：资源和前端发布输入已更新，公网 `/sw.js` 返回 200、与源码逐字节相同且有 Cloudflare 托管头；后端 4 个候选文件已准备，runtime 未改、未重启，因存在活动会话等待维护窗口。详细收据保存在本机 appdata 的 `operations/file-tree-lazy-20261106/`，未提交或推送 Git。
- 老大确认等待其他任务结束后重启：一次性 transient unit `cloudcli-file-tree-idle-restart.service` 每约 60 秒仅检查活动数量，零活动后静默确认 15 秒并在切换前再查一次；接口异常不重启，runtime 文件变化则停止等待以防覆盖。完成后核对真实根目录与 artifacts 分支接口，失败恢复旧模块。该等待进程不设 timer 或开机自启，退出即结束；本机状态见同一 operations 目录的 `idle-restart-status.json`。


## 2026-11-11 官方 v1.37.8 升级与 C137 兼容决策

- 来源：官方 v1.37.8 / `2053f3d7a086fd44f7fe373c913da487629b0a95`，从 v1.37.6 / `c17c2f6d5f7e1e1d47fe37144ce0b2030002e331` 合并（包含 v1.37.7）。旧基线作为历史回退参考保留。
- 老大确认按预检建议升级：保留自定义同名模型优先、CUSTOM_MODELS_ONLY、本机模型/思考档位；合入官方 GPT-6.1 Sol/Terra 元数据，不把 NAS 目录写进公共默认值。归属 `server/modules/providers/{list/codex/codex-models.provider.ts,services/provider-models.service.ts}`。
- 合入官方侧问题（Claude/Codex/OpenCode）、发送菜单、Claude Steer、MCP elicitation、OpenCode SDK/历史分页、归档/删除分离、二进制查看器下载、浏览器文件上传与通知 Webhook。Webhook 默认未配置不发送，通知中不带提示词、正文或错误全文；保留取消通知，Codex 原生 app-server 同样上报取消。
- 发送与审批兼容：`useChatComposerState.ts` 保留 Enter 排队、队列卡片立即插入、GUI 问题直接进入 Codex 当前回合、草稿保护、会话切换保护、Ctrl+K/U 与输入法；新 Claude CLI steer 使用 `steerMessage`，与原生 Codex 的 turn-token `steer` 分开，避免两种签名相互覆盖。归属 provider-runtime.service、shared/interfaces、websocket gateway、ChatComposer 与现有测试。
- 统一 CLI：Codex SDK 0.166.0；Claude SDK 0.3.311、OpenCode SDK 1.19.5，保留 TypeScript 7.0.2 与 pnpm。继续排除项目内 @openai/codex 副本；分叉/侧问题/SDK 共用 CODEX_CLI_PATH 或 PATH resolver，JS 启动器经 Node，原生命令直接执行。模型元数据测试只运行隔离 CODEX_HOME 的 debug models --bundled，不发模型请求。
- 图片与压缩：Codex 侧问题使用独立短期代理路由和 lease，沿用主会话图片保留策略及既有 CPA 压缩；结束释放短期路由，不接管主会话 lease、不覆盖主会话过滤/HTTP 指标。归属 codex-app-server.client、codex-runtime.provider、codex-image-{proxy,context}.service 与 shared/types。
- 文件与界面：保留 WorkspaceFileLink 的鉴权下载、支持预览的类型不外露下载按钮及目录跳转；接入官方按 UTF-8 字符解码链接，合法片段不再被孤立 % 阻断，链接文字不二次解码。保留原生上下文百分比显示、详情 K 单位与 C137 品牌；合入官方软键盘/排版修复。
- 升级前 13 处未提交工作完整带入：文件树超限按展开加载、SW v3 响应回退、图片/压缩测试数据库隔离及维护记录。源码原样快照在升级前检查点 `7134a9b6` 中可追溯；不回退此前已上线行为。
- 验证：前端 166 文件 / 1,247 项通过；后端 1,187 项通过、1 项既有跳过、0 失败。后端测试采用临时数据库、隔离 CODEX_HOME、模拟 app-server/SDK；SDK 专用测试显式 sdk 模式，不误走 NAS 默认 app-server。类型检查、lint（警告）和前后端构建通过；不运行浏览器自动化或真实模型验收。
- 运行实例与回退：本节记录源码升级，NAS 前后端运行实例尚未按本次升级发布。发布需部署前检查活动任务，并保留同源/分离部署与资源先于 HTML 的顺序。可回退到升级前检查点重新构建；不要自动恢复数据库覆盖升级后的新会话。新增侧问题是进程内状态，不新增周期任务；Webhook 使用已有 endpoint 表。Mac/Windows 需同步源码、pnpm install --frozen-lockfile、构建并按各机 CLI/凭据配置重启。


### 2026-11-16：CloudCLI API 双栈入口

- 目的：API 域名原为指向仅有 IPv6 的 CPA CNAME，且 CloudCLI 的 Nginx server 只监听 IPv6，导致纯 IPv4 客户端没有可用入口。
- 归属：`deploy/agent-api.conf` 增加 NAS LAN IPv4 `192.168.31.110:15433`，保留 IPv6 15432、证书、Origin 限制、鉴权、600 秒合法预检缓存和 SSE/WebSocket 无缓冲；仅 NAS 部署模板，默认同源开发不变。`deploy/configure-cloudflare.py` 将 API 的 DNS-only CNAME 改为 `nas.mrtreasure.cc`，复用现有 DDNS，不新增周期任务。`deploy/README.md` 记录 IPv4 的公网/内网端口区别。
- 配置：同步现有 ai-edge-proxy 源配置、NAS edge 输入及实际合并配置，检查后在现有 static-server 容器内平滑 reload；容器未更换，CloudCLI 后端 PID 不变。PostgreSQL 的 IPv4 15432 映射不动；路由器既有 TCP WAN15432→NAS15433 和其他转发不动。
- 来源：本地 NAS 部署修复，无上游合并或依赖升级。
- 验证：本地 IPv4/IPv6 TLS 健康 200、匿名 API 401、合法 Origin 预检 204（max-age 600）、非法 Origin 403；IPv4 登录 200、鉴权状态查询 200、聊天 WebSocket 101，未发送模型消息。DNS 已读回双栈。首次公网探测超时，路由器已正确 DNAT，但 NAS 网卡普通抓包看不到 SYN；进一步确认 fnOS 原生 XDP 防火墙在网卡前置过滤，默认拒绝入站且没有 15433 规则。获老大单独 sudo 授权后只读核对主机过滤器，并经现有 fnos-api 原生 `appcgi.security.firewall.getting/setting` 接口新增一条 IPv4 入站 TCP15433 放行（memo=`CloudCLI IPv4 API`），完整保留原有 13 条规则、默认拒绝及其他设置；没有新增 iptables 绕过、重启安全服务或修改数据库端口。修复后独立公网 IPv4：健康 200、匿名 API 401、合法/非法预检 204/403，TLS 校验 0；公网首字节约 47–85 ms（单次探测，非性能承诺）。
- 回退依赖：本次私有备份 `appdata/cloudcli/backups/ipv4-20261116-102933/`；按文件哈希核对后恢复本次 listener/CNAME 及持久化脚本，nginx -t 后 reload。防火墙回退通过原生接口仅移除本次 memo/端口完全匹配的规则，保留之后新增的规则；不要整体覆盖旧规则快照。不要覆盖之后其他 Agent 更新，不停其他服务，不通过改数据库端口回退。


## 2026-11-16 官方 v1.37.9 升级与 C137 兼容

- 来源：官方 v1.37.9 / `f86543fad81d5687bea98644b752fa08fa0da538`，从 v1.37.8 / `2053f3d7a086fd44f7fe373c913da487629b0a95` 正常合并，保留官方祖先关系。IPv4 修复先保存为 `2b9323f5`，回退标签 `c137-before-v1.37.9-20261116`；原 v1.37.8 基线仍为历史参考。
- 官方变化：排队消息在运行结束事件后立即发送、按会话隔离的定时消息派发（#1697/#1763）；侧栏旧会话滚动加载与 fork 树（#1784/#1621）；后台停止结果确认、Escape 菜单/重命名保护、异步发送后只清理原会话（#1762/#1791/#1775）；问题面板保留用量入口、侧问思考过滤/分段（#1785/#1767）；Claude 固定模型版本、MCP attended API、OpenCode v2/JSONC 配置、Linux deb 和土耳其语。官方发布说明未声称修复通用内存增长。
- 冲突适配：只按具体冲突块兼容，未删除已批准功能。`useChatComposerState.ts` 同时保留 preserveDraft/onAccepted、GUI 问题直达、原生队列插入和官方跨会话上传清理隔离；官方百分比按钮测试按 C137 的完整上下文预算和可访问名称调整，问题面板仍只有一个可点击百分比入口。`ChatInterface.tsx` 使用官方 Escape 所有权 hook，避免菜单/重命名误取消。
- 服务端队列：`scheduled-message-dispatcher.service.ts` 合入 run-settled 事件、每会话 scheduled-send 占用及顺序 claim；保留原一秒后台队列兜底（仅数据库/内存扫描，不新增浏览器请求），保留 sendQueuedMessageNow 的 CAS、turn token、失败恢复和未知确认防重复。关闭时清理两个计时器和事件订阅，初始化不会重复挂载；不恢复多条 FIFO 交互。
- 历史与上下文：`sessions.service.ts` 将 C137 的 Codex 本机上下文限制补充放入官方拆出的 readCurrentContextHistory，共享于当前段及清理上下文后的历史读取；图片历史/模型上下文分离、归档清理和 CPA zstd 路径保留。数据库只新增幂等的 superseded_provider_sessions.reason 列（旧记录默认 edit），不删除历史。
- 依赖/规范：TypeScript `^7.0.2`、pnpm `12.3.4`、Codex SDK `0.166.0`、Claude SDK `0.3.311`、OpenCode SDK `1.19.5` 保留，pnpm 锁文件通过离线 frozen 校验；不更新已有 npm 参考锁文件。新增 Linux 工作流改用 pnpm 并固定 action SHA，未实际打包/发布 deb。OpenCode 新共享凭据引用类型归入 server/shared/types.ts，经 shared barrel 导出，解析器私有类型不额外暴露；只返回凭据引用/存在状态，不在日志或接口暴露密钥值。

### 保留项逐项审查

| 保留项 | v1.37.9 处理与归属 |
| --- | --- |
| TypeScript 7 / pnpm / 单一 CLI | 保留版本、overrides 和全局 CLI resolver；官方新增 Linux 命令沿用 pnpm |
| Codex Fast | 保留每会话开关及 serviceTier 路径，模型目录不变 |
| 实时 Todo | 保留原生 plan 事件与会话/轮次隔离 |
| Enter 排队 / 队列立即插入 / GUI 回答 | 保留原生 steer、CAS 和草稿保护，兼容官方即时派发事件 |
| Ctrl+K/U、换行及输入法 | 保留 composer 现有键盘处理；接入官方 Escape 所有权保护 |
| 字号 | 保留 UiPreferencesContext 与界面/文件名字号持久化 |
| 上下文百分比、K 详情、压缩进度 | 保留 TokenUsageSummary 和详情行为；提问时百分比按钮继续可用 |
| 仪表盘与 subAgent 插件 | 原有实现未改，无需重建插件；当前升级不改变本机原生历史或生命周期 |
| 隐藏文件 / 多语言依赖过滤 / 文件树按需加载 | 原实现与既有测试保留，不引入通用 gitignore 屏蔽 |
| C137 名称、图标、头像与界面 | 保留现有品牌；新增 Linux 发行配置不改网页品牌或当前安装产物 |
| 自定义模型优先与 CUSTOM_MODELS_ONLY | 保留现有 provider-models 路径；生产目录 4 条模型记录哈希未变，旧数据库副本迁移后同样保持 |
| 图片上下文、归档删除与保留函数 schema | 保留原生 encrypted 声明透传，不恢复明文工具 schema 补丁，不重新带入历史截图 |
| 同源 / NAS 分离 / IPv4 | 默认构建资源仍为 /assets/；NAS listener、DNS 持久脚本与运行中 XDP 单条规则保持，不硬编码到公共应用默认值 |

### 验证、生效与回退

- 最终前端 174 文件 / 1,296 项通过；后端 1,235 项通过、1 项既有跳过、0 失败；定向队列/后台停止/侧问 75 项通过。类型检查、lint（仍有既有警告）与前后端构建通过。首次 Node 26 并发测试报告出现一次子进程序列化错误，相关 agent route 13 项独立通过，随后串行全量通过；未为绕开该报告问题修改运行时代码。
- 全部测试使用数据盘临时目录、隔离数据库与 CODEX_HOME，并移除实际模型凭据；无浏览器自动化或付费模型调用。本机 Codex 0.166 的生成协议确认 serviceTier、turn/steer.expectedTurnId 和原生 plan 通知字段；真实模型上的 Fast/Todo/steer 本轮未重测，不把协议/模拟校验当成真实模型验收。
- 旧生产 SQLite 的一致性副本实际运行新迁移后 quick_check=ok；provider_models、user_preferences、users、projects、sessions 的原记录哈希保持。原数据库未迁移/恢复，源目录与生产 runtime 分离；私有检查与备份位于 `appdata/cloudcli/upgrades/v1.37.9-20261116-191747/`。
- 本节记录源码升级及构建验证；NAS 运行实例仍为 v1.37.8，按已确认策略部署/重启另行指示，不因 Git 快进自动发布。前端需用 NAS publisher 注入 API/CDN 参数重新构建并按资源先于 HTML 发布；后端只在安全窗口更新 runtime 和重启，不能中断其他活动任务。Mac/Windows 拉取 c137 后需 pnpm install --frozen-lockfile、本机构建并重启；模型/CLI/凭据继续各机独立。
- 回退到 `2b9323f5` 重新构建可保留本次 IPv4 修复。源回退不自动覆盖数据库；reason 新列向后兼容，若新版已产生清理上下文的历史分段，应先评估旧版显示语义并保留新增数据。无新增内部服务、协议或独立周期任务；本轮未发布，NAS 当前运行拓扑不变。

## 2026-11-22 网页 Codex 用户气泡重复

- 来源：老大反馈同一段用户文字在网页「小程序」会话显示两次；Codex 原生记录和鉴权历史接口均只有一条。截图中历史气泡与本地气泡相差约 16 秒，超过原合并逻辑允许历史较早的 10 秒，模拟该时间差已复现。
- 归属：`src/modules/chat/hooks/useSessionStore.ts` 在普通 Codex 发送的本地气泡上记录已有历史尾部；`src/modules/chat/utils/sessionMessageReconciliation.ts` 跳过此前已知的历史，只允许已知尾部之后的第一个带回合锚点的文本提示使用 30 秒容差，仍按文本和附件特征一对一核对。字段定义在 `src/shared/types.ts`。编辑替换、运行中插入及其他 provider 的匹配规则沿用原有逻辑。没有增加历史请求或修改持久化消息。
- 79 项定向测试、16 秒回显与主动重复发送模拟、类型检查、lint 和前端构建通过。只需发布前端，保留正在执行的后端会话；回退时恢复本次前端源码并重建，或用私有目录 `appdata/cloudcli/operations/web-user-echo-20261122/publish-before/` 中的上一版首页和 PWA 文件，沿现有发布流程同步。旧资源保留在 CDN。
- 老大要求直接发布，正式 Agent 网页已同步到 `index-DQZ6KO4V.js`，现有 Cloudflare 发布检查通过。后端进程和 Service Worker 未变更，未运行浏览器自动化；该修复随 v1.37.10 发布补录源码。

## 2026-11-23 智能体任务原文与标签命名

- 来源：老大反馈主会话聊天卡片已有派发原文，插件却没展示。现场记录的 `CollabAgentToolCall` 同时提供 `sender_thread_id`、`receiver_thread_ids` 和 `prompt`；该子线程没有旧版 `NEW_TASK` 消息和 `agent_path`。
- `local-plugins/cloudcli-codex-agents/src/reader.ts` 从主会话已完成的原生派发事件按发送、接收线程 ID 查任务，保留旧式子线程 `NEW_TASK` 回退。主会话按文件追加量在有限窗口中扫描，旧任务超出窗口时仍可能不可读。详情 revision 改为 SHA-256，任务和父会话标题不再进入轮询 URL。原生 schema、密文、历史清除标记和运行过程不改。
- `src/modules/codex-agents/` 列表以任务摘要为主、父会话标题单列，详情展示完整任务；状态只在列表用徽标展示。`src/modules/chat/tools/SubagentPanel.tsx` 去除重复的 Agent 标签，折叠显示任务摘要，展开显示任务原文和活动。插件清单及前端将「subAgent」改为「智能体」，中文工作区「源代码管理」入口改为「git」；内部标识未变。
- 截图对应 Ramanujan 记录的列表与详情均核对到 258 字派发原文；本地模拟覆盖发送者与接收者隔离、密文、旧格式、追加缓存和详情版本号。11 项定向测试、类型检查、lint、前端和插件构建通过；未运行浏览器自动化或模型调用。
- 生效需要发布网页、替换已安装插件的清单与产物并仅重载该插件。回退恢复上一版网页入口、插件清单和产物再重载插件，不影响原生任务和历史。发布后刷新网页即可使用，CloudCLI 后端无需重启。

## 2026-12-08 官方 v1.37.12 升级与 C137 兼容

- 来源：官方 tag `v1.37.12` / `1f4bac9aa6656107159a832ec5bb040de0e58ab3`，在 `upgrade/cloudcli-v1.37.12` 从 v1.37.11 / `de4c768b04a162aa81667086e5599cab5713699a` 正常合并。老大确认先升级源码，不安装 CoAgent；上游 #1885 仅增加插件目录条目。保留 pnpm 12.3.4、TypeScript 7.0.2 和本机 CLI，依赖版本、pnpm 锁、数据库结构及运行配置无变更。
- 聊天：上游 #1932 防止会话切换时向旧会话发送、保护上传期间修改的草稿；#1931 稳定向上翻历史的位置。`src/modules/chat/{ChatInterface.tsx,hooks/useChatComposerState.ts}` 保留 C137 的 Fast、消息排队和卡片立即插入、问题显式回答及上下文命令，相关入口复用路由校验；定时发送沿用 `buildSendOptions` 和原有草稿清理规则的新作用域校验。保留文件预览与二进制下载规则、上下文百分比等共用工具。
- 其他更新：`src/modules/sidebar/` 保留置顶、树状会话并增加归档折叠（#1909）与稳定行高（#1900）；`src/modules/plugins/` 增加上游插件项目/会话归档和删除操作（#1880），沿用签入账户及工作区的已有接口，保留 NAS 分离部署 WebSocket 地址和内置「智能体」面板。`server/modules/websocket/services/shell-websocket.service.ts` 的已断开终端在仍有输出时继续运行，安静 30 分钟才清理（#1912）。接入播报项目和会话名（#1892）、OpenCode Go MiniMax M3.1 Flash（#1883），补齐新增中文标签。各机自定义模型、`CUSTOM_MODELS_ONLY`、插件历史和原生会话不迁移。
- 验证：前端 192 文件 / 1,454 项通过；后端 1,290 项通过、1 项真实 fork 测试因未安装项目内置 Codex 包而跳过、0 失败。冻结锁安装、类型检查、lint（仍有警告）和前后端构建通过。隔离运行确认健康版本、匿名/登录鉴权、合法 Origin 204 与 600 秒缓存、非法 Origin 无 CORS 响应头、鉴权 API `no-store`；本机 Codex 0.172.0 生成协议确认 Fast、steer、实时计划所需字段。未调用真实模型、未运行浏览器自动化。
- 生效与回退：升级前 `c137-before-v1.37.12` / `fe3e134b`；私有目录 `appdata/cloudcli/operations/upgrade-v1.37.12/before/` 保留原入口及通过 `quick_check` 的数据库副本。源码、验证与正式发布分开，NAS 仍运行 v1.37.11，另行按 `deploy/README.md` 发布资源及前端并在安全窗口替换后端和重启；不需重装「智能体」或 Android 测试包。未发布时使用升级前源码重建即可回退，无数据库迁移，不恢复备份覆盖现有数据。没有新增服务关系或定时业务任务；Mac/Windows 需同步源码、安装锁定依赖、构建并重启本机实例。

## 2026-12-11 官方 v1.37.13 升级与 C137 兼容

- 来源：官方 tag `v1.37.13` / `5223ff3b33912658a9a379082f6acdcdef07b33e`。按老大确认在 `upgrade/cloudcli-v1.37.13` 正常合并，保留上一个官方基线 `v1.37.12` / `1f4bac9aa6656107159a832ec5bb040de0e58ab3`。CoAgent 未安装。
- 引用回复（#1966）：从选中文本创建当前会话或新会话的草稿，可返回引用来源。`src/modules/chat/{ChatInterface.tsx,transcript/}` 同时保留 Fast、草稿、立即插入、排队、用户头像及工作区文件跳转。引用动作本身不发送。保留既有简繁中文并补齐 Bedrock 模型库文案。
- 模型目录（#1930）：`server/modules/providers/list/codex/{codex-auth,codex-models}.provider.ts` 按本机选择的 provider 决定数据来源。明确配置 Bedrock 时读取其模型列表，其他 provider 保留配置网关的模型发现、推理档位、去重与缓存。Bedrock 探测沿用实际运行 Codex 的宿主 CLI。`services/provider-models.service.ts` 兼容原自定义目录、`CUSTOM_MODELS_ONLY` 和隐藏系列设置，刷新目录后仍应用选择器过滤。AWS 凭据提供器按官方锁定版本 `3.972.100` 加入 pnpm 锁；继续使用 pnpm 12.3.4、TypeScript 7.0.2。
- 会话与版本：保留 Claude 编辑首条消息后切换记录（#1956）、AskUserQuestion 实时答案（#1947）、MCP 包装结果文本（#1938）及版本后缀比较（#1927）。`src/shared/hooks/useVersionCheck.ts` 保留 NAS 后端版本查询、低频轮询和前后端版本判断；保留 C137 的 SSE、WebSocket、会话管理及同源/分离部署约定。Claude 编辑首条消息沿用现有数据库结构中的会话替换能力，无新增数据库迁移。
- 验证：冻结锁文件安装、类型检查、lint、前后端构建和 `git diff --check` 均通过；前端 200 个文件、1,543 项通过，后端 1,360 项通过、1 项既有集成测试跳过。本机 Codex CLI 0.172.0 生成的协议核对了 Fast `serviceTier`、原生计划事件和 `turn/steer.expectedTurnId`，功能回归使用模拟会话、网关和 Bedrock，不调用真实模型、不做浏览器自动化。
- 生效与回退：发布前 NAS 仍使用 `v1.37.12`，升级前 C137 参考 `c137-before-v1.37.13` / `14cf14ca`。需要另行按 `deploy/README.md` 发布静态资源和网页入口，并在空闲窗口切换、重启后端。需要回退时恢复上版构建产物；不要用旧数据库覆盖现有会话。Mac/Windows 同步源码后按自己的环境执行 `pnpm install --frozen-lockfile`、重新构建和重启。不需安装 CoAgent 或重装 Android 客户端。

## 2026-12-15 · Codex 旧历史缺失时仍可重连补消息

- NAS 的「日常对话」保留了清理上下文前的 JSONL 路径。旧文件缺失时，原实现让整个历史接口返回 409，新线程已完成的回复也读不到。此次是 C137 本地修复，未合并上游 PR。
- `codex-sessions.provider.ts` 继续拼接其余可读分段，在缺失处放一条稳定的提示行，不把路径发给客户端。分页仍可读到当前回复，旧分段不能用于编辑或 fork；当前线程的原生 `history_base` 失效仍明确报错。
- `sessions.service.ts` 和 `session-history-cache.service.ts` 将旧分段是否存在纳入缓存校验。文件在原路径恢复后会重新出现在历史中，无需清缓存或重启。网页 `MessageComponent.tsx` 复用通知行，提供中英文本地化；旧安卓版可直接读取部分历史，提示使用 API 的英文文案。
- 后端升级修复 HTTP 409；网页同步升级以获得本地化提示。回退时成组恢复上述代码和对应语言资源；没有数据库迁移，不改写或删除会话文件，也不删除缺失分段的引用。


## 2026-12-22 · 同步官方 v1.37.14，保留 Codex 历史缺段修复

- 官方来源：v1.37.14 / `10e5e4cd084a179674afb37062d10df43c4a4176`，前一官方基线 v1.37.13 / `5223ff3b33912658a9a379082f6acdcdef07b33e`。老大确认在同一个升级中保留 C137 缺段降级（`2a188860`）和官方按会话隔离流式回复、旧消息滚动定位与时钟偏移去重（#2009、#2011、#2010）。冲突按兼容处理，不删除任何一边的功能。
- 聊天、会话与设置：`src/modules/chat/hooks/` 接入按会话缓冲和历史滚动恢复，保留插入、排队及子 Agent 事件；`MessageComponent.tsx` 保留旧历史缺失提示，Codex 接口与历史缓存继续返回可用分段。`sessions.db.ts` 与迁移同时保留 `codex_fast` 及官方 Claude 临时标题字段 `name_is_provisional`；存量手动标题不变。`AppearanceSettingsTab.tsx` 同时保留默认目录和官方聊天字体设置。
- 部署兼容：`src/shared/api.ts` 的上传仍使用 `backendUrl`，新增上传限制查询保留 C137 稳定 GET URL 版本参数。拆分部署和默认同源均保留。文件树单文件上限默认仍为 200 MB，可配置 `UPLOAD_MAX_FILE_SIZE_MB`；不会改动聊天附件上限或 NAS 代理的请求体配置。后端保留延迟消息和会话监听的退出清理，同时释放官方保活服务；保活默认关闭。继续使用 pnpm 冻结锁和 TypeScript 7，保留原有 `package-lock.json`，不为此生成另一份锁。
- 验证：前端全量 1,595 项通过；后端全量 1,421 项通过、1 项既有测试跳过；桌面端 31 项通过。类型检查、lint、冻结锁安装及前后端构建通过。旧历史缺失的 HTTP 回归和会话流隔离使用本地测试，不调用真实模型；隔离预览使用独立数据库。
- 回退与生效：源码可回退至本次升级前的 `c137-before-v1.37.14` / `2a188860`；NAS 已发布版本回退时恢复对应构建及网页入口。新增数据库字段为附加列，回退代码无需覆盖线上数据库；正式发布前仍按发布流程备份。Mac/Windows 在远端发布后同步、按本机配置安装、构建和重启；NAS 后端更新后 Android 无需重装。


## 2026-12-28 · 同步官方 v1.37.15

- 官方来源：v1.37.15 / `e92cf7bf9a5c9ea2f6d2a3ed6605be857eacc630`；前一基线 v1.37.14 / `10e5e4cd084a179674afb37062d10df43c4a4176`。保留 TypeScript 7、pnpm 冻结依赖、默认同源和 NAS 分离部署；本轮没有新的数据库迁移。
- Codex 历史：`codex-sessions.provider.ts` 的主线程继续使用 `codex-history-reader.service.ts`，保留图片数据过滤、原生分支字节边界及历史缺段提示。它原本就按物理 LF 分行；官方通用读法补到共享读取和子智能体档案，使消息正文中的 Unicode 分隔符不会截断 JSONL。
- 模型与审批：`provider-models.service.ts` 同时保留 Codex 隐藏型号、已手动添加模型继承上游思考档位及官方 Claude 的模型限制。自定义条目与“仅自定义模型”继续保存在各机器，不迁移或覆盖。`PermissionRequestsBanner.tsx` 接入 Claude 拒绝原因，Codex 保留单请求“本会话允许”，不写 Claude 的规则或批准同类的其他请求。新建 Codex 会话仍可在聊天内覆盖设置默认值，旧会话保留自身权限模式。
- 聊天与界面：保留已有会话/文件行为，接入官方的多后台任务批量停止、跟随流式回复、派生错误提示、从对话列表新建以及终端粘贴修复。简体中文补齐合并时与定制键重复的对话和侧栏文案。
- 源码检查：前端 1,659 项、后端 1,479 项、桌面端 31 项测试通过，另有 1 项既有后端测试跳过。冻结锁安装、类型检查、lint、NAS 分离部署构建和差异检查通过；无浏览器自动化或真实模型调用。
- 发布验证与回退：保留真实鉴权、CORS、模型目录和前端缓存发布顺序。Codex 缺段验收用独立数据库生成的测试会话，避免线上测试会话删除时误回滚。源码回退参考 `c137-before-v1.37.15` / `d09bae83`；运行回退恢复对应版本的后端产物和网页入口，不恢复旧数据库。Android 无需重装。
