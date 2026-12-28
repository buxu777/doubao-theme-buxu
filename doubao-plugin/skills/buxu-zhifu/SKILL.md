---
name: buxu-zhifu
description: 用户提到「不虚 · 质肤」、给豆包电脑版换肤/改配色/调质感/任务清单/思考强度条/余笺积分，或要安装、查看运行状态、恢复豆包原版界面时使用。
metadata:
  display_name: 不虚 · 质肤皮肤助手
  display_description: 安装、启动、检查或恢复豆包电脑版的「不虚 · 质肤」皮肤，并说明配色、质感、布局、头像、思考强度条、任务清单与余笺积分等功能。
---

# 不虚 · 质肤（豆包版）

「不虚 · 质肤」是给 **Windows 电脑版豆包** 用的一套深浅配色皮肤，非官方粉丝项目，与豆包 / 字节跳动无关联。当前版本 v2.7.0。

能力范围：
- 安装 / 启动皮肤（把随包附件复制到 `%LOCALAPPDATA%\DoubaoBuxuSkin`，创建快捷方式，按需启动看护与注入器）。
- 查看安装与运行状态（注入器、看护是否在跑，快捷方式是否存在）。
- 停止注入器与看护、移除快捷方式 / 启动项，恢复豆包原版界面。
- 回答功能问题：18 套深浅配色、纸纹 / 玻璃 / 排印优化、侧栏与内容列宽布局、对话头像、模型菜单内嵌思考强度条、DSH 风格任务清单、可选「余笺」积分只读显示。

皮肤的外观、配色、质感、布局、头像都在豆包窗口右下角的金色「质」按钮里调整；本技能只负责安装与维护，不直接修改皮肤配置。

## 工具说明

所有操作通过 `scripts/buxu-skin.ps1` 完成，随包 `assets/` 已包含 v2.7.0 运行文件：

```powershell
# 查看状态（只读，不会结束任何进程）
powershell -NoProfile -ExecutionPolicy Bypass -File "<skill_dir>\scripts\buxu-skin.ps1" status

# 安装并启动皮肤（默认创建桌面快捷方式并重启豆包）
powershell -NoProfile -ExecutionPolicy Bypass -File "<skill_dir>\scripts\buxu-skin.ps1" install

# 安装时同时创建开机自启与看护自启，或暂不启动 / 不建快捷方式
powershell -NoProfile -ExecutionPolicy Bypass -File "<skill_dir>\scripts\buxu-skin.ps1" install -Startup
powershell -NoProfile -ExecutionPolicy Bypass -File "<skill_dir>\scripts\buxu-skin.ps1" install -NoLaunch -NoShortcut

# 停止看护与注入器、移除快捷方式与启动项（保留程序文件）
powershell -NoProfile -ExecutionPolicy Bypass -File "<skill_dir>\scripts\buxu-skin.ps1" restore

# 在 restore 基础上删除整个安装目录（需先征得用户同意）
powershell -NoProfile -ExecutionPolicy Bypass -File "<skill_dir>\scripts\buxu-skin.ps1" restore -Purge
```

脚本退出码为 0 表示命令执行成功；非 0 时把脚本输出的中文错误原样告诉用户，不要谎报成功。

## 安装与启动流程

1. 先运行 `status`，确认是否已安装、是否已有注入器在运行。
2. 用户要安装或启动时，**先告知「安装会重启豆包，让皮肤生效」，等用户同意后再运行 `install`**；如果豆包里可能有未发送的内容，提醒用户先保存。
3. 安装成功后，告诉用户：豆包重启后右下角会出现金色「质」按钮，点开即可换配色、调质感与布局；「余笺」积分默认关闭，需要时在面板里打开「显示余笺」。
4. 如果用户想开机自动生效，再运行 `install -Startup`（或告知可在解压目录运行 `install-shortcut.ps1 -Startup`）。

## 恢复原版流程

1. 运行 `restore`：结束**当前安装目录下**的看护与注入器，移除桌面快捷方式与启动项。
2. 告知用户「请手动重启豆包」，重启后回到原版界面；不要擅自结束豆包进程。
3. 只有用户明确要求「连文件一起删掉 / 彻底卸载」时，才运行 `restore -Purge`。

## 常见问题回答口径

- **为什么没看到效果**：确认豆包已重启；`status` 里注入器应为「运行中」；确认看的是 Windows 电脑版豆包。若提示「注入器未运行」，运行 `install` 或双击桌面「豆包 · 质肤」快捷方式恢复。
- **余笺积分看不到**：默认出于隐私关闭。在金色「质」面板打开「显示余笺」，标题栏右侧会出现无外框的积分读数；关闭后不读登录态、不请求接口。
- **提示未知发布者**：exe 未做代码签名且以注入方式工作，可能被 SmartScreen 或杀毒软件误报；可审查源码后自行用 `build.ps1` 编译，或只在信任来源后使用。
- **数据与隐私**：皮肤不读取或上传聊天记录；余笺开启时只读本机登录态访问官方额度接口，登录态缓存保存在安装目录的 `cookies_cache.bin`，`restore -Purge` 会一并删除。日志 `host_error.log`、`watchdog.log` 可留作排查。
- **豆包更新后失效**：可能需要作者适配新版本，不要擅自修改豆包安装目录里的文件，先告知用户关注仓库更新。

## 执行边界

- 缺少随包文件或用户指定的路径不存在时，直接告知用户缺少什么、请其补充或重新下载完整插件包；不要扫描「下载」「桌面」或跨设备搜索文件。
- 缺少必需参数（例如用户没说清是要安装、查看状态还是恢复原版）时，先向用户确认，不要自行猜测执行。
- 本机权限不足、PowerShell 不可用或命令执行失败时，如实说明失败现象与输出，不得改用未授权的方式、不得误报命令已成功或功能已上线。