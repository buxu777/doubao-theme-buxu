# 为「不虚 · 质肤 · 豆包主题皮肤」创建/更新桌面快捷方式（可选创建开机启动项）
# 用法（在解压目录里运行）：
#   powershell -ExecutionPolicy Bypass -File .\install-shortcut.ps1
#   powershell -ExecutionPolicy Bypass -File .\install-shortcut.ps1 -Startup
#   powershell -ExecutionPolicy Bypass -File .\install-shortcut.ps1 -Remove
param(
    [switch]$Startup,
    [switch]$Remove
)

$ErrorActionPreference = "Stop"
$base = if (Test-Path -LiteralPath (Join-Path $PSScriptRoot "DoubaoBuxuSkin.exe")) { $PSScriptRoot } else { Split-Path -Parent $PSScriptRoot }
$exe = Join-Path $base "DoubaoBuxuSkin.exe"
$ico = Join-Path $base "app-icon.ico"
if (-not (Test-Path -LiteralPath $ico)) { $ico = Join-Path $base "assets\app-icon.ico" }

$desktopLnk = Join-Path ([Environment]::GetFolderPath("Desktop")) "豆包 · 质肤.lnk"
$startupLnk = Join-Path ([Environment]::GetFolderPath("Startup")) "豆包质肤.lnk"
$watchdogLnk = Join-Path ([Environment]::GetFolderPath("Startup")) "豆包质肤看护.lnk"
$watchdogExe = Join-Path $base "DoubaoBuxuWatchdog.exe"

if ($Remove) {
    foreach ($p in @($desktopLnk, $startupLnk, $watchdogLnk)) {
        if (Test-Path -LiteralPath $p) { Remove-Item -LiteralPath $p -Force }
    }
    Write-Host "已移除豆包 · 质肤快捷方式。"
    exit 0
}

if (-not (Test-Path -LiteralPath $exe)) {
    throw "找不到 DoubaoBuxuSkin.exe，请把本脚本放在解压目录里再运行。"
}

$ws = New-Object -ComObject WScript.Shell

$s = $ws.CreateShortcut($desktopLnk)
$s.TargetPath = $exe
$s.Arguments = "--launch"
$s.WorkingDirectory = $base
if (Test-Path -LiteralPath $ico) { $s.IconLocation = "$ico,0" }
$s.Description = "不虚 · 质肤 · 豆包主题皮肤"
$s.Save()

if ($Startup) {
    $s2 = $ws.CreateShortcut($startupLnk)
    $s2.TargetPath = $exe
    $s2.Arguments = "--hidden"
    $s2.WorkingDirectory = $base
    if (Test-Path -LiteralPath $ico) { $s2.IconLocation = "$ico,0" }
    $s2.Description = "不虚 · 质肤 · 豆包主题皮肤 后台注入器"
    $s2.Save()
    if (Test-Path -LiteralPath $watchdogExe) {
        $s3 = $ws.CreateShortcut($watchdogLnk)
        $s3.TargetPath = $watchdogExe
        $s3.Arguments = "--loop"
        $s3.WorkingDirectory = $base
        if (Test-Path -LiteralPath $ico) { $s3.IconLocation = "$ico,0" }
        $s3.Description = "不虚 · 质肤 · 豆包主题皮肤 注入器看护：注入器不在时自动拉起"
        $s3.Save()
    }
}

Write-Host "已创建桌面快捷方式：$desktopLnk"
if ($Startup) { Write-Host "已创建开机启动项：$startupLnk"; if (Test-Path -LiteralPath $watchdogExe) { Write-Host "已创建看护自启项：$watchdogLnk" } }