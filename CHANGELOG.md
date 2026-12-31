# Changelog

本项目所有重要变更记录于此。版本号遵循[语义化版本](https://semver.org/lang/zh-CN/)。

## 2.18.0 — 头像再加大、全局 Codex 蓝紫强度条与新版豆包模型菜单适配（2026-12-31）

### 改动

- **默认头像再加大**：`av.size` 默认值 36 → 48 px（我的头像与助手头像共用），面板滑杆上限 56 → 72 px（18–72 px 可调）。
- **思考强度条默认「Codex 蓝紫」**：`eff.grad` 默认值 `auto` → `codex`，质肤·石墨与质肤·炭金的推荐渐变从琥珀改为 Codex 蓝紫（#3D82F2 → #6A6FEA → #9367E0 → #A351E6）；仍可在面板切回其他渐变或跟随配色。
- 版本号：`window.__bxSkinVer` 9 → 10；程序 `AssemblyFileVersion` 2.18.0.0；豆包插件 `plugin.json` 2.18.0；README、使用说明、SKILL.md 更新到 v2.18.0。
- 发布材料：重新渲染 `cover.png`、`social-preview.png`、`main-tanjin.png`、`palette-panel.png`、`custom-palette.png`、`tone-settings.png`、`panel-settings.png`、`dual-avatar.png`，封面与社交预览更新为 v2.18.0 并标注默认 48 px 与全局 Codex 蓝紫。
- 回归脚本与测试页更新为 `scripts/qa-v218.mjs` / `tests/harness-v218.html`，更新默认 48 px、滑杆上限 72 px、默认 Codex 渐变断言。

### 修复

- **适配新版豆包模型菜单**：豆包把模型列表每一行改成子菜单触发器，并把「推理强度」移进模型详情卡；旧版皮肤误把第一个模型行当作推理强度行隐藏，导致模型列表消失、菜单塌成窄条。现在只按文字定位真正的「推理强度」行，通过模型详情卡动态读取当前模型真实档位；模型列表完整显示，思考强度条仍内嵌在列表下方，点击档位可真实切换。
- 模型菜单滚动容器在嵌入强度条时改为纵向堆叠（`flex-direction: column`），避免列表被挤成 0 宽；原生模型详情卡保留正常展示。
- 探针打开详情卡/档位列表期间用 `bx-effort-opening` 隐藏原生弹出层，结束后自动清理，避免闪动与残留。

### 验证

- `node --check skin.js`：通过。
- 离线 Chromium 回归（`node scripts/qa-v218.mjs`，`tests/harness-v218.html`）：**106 条断言全部通过**，报告见 `docs/qa-report-v2.18.0.json`。
- 真实豆包页面回归（CDP 9223，最终安装版 exe 2.18.0.0 + `skin.js`）：**33 条断言全部通过**，报告见 `docs/real-page-verify-v2.18.0.json`。覆盖 `__bxSkinVer=10`、默认 `--bx-av=48px`、默认 Codex 蓝紫渐变、真实模型菜单完整显示（299×480、列表 290×391、强度条内嵌在下方且同宽）、点击档位 最高 → 高 → 最高 实测生效，以及用户原配置恢复复核。
- `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\build.ps1`（Windows PowerShell 5.1）：编译成功，`DoubaoBuxuSkin.exe` FileVersion 2.18.0.0 / ProductVersion 2.18.0。

## 2.17.0 — 豆包动态头像、GIF 动图支持与头像加大（2026-12-30）

### 新增

- **GIF 动图头像支持**：我的头像与助手头像均可上传 GIF 动图（单文件 ≤750 KB），跳过静态裁剪弹窗，保留完整动画数据并居中显示；同样记入最近 3 张历史，刷新后保留。
- **本地存储配额保护**：保存配置遇到 `localStorage` 空间不足时，自动裁剪较早的头像历史（必要时移除与当前头像重复的历史项，最多尝试 8 次）并返回保存结果，避免双 GIF 头像导致配置保存失败。

### 改动

- **默认助手头像改为豆包动态头像**：内嵌 320×320、45 帧循环 GIF（`assets/avatar-assistant.gif`），替换此前公开版的原创金印「质」；`assets/avatar-assistant.png` 与 `avatar-assistant-256.png` 同步为 GIF 首帧静态素材。
- **默认头像尺寸加大**：`av.size` 默认值 28 → 36 px（我的头像与助手头像共用），面板滑杆仍支持 18–56 px；头像圆角默认 16%。
- **GIF 上传规格**：`accept` 增加 `image/gif`，非 GIF 单图上限 700 KB → 1.2 MB（上传原图支持 ≤8 MB / ≤1600 万像素后裁剪为 128×128），GIF 直接读为 Data URL 并即时应用。
- 版本号：`window.__bxSkinVer` 8 → 9；程序 `AssemblyFileVersion` 2.17.0.0；豆包插件 `plugin.json` 2.17.0；README、使用说明、SKILL.md 更新到 v2.17.0。
- 发布材料：重新渲染 `cover.png`、`social-preview.png`、`main-tanjin.png`、`palette-panel.png`、`custom-palette.png`、`tone-settings.png`、`panel-settings.png`、`dual-avatar.png`，封面与社交预览更新为 v2.17.0 并标注 GIF 动图头像与 36 px 默认尺寸。
- 回归脚本与测试页更新为 `scripts/qa-v217.mjs` / `tests/harness-v217.html`，新增默认 36 px、默认动态 GIF 助手头像、GIF 上传 / 不进入裁剪 / 持久化 / 重置保留等断言。

### 验证

- `node --check skin.js`：通过。
- 离线 Chromium 回归（`node scripts/qa-v217.mjs`，`tests/harness-v217.html`）：**104 条断言全部通过**，报告见 `docs/qa-report-v2.17.0.json`。
- 真实豆包页面回归（CDP 9223，最终安装版 exe 2.17.0.0 + `skin.js`）：**47 条断言全部通过**，报告见 `docs/real-page-verify-v2.17.0.json`。覆盖 `__bxSkinVer=9`、默认 `--bx-av=36px`、助手消息 `::before` 与我的消息 `::after` 均 36×36 且分别渲染 GIF / PNG、PNG 裁剪、GIF 双头像上传不裁剪与持久化、重置保持动态默认头像，以及原有灰阶 / 几何 / 独立侧栏验证；验证后已恢复用户原配置并重载复核。
- `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\build.ps1`（Windows PowerShell 5.1）：编译成功，`DoubaoBuxuSkin.exe` FileVersion 2.17.0.0 / ProductVersion 2.17.0。

## 2.16.0 — 双头像、自定义配色、灰阶与几何细调（2026-12-29）

> 本仓库自 v2.7.0 之后的首次公开更新，同时合并了安装版 v2.8–v2.15 中已经打磨完成但尚未公开的更新。

### 新增

- **双头像自定义**：我的头像与助手头像都能独立换图，支持 PNG / JPEG / WebP（单文件 ≤8 MB、≤1600 万像素，中文错误提示）。
  - 裁剪弹窗使用 240×240 方形视口，可拖动定位、滚轮缩放或拖滑杆 1–3 倍缩放，始终铺满不露白；Esc 取消，Enter 确认；输出 128×128 保存到本机。
  - 每类头像各记最近 3 张上传记录（重复上传去重置顶），点缩略图一键切换；「默认」恢复内置头像并保留历史。
  - 默认用户头像为原创黄底墨镜笑脸，默认助手头像为原创金印「质」；公开版不再内嵌豆包官方形象素材。
- **自定义配色（最多 6 套）**：只填「侧栏底色 / 内容区底色 / 强调色」三色，其余 token（正文 / 次级 / 弱文字、表面、边框、悬停 / 选中、纸纹等）自动推导，并按对比度下限兜底。
  - 深内容 + 浅侧栏时自动启用独立侧栏 token（`html.bx-sidebar-indep`），侧栏文字与交互色单独推导，避免看不清。
  - 支持新建、改名与改色、两步确认删除；删除正在使用的自定义配色后自动回落到可用配色；配色 ID 带随机后缀防止同毫秒碰撞。
  - 内置配色支持隐藏（卡片右上角小叉，当前配色不显示）、在「已隐藏」区单独恢复 / 恢复全部、两步确认彻底删除；彻底删除的配色可从面板底部「恢复默认」一次性找回。
- **灰阶倾向**：中性（默认）/ 偏冷 / 偏暖，对背景、侧栏、气泡、输入框、卡片、悬停、描边等整套中性色做色相微调。
- **几何细调**：卡片圆角 0–18（默认 6）、舞台边距 0–12（默认 6）、气泡圆角 8–24（默认 12）、输入框圆角 12–28（默认 24）、面板圆角 10–20（默认 14），五条滑杆拖动即时生效并命中真实页面 DOM。
- **旧配置迁移与持久化**：`loadCfg()` 自动补齐 `tone / custom / hidden / deleted / lay.* / av.asst / av.userHist / av.asstHist`；旧版 `av.user` 自动迁移进用户头像历史；自定义配色、灰阶、几何与双头像均随刷新恢复。

### 合并此前未公开的安装版更新

- **思考强度条**：模型菜单列表下方直接内嵌，不再进入二级子菜单；按当前模型真实档位数铺满（DeepSeek 五档；Kimi、豆包 2.2 Turbo 三档）；输入框模型按钮同步迷你强度条；17 套渐变、星尘粒子、材质刻度可分别开关。
- **任务清单（DSH 版式）**：默认直接展开、672px 封顶、在消息列内居中；分段进度条、完成绿点 / 进行中旋转指示 / 未开始小点；折叠按会话记住；下拉菜单打开时自动降到菜单下层。
- **底部统计条**：输入框下方独立留白区显示输出速度（字/s）、本轮用时（真实时间戳）、上下文用量圆环与明细；输入框整体上抬 24px，不遮挡任务卡片。
- **排版与稳定性**：排印优化（等宽数字 + 1.7 行高）默认开启；注入器看护每 3 秒巡检并自动拉起；退出二次确认；页面侧心跳检测在注入器缺席时回退显示缓存余额。

### 改动

- 面板与宿主中的「余笺」统一改称「余额」：分区标题为「余额 · 右上角积分」，开关为「显示余额」，明细卡标题为「豆包积分 · 余额」。内部配置键 `yj` 保持不变，旧配置无需改动。
- 公开版保持 `yj.on: false` 隐私默认：只有用户在面板开启「显示余额」后，宿主才读取本机登录态并只读请求官方额度接口；关闭后不读登录态、不请求接口。
- 版本号：`window.__bxSkinVer` 7 → 8；程序 `AssemblyFileVersion` 2.16.0.0；豆包插件 `plugin.json` 2.16.0；README、使用说明、SKILL.md 更新到 v2.16.0。
- 发布图：新增/更新 `cover.png`、`social-preview.png`、`main-tanjin.png`、`palette-panel.png`、`custom-palette.png`、`tone-settings.png`、`panel-settings.png`、`dual-avatar.png`（均基于真实 `skin.js` 的脱敏演示页渲染）。
- 文案与定位统一为**「豆包主题皮肤」**：封面与社交预览增加「豆包主题皮肤」徽标及说明，界面演示图顶栏标注「豆包主题皮肤 · 效果演示 · 非真实对话」，面板副标题改为「豆包主题皮肤 · 双头像 / N 套配色」，注入器窗口顶栏与程序属性、快捷方式说明、README、使用说明、插件介绍与仓库简介同步；封面底部旧「余笺可选」字样更正为「余额可选」。

### 验证

- `node --check skin.js`：通过。
- 离线 Chromium 回归（`node scripts/qa-v216.mjs`，`tests/harness-v216.html`）：**92 条断言全部通过**，报告见 `docs/qa-report-v2.16.0.json`。覆盖启动默认与隐私、面板副标题「豆包主题皮肤」、灰阶、几何 CSS、自定义配色保存 / 编辑 / 删除回落 / 6 套上限、隐藏 / 恢复 / 彻底删除、对比度与独立侧栏、双头像上传 / 滚轮 / 拖动 / 滑杆 / 历史 3 张 / 历史切换 / 恢复默认 / 非法格式、刷新持久化、旧配置迁移、重复注入保护。
- 真实豆包页面回归（CDP 9223，最终安装版 exe 2.16.0.0 + `skin.js`）：**30 条断言全部通过**，报告见 `docs/real-page-verify-v2.16.0.json`。覆盖面板结构、「显示余额」文案与副标题「豆包主题皮肤」、灰阶实时变色、五条几何滑杆命中真实 DOM（main 14px / margin 2px、真实发送气泡 18px、composer 16px、panel 12px）、自定义「夜蓝白栏」触发独立侧栏且对比度达标、标题栏配色同步、助手头像上传与 1.80× 裁剪、历史记录、恢复默认保留历史、默认助手头像为原创金印「质」；验证结束后已恢复用户原配置并重载复核。
- `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\build.ps1`（Windows PowerShell 5.1）：编译成功，`DoubaoBuxuSkin.exe` FileVersion 2.16.0.0 / ProductVersion 2.16.0。
- 发布压缩包与插件包：见 Release 资产校验值。