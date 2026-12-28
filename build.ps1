# 一键编译「不虚 · 质肤（豆包版）」注入器（.NET Framework 4.x，Windows 自带 csc 即可）
# 用法：在仓库根目录运行  powershell -ExecutionPolicy Bypass -File .\build.ps1
# 输出：dist\DoubaoBuxuSkin.exe 以及运行所需的 skin.js / 图标 / 使用说明
param(
    [string]$OutDir = (Join-Path $PSScriptRoot "dist")
)

$ErrorActionPreference = "Stop"
$root = $PSScriptRoot
$src = Join-Path $root "src"

$csc = $null
$fwDir = $null
foreach ($ver in @("Framework64", "Framework")) {
    $dir = Join-Path $env:WINDIR "Microsoft.NET\$ver\v4.0.30319"
    $p = Join-Path $dir "csc.exe"
    if (Test-Path -LiteralPath $p) { $csc = $p; $fwDir = $dir; break }
}
if (-not $csc) {
    throw "未找到 .NET Framework 4.x 的 csc.exe，请安装 .NET Framework 4.8 后重试。"
}

New-Item -ItemType Directory -Path $OutDir -Force | Out-Null

$wpfDir = Join-Path $fwDir "WPF"
$refs = @(
    "System.dll",
    "System.Core.dll",
    "System.Management.dll",
    "System.Web.Extensions.dll",
    "System.Xaml.dll"
)
$refArgs = @()
foreach ($r in $refs) { $refArgs += "/r:$r" }
foreach ($w in @("PresentationCore.dll", "PresentationFramework.dll", "WindowsBase.dll")) {
    $refArgs += "/r:$(Join-Path $wpfDir $w)"
}

$srcFiles = @(
    (Join-Path $src "DoubaoBuxuSkin.cs"),
    (Join-Path $src "DoubaoQuotaApi.cs"),
    (Join-Path $src "QuotaModels.cs"),
    (Join-Path $src "AssemblyInfo.cs")
)
$exe = Join-Path $OutDir "DoubaoBuxuSkin.exe"
$icon = Join-Path $root "assets\app-icon.ico"

& $csc /nologo /target:winexe /platform:anycpu /optimize+ /utf8output `
    "/out:$exe" "/win32icon:$icon" @refArgs @srcFiles
if ($LASTEXITCODE -ne 0) { throw "编译失败（csc exit $LASTEXITCODE）" }

# 看护程序：开机自启后常驻后台（--loop），豆包在跑但注入器不在时自动把它以 --hidden 拉起来
$wdExe = Join-Path $OutDir "DoubaoBuxuWatchdog.exe"
& $csc /nologo /target:winexe /platform:anycpu /optimize+ /utf8output `
    "/out:$wdExe" "/win32icon:$icon" @refArgs (Join-Path $src "DoubaoBuxuWatchdog.cs")
if ($LASTEXITCODE -ne 0) { throw "看护程序编译失败（csc exit $LASTEXITCODE）" }

Copy-Item -LiteralPath (Join-Path $root "skin.js") -Destination (Join-Path $OutDir "skin.js") -Force
Copy-Item -LiteralPath (Join-Path $root "docs\使用说明.txt") -Destination (Join-Path $OutDir "使用说明.txt") -Force
Copy-Item -LiteralPath $icon -Destination (Join-Path $OutDir "app-icon.ico") -Force
if (Test-Path -LiteralPath (Join-Path $root "scripts\install-shortcut.ps1")) {
    Copy-Item -LiteralPath (Join-Path $root "scripts\install-shortcut.ps1") -Destination (Join-Path $OutDir "install-shortcut.ps1") -Force
}
Write-Host "编译完成：$exe"
Write-Host "输出目录：$OutDir"