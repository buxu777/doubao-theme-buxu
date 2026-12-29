# 不虚 · 质肤（Buxu Skin）· 豆包主题皮肤

**豆包主题皮肤「不虚 · 质肤」**：好用、舒适、耐看——给豆包电脑版换一身能长期用下去的皮。

**18 套成套配色 · 双头像都能换 · 最多 6 套自定义配色 · 灰阶与几何细调 · 模型菜单内嵌思考强度条 · 任务清单与统计条 · 零遥测**

![不虚 · 质肤 封面：双头像随心换，配色也能自己配](docs/images/cover.png)

![License: MIT](https://img.shields.io/badge/License-MIT-d4a43a.svg)
![Platform: Windows 10/11](https://img.shields.io/badge/Platform-Windows%2010%20%2F%2011-4b5563.svg)
![.NET Framework: 4.8](https://img.shields.io/badge/.NET%20Framework-4.8-6b7280.svg)
![Version: v2.16.0](https://img.shields.io/badge/Version-v2.16.0-d4a43a.svg)

> **非官方粉丝项目**，与豆包 / 字节跳动无任何关联，也未获得其背书。本仓库的应用图标、默认用户头像、助手头像均为原创设计，**不包含豆包官方形象素材**；README 与仓库内截图均使用脱敏演示对话，不含真实聊天记录或个人账号信息。

---

## 一眼看懂

- **18 套成套配色，深浅成对**：深色 7 套（默认炭金）+ 浅色 11 套。换色时侧栏、内容底、气泡、输入框、菜单、文字和强调色整套联动；还能**自建最多 6 套自定义配色**，只填侧栏 / 内容 / 强调三色，其余自动推导并守住文字对比度。不常用的内置配色可隐藏或彻底删除，也能一键恢复。
- **双头像都能换**：我的头像与助手头像各自上传、拖动定位、滚轮或滑杆缩放裁剪（240×240 视口，输出 128×128），**各自记住最近 3 张**一键切回，也能随时恢复默认。默认是我（黄底墨镜笑脸）与助手（原创金印「质」）。
- **灰阶与几何细调**：中性 / 偏冷 / 偏暖三档灰阶倾向；卡片圆角、舞台边距、气泡圆角、输入框圆角、面板圆角五条滑杆，拖动即时生效。
- **思考强度条**：点开模型菜单，模型列表**下方直接内嵌**「思考强度」滑条，按当前模型的真实档位数铺满（DeepSeek 五档，Kimi / 豆包 2.2 Turbo 三档）；输入框模型按钮里带同步的迷你强度条；17 套渐变、星尘粒子、材质刻度可分别开关。
- **诚实的任务进度**：DSH 风格任务清单默认展开、672px 封顶，按「已完成 / 进行中 / 待处理」三态分段，只写真实完成数（x/y）；折叠状态按会话记住。
- **底部统计条**：输入框下方居中显示**输出速度（字/s）· 本轮用时 · 上下文用量圆环与明细**，全部取自页面真实时间戳与服务端用量，不编造数字。
- **纸纹、玻璃与排印**：纸纹叠加（深色 55% / 浅色 35%）、玻璃三档（柔和 / 完整 / 关闭）、排印优化（等宽数字 + 1.7 行高）；再三组布局滑杆调侧栏宽度、行高与内容列宽。
- **余额写在标题栏里**：可选、默认关闭。开启后标题栏右侧出现无外框的余额读数，点开是明细卡（可用总额、到期时间、每笔已用 / 总额），每 55 秒只读刷新；关闭后不读登录态、不请求接口。
- **零遥测**：皮肤素材全部内置在本地，不加载外部图片、字体或统计脚本；唯一联网的是可关闭的「余额」只读查询。
- **稳得住**：`DoubaoBuxuWatchdog.exe` 每 3 秒巡检并自动拉起注入器；退出二次确认；页面侧心跳检测在注入器缺席时回退显示缓存余额并标注「注入器未运行」。

---

## 界面预览

> 截图使用真实 `skin.js` 渲染的**豆包主题皮肤**脱敏演示页面（`tests/release-demo.html`），顶部标注「界面预览 · 豆包主题皮肤 · 效果演示」，不是真实聊天记录。

### 炭金主界面

![炭金主界面](docs/images/main-tanjin.png)

### 18 套配色与自定义配色

只填三色，自动推导整套：文字与表面明度、边框、悬停 / 选中、纸纹与强调色；深内容 + 浅侧栏时侧栏启用独立文字与交互色，对比度单独兜底。

<p>
  <img src="docs/images/palette-panel.png" width="420" alt="18 套内置配色与自定义配色入口">
  <img src="docs/images/custom-palette.png" width="420" alt="自定义配色「夜蓝白栏」：深蓝内容配浅色独立侧栏">
</p>

### 灰阶倾向与几何细调

<p>
  <img src="docs/images/tone-settings.png" width="420" alt="中性 / 偏冷 / 偏暖灰阶倾向与几何细调滑杆">
  <img src="docs/images/panel-settings.png" width="420" alt="双头像区、几何细调与布局滑杆">
</p>

### 双头像自定义与裁剪

我的头像、助手头像各自「换一张图」或「默认」，缩略图保留最近 3 张；上传后在 240×240 视口中拖动、滚轮或滑杆 1–3 倍缩放，确认即写入并实时更新对话头像。

![助手头像裁剪弹窗](docs/images/dual-avatar.png)

### 思考强度条内嵌在模型列表下方

点开模型菜单即可在列表下方直接调节档位，不再进入二级子菜单。

<p><img src="docs/images/effort-inline.png" width="340" alt="思考强度条内嵌在模型菜单列表下方"></p>

---

## 30 秒安装

### 直接使用 Release（推荐）

1. 打开 [Releases](https://github.com/buxu777/doubao-theme-buxu/releases) 下载最新压缩包（`DoubaoBuxuSkin-v2.16.zip`），解压到一个固定目录（如 `D:\Tools\DoubaoBuxuSkin`）。**不要在压缩包里直接双击运行**。
2. 双击 `DoubaoBuxuSkin.exe`，会出现「豆包 · 质肤」小窗口：
   - 豆包已经以普通方式打开：点「以质肤模式启动 / 重启豆包」，它会关闭豆包并带皮肤重新打开；
   - 豆包还没打开：点同一个按钮，直接以质肤模式启动豆包；
   - 点窗口右上角 **X 只会隐藏到后台**继续守护；要完全退出，请点窗口里的「退出」（会二次确认：退出后标题栏的余额芯片和自绘窗口按钮会消失，确认后本次开机看护不再自动拉起）。
3. 豆包打开后，窗口右下角会出现金色「质」按钮，点开即可换配色、灰阶、几何、布局与双头像。设置会自动保存在本机。
4. **可选——创建快捷方式**（在解压目录打开 PowerShell）：

   ```powershell
   powershell -ExecutionPolicy Bypass -File .\install-shortcut.ps1
   # 同时创建开机启动项（后台 --hidden）与看护自启项「豆包质肤看护」（--loop，每 3 秒巡检）
   powershell -ExecutionPolicy Bypass -File .\install-shortcut.ps1 -Startup
   # 移除快捷方式与启动项
   powershell -ExecutionPolicy Bypass -File .\install-shortcut.ps1 -Remove
   ```

   快捷方式使用 `--launch`（豆包未开时直接拉起，其余情况显示状态窗），开机启动项使用 `--hidden`，看护自启项使用 `--loop`。再次双击桌面「豆包 · 质肤」可唤出状态窗口。

### 豆包插件（可选）

仓库内的 `doubao-plugin/` 是同一套皮肤的标准协议插件包（含一个业务技能 `buxu-zhifu`，随包附带 v2.16.0 运行文件）：

- 在豆包电脑版「插件 · 技能 → + 添加 → 上传插件」中选择 `doubao-plugin` 文件夹或上传打包好的 `DoubaoBuxuSkin-Doubao-Plugin-v2.16.0.zip`；
- 安装后可直接对豆包说「用不虚质肤帮我换肤」「查看质肤运行状态」「把豆包恢复原版界面」等，由技能脚本完成安装、状态检查与恢复；
- 插件只负责安装与维护，更换配色、灰阶、几何、布局与头像仍在豆包右下角金色「质」面板里操作；
- 插件当前按个人使用（`project.json` 的 `publicationType: PERSONAL`）准备，公开上架商店前请按平台要求补充隐私政策、适用年龄、示例提示词与评测报告。

### 系统要求

- Windows 10 / 11（64 位）
- .NET Framework 4.8（Windows 10/11 通常已自带）
- 豆包电脑版（仅支持 Windows 桌面客户端）

---

## v2.16.0 更新了什么

- **双头像自定义**：我的头像 / 助手头像独立上传（PNG / JPEG / WebP，≤8 MB、≤1600 万像素）、240×240 视口拖动与 1–3 倍缩放裁剪、各记最近 3 张、恢复默认。
- **自定义配色（最多 6 套）**：侧栏 / 内容 / 强调三色自动推导整套 token，文字对比度兜底；支持新建、改名改色、两步确认删除；内置配色可隐藏、恢复或彻底删除（彻底删除后可用「恢复默认」找回）。
- **灰阶倾向**：中性 / 偏冷 / 偏暖，作用于背景、侧栏、气泡、输入框、卡片、悬停与描边等整套中性色。
- **几何细调**：卡片圆角 0–18、舞台边距 0–12、气泡圆角 8–24、输入框圆角 12–28、面板圆角 10–20，五条滑杆实时命中真实页面。
- **合并此前未公开的安装版更新**：DSH 同款任务清单面板、输入框下方统计条（输出速度 / 本轮用时 / 上下文用量）、思考强度条按档位铺满与 17 套渐变、排印优化等，全部进入公开版并完成离线 + 真实页面验证。
- **用词与定位调整**：原「余笺」统一改称「余额」（`显示余额`），功能与隐私默认（关闭）不变；封面、社交预览、界面图、面板副标题、README 与插件介绍统一明确标注为**「豆包主题皮肤」**（封面底部旧「余笺可选」字样同步更正为「余额可选」）。

完整记录见 [CHANGELOG.md](CHANGELOG.md)。

---

## 隐私与权限说明

- **只改外观**：仅修改豆包窗口内的页面样式，不修改豆包安装文件，不读取或修改聊天记录，也不修改账号设置。
- **余额默认关闭**：只有用户在面板中打开「显示余额」后，宿主才读取本机 `doubao.com` 登录态，查询官方额度接口（只读，不刷积分、不改账号）。
- **登录态只留本机**：开启余额后，读取到的登录态用 Windows DPAPI（当前用户）加密缓存在程序目录 `cookies_cache.bin`，无明文，可随时删除（下次查询会重新读取），**不随仓库 / Release 分发**，也不会上传到任何第三方服务器。
- **本地素材**：皮肤素材、默认头像与自定义头像全部保存在本机（自定义头像在浏览器 `localStorage`），不加载外部图片、字体或统计脚本。
- **未签名程序**：`DoubaoBuxuSkin.exe` 是未签名的 .NET Framework 小工具，Windows SmartScreen 或部分杀毒软件可能提示「未知发布者」。可以审查 `src/` 源码后用 `build.ps1` 自行编译。
- **客户端更新**：如果豆包客户端更新导致页面结构变化，皮肤可能暂时失效；通常重启豆包 / 注入器即可，必要时需要更新适配。

---

## 从源码构建

只需要 Windows 自带的 .NET Framework 4.x（`csc.exe`，Win10/11 自带），**无需安装 Node.js 或 .NET SDK**。

```powershell
# 在仓库根目录运行
powershell -ExecutionPolicy Bypass -File .\build.ps1
```

输出到 `dist\`：

- `DoubaoBuxuSkin.exe` — 注入器宿主（WPF，内嵌原创图标，FileVersion 2.16.0.0）
- `DoubaoBuxuWatchdog.exe` — 注入器看护（`--loop` 每 3 秒巡检，意外退出自动拉起）
- `skin.js` — 皮肤本体
- `使用说明.txt` — 离线说明书
- `app-icon.ico` — 快捷方式图标
- `install-shortcut.ps1` — 快捷方式安装脚本

`build.ps1` 已包含 WPF 所需引用（`System.Xaml.dll` 与 `WPF\PresentationCore.dll` / `PresentationFramework.dll` / `WindowsBase.dll`）。修改 `skin.js` 后可用 `node --check skin.js` 做一次语法检查；离线回归用 `node scripts/qa-v216.mjs`（无头 Chromium + `tests/harness-v216.html`）。

---

## 仓库结构

```
doubao-theme-buxu/
├─ doubao-plugin/          豆包标准协议插件（plugin.json + 技能 buxu-zhifu）
├─ assets/                原创应用图标（多尺寸 PNG / ICO）与头像
├─ docs/
│  ├─ 使用说明.txt          随 Release 分发的离线说明书
│  ├─ qa-report-v2.16.0.json 离线回归报告（92 条断言）
│  ├─ real-page-verify-v2.16.0.json 真实豆包页回归报告（30 条断言）
│  └─ images/              README 封面、社交预览与脱敏界面截图
├─ scripts/
│  ├─ install-shortcut.ps1 创建 / 移除桌面快捷方式与开机启动项
│  └─ qa-v216.mjs          离线 Chromium 回归脚本
├─ tests/
│  ├─ harness-v216.html    离线回归测试页
│  └─ release-demo.html    发布图脱敏演示页（真实 skin.js）
├─ src/
│  ├─ DoubaoBuxuSkin.cs    注入器宿主（注入、标题栏、面板指令、状态窗口）
│  ├─ DoubaoBuxuWatchdog.cs 注入器看护（--loop 每 3 秒巡检，意外退出自动拉起）
│  ├─ DoubaoQuotaApi.cs    可选余额只读接口实现
│  ├─ QuotaModels.cs       额度数据模型
│  └─ AssemblyInfo.cs      版本与产品信息
├─ skin.js                 皮肤本体（配色 / 自定义配色 / 灰阶 / 几何 / 双头像 / 强度条 / 任务清单 / 统计条 / 面板）
├─ build.ps1               一键编译脚本
├─ CHANGELOG.md            版本记录
├─ LICENSE                 MIT License
└─ README.md
```

---

## 卸载与恢复

1. 在「豆包 · 质肤」小窗口点「退出」并确认（会留下 `host_exit.flag`，本次开机看护不再自动拉起）；若窗口被隐藏，可先从任务管理器结束 `DoubaoBuxuWatchdog.exe`，再结束 `DoubaoBuxuSkin.exe`。
2. 运行 `install-shortcut.ps1 -Remove` 移除快捷方式、开机启动项与看护自启项。
3. 删除整个解压目录（如果开启过余额，`cookies_cache.bin` 会一并删除）。
4. 重启豆包即可回到原版界面。

---

## 许可

[MIT License](LICENSE) © 2026 [buxu777](https://github.com/buxu777)

本项目是个人制作的非官方粉丝主题，与豆包 / 字节跳动无关联，也未获得其背书；「豆包」等名称与商标归其权利人所有。