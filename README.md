# 不虚 · 质肤（豆包版）

给豆包电脑版的一套长期耐看的皮肤：**18 套深 / 浅配色**、纸纹 / 玻璃 / 排印优化、可调布局、原创图标与头像，以及**内嵌在模型菜单里的思考强度条**。

![不虚 · 质肤 封面](docs/images/cover.png)

![License: MIT](https://img.shields.io/badge/License-MIT-d4a43a.svg)
![Platform: Windows 10/11](https://img.shields.io/badge/Platform-Windows%2010%20%2F%2011-4b5563.svg)
![.NET Framework: 4.8](https://img.shields.io/badge/.NET%20Framework-4.8-6b7280.svg)
![Version: v2.7.0](https://img.shields.io/badge/Version-v2.7.0-d4a43a.svg)

> **非官方粉丝项目**，与豆包 / 字节跳动无任何关联，也未获得其背书。本仓库的应用图标、助手头像均为原创设计，**不包含豆包官方形象素材**；README 与仓库内截图均使用脱敏演示对话覆盖层，不含真实聊天记录或个人账号信息。

---

## 特性

- **18 套配色**：深色 7 套（炭金、石墨、绯夜、墨绿、藏青、夜紫、橄榄）+ 浅色 11 套（豆沙、杏粉、奶茶、宣纸、竹青、鼠尾草、雾蓝、云白、薰衣草、烟紫、藕荷）。换色时侧栏、内容底、气泡、输入框、菜单、文字和强调色整套联动。
- **质感**：纸纹叠加（深色 55% / 浅色 35%）、玻璃三档（柔和 → 完整 → 关闭）、排印优化（等宽数字 + 1.7 行高）。
- **布局**：侧栏宽度 220–360 px、侧栏行高 24–40 px、内容列宽 680–1400 px，三条滑杆实时生效。
- **头像**：用户头像默认黄底墨镜笑脸，可换图 / 调尺寸（18–56 px）/ 调圆角（0–50%）；助手头像为原创金印「质」。
- **思考强度条（v2.6）**：点开模型菜单，在模型列表**下方直接内嵌**「思考强度」滑条；**DeepSeek 五档**（低 / 中 / 高 / 极高 / 最高）、**Kimi 三档**（低 / 高 / 最高）自动适配；输入框模型按钮同步迷你强度条；17 套渐变可跟随配色或独立选择；强度条 / 星尘粒子 / 材质刻度可分别开关。
- **任务清单（v2.7）**：DSH 风格任务面板——头部「任务 · N 已完成 · 已完成 x/y」、分段进度条与完成绿点，进行中显示强调色旋转指示；点击输入框上方的「完成 x / y」胶囊（悬停或点击展开）即可查看，浅 / 深配色自动跟随皮肤。
- **余笺积分（可选，默认关闭）**：在面板打开「显示余笺」后，标题栏右侧（最小化按钮左侧）显示本机账号可用积分，点开可看余笺明细卡（总可用额度、到期时间、每笔额度已用 / 总额）。宿主每 55 秒只读查询一次官方额度接口并同步到页面与标题栏，也可手动刷新；**关闭后不再读取登录态，也不再请求额度接口**。
- **皮肤面板**：右下角金色「质」按钮打开；支持「刷新页面」「重启豆包」（二次确认）「恢复默认」。
- **注入器看护（加固）**：宿主界面异常会被兜底记入 `host_error.log` 而不退出；点「退出」需二次确认；看护程序 `DoubaoBuxuWatchdog.exe` 每 3 秒巡检，注入器意外退出会在几秒内自动拉起；页面侧有心跳检测，注入器不在时网页右上角回退显示缓存积分并标注「注入器未运行」，看护拉起后自动隐藏。

---

## 界面预览

截图使用真实皮肤 + 脱敏演示对话覆盖层，顶部标注「界面预览 / 皮肤效果演示」，不是真实聊天记录。

### 炭金主界面与模型菜单

![炭金主界面与模型菜单](docs/images/hero-tanjin.png)

### 思考强度条内嵌在模型列表下方

点开模型菜单即可在列表下方直接调节档位，不再进入二级子菜单。

<p><img src="docs/images/effort-inline.png" width="340" alt="思考强度条内嵌在模型菜单列表下方"></p>

### 配色与面板

<p>
  <img src="docs/images/palette-panel.png" width="420" alt="18 套配色选择面板">
  <img src="docs/images/panel-settings.png" width="420" alt="质感、布局、头像、思考强度条与余笺设置面板">
</p>

### 浅色主题「云白」

![云白浅色主题](docs/images/light-cloud.png)

---

## 安装

### 直接使用 Release（推荐）

1. 打开 [Releases](https://github.com/buxu777/doubao-theme-buxu/releases) 下载最新压缩包（`DoubaoBuxuSkin-v2.7.zip`），解压到一个固定目录（如 `D:\Tools\DoubaoBuxuSkin`）。**不要在压缩包里直接双击运行**。
2. 双击 `DoubaoBuxuSkin.exe`，会出现「豆包 · 质肤」小窗口：
   - 豆包已经以普通方式打开：点「以质肤模式启动 / 重启豆包」，它会关闭豆包并带皮肤重新打开；
   - 豆包还没打开：点同一个按钮，直接以质肤模式启动豆包；
   - 点窗口右上角 **X 只会隐藏到后台**继续守护；要完全退出，请点窗口里的「退出」（会二次确认：退出后标题栏的余笺积分芯片和自绘窗口按钮会消失，确认后本次开机看护不再自动拉起）。
3. 豆包打开后，窗口右下角会出现金色「质」按钮，点开即可换配色、质感、布局、头像等。设置会自动保存在本机。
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

仓库内的 `doubao-plugin/` 是同一套皮肤的标准协议插件包（含一个业务技能 `buxu-zhifu`，随包附带 v2.7.0 运行文件）：

- 在豆包电脑版「插件 · 技能 → + 添加 → 上传插件」中选择 `doubao-plugin` 文件夹或上传打包好的 `DoubaoBuxuSkin-Doubao插件-v2.7.0.zip`；
- 安装后可直接对豆包说「用不虚质肤帮我换肤」「查看质肤运行状态」「把豆包恢复原版界面」等，由技能脚本完成安装、状态检查与恢复；
- 插件只负责安装与维护，更换配色、质感、布局与头像仍在豆包右下角金色「质」面板里操作；
- 插件当前按个人使用（`project.json` 的 `publicationType: PERSONAL`）准备，公开上架商店前请按平台要求补充隐私政策、适用年龄、示例提示词与评测报告。

### 系统要求

- Windows 10 / 11（64 位）
- .NET Framework 4.8（Windows 10/11 通常已自带）
- 豆包电脑版（仅支持 Windows 桌面客户端）

---

## 隐私与权限说明

- **只改外观**：仅修改豆包窗口内的页面样式，不修改豆包安装文件，不读取或修改聊天记录，也不修改账号设置。
- **余笺默认关闭**：只有用户在面板中打开「显示余笺」后，宿主才读取本机 `doubao.com` 登录态，查询官方额度接口（只读，不刷积分、不改账号）。
- **登录态只留本机**：开启余笺后，读取到的登录态用 Windows DPAPI（当前用户）加密缓存在程序目录 `cookies_cache.bin`，无明文，可随时删除（下次查询会重新读取），**不随仓库 / Release 分发**，也不会上传到任何第三方服务器。
- **本地素材**：皮肤素材全部内置在 `skin.js` 与本地文件中，不加载外部图片、字体或统计脚本。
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

- `DoubaoBuxuSkin.exe` — 注入器宿主（WPF，内嵌原创图标）
- `DoubaoBuxuWatchdog.exe` — 注入器看护（`--loop` 每 3 秒巡检，意外退出自动拉起）
- `skin.js` — 皮肤本体
- `使用说明.txt` — 离线说明书
- `app-icon.ico` — 快捷方式图标
- `install-shortcut.ps1` — 快捷方式安装脚本

`build.ps1` 已包含 WPF 所需引用（`System.Xaml.dll` 与 `WPF\PresentationCore.dll` / `PresentationFramework.dll` / `WindowsBase.dll`）。修改 `skin.js` 后可用 `node --check skin.js` 做一次语法检查。

---

## 仓库结构

```
doubao-theme-buxu/
├─ doubao-plugin/          豆包标准协议插件（plugin.json + 技能 buxu-zhifu）
├─ assets/                原创应用图标（多尺寸 PNG / ICO）与头像
├─ docs/
│  ├─ 使用说明.txt          随 Release 分发的离线说明书
│  └─ images/              README 封面、社交预览与脱敏界面截图
├─ scripts/
│  └─ install-shortcut.ps1 创建 / 移除桌面快捷方式与开机启动项
├─ src/
│  ├─ DoubaoBuxuSkin.cs    注入器宿主（注入、标题栏、面板指令、状态窗口）
│  ├─ DoubaoBuxuWatchdog.cs 注入器看护（--loop 每 3 秒巡检，意外退出自动拉起）
│  ├─ DoubaoQuotaApi.cs    可选余笺额度只读接口实现
│  ├─ QuotaModels.cs       额度数据模型
│  └─ AssemblyInfo.cs      版本与产品信息
├─ skin.js                 皮肤本体（配色 / 质感 / 布局 / 头像 / 强度条 / 面板）
├─ build.ps1               一键编译脚本
├─ LICENSE                 MIT License
└─ README.md
```

---

## 卸载与恢复

1. 在「豆包 · 质肤」小窗口点「退出」并确认（会留下 `host_exit.flag`，本次开机看护不再自动拉起）；若窗口被隐藏，可先从任务管理器结束 `DoubaoBuxuWatchdog.exe`，再结束 `DoubaoBuxuSkin.exe`。
2. 运行 `install-shortcut.ps1 -Remove` 移除快捷方式、开机启动项与看护自启项。
3. 删除整个解压目录（如果开启过余笺，`cookies_cache.bin` 会一并删除）。
4. 重启豆包即可回到原版界面。

---

## 许可

[MIT License](LICENSE) © 2026 [buxu777](https://github.com/buxu777)

本项目是个人制作的非官方粉丝主题，与豆包 / 字节跳动无关联，也未获得其背书；「豆包」等名称与商标归其权利人所有。