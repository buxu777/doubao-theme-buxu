[CmdletBinding()]
param(
    [Parameter(Position = 0)]
    [ValidateSet("install", "status", "restore")]
    [string]$Command = "status",

    [switch]$Startup,
    [switch]$NoLaunch,
    [switch]$NoShortcut,
    [switch]$Purge,
    [string]$InstallDir = (Join-Path $env:LOCALAPPDATA "DoubaoBuxuSkin")
)

$ErrorActionPreference = "Stop"

$SkillDir = Split-Path -Parent $PSScriptRoot
$AssetsDir = Join-Path $SkillDir "assets"
$CopyFiles = @(
    "DoubaoBuxuSkin.exe",
    "DoubaoBuxuWatchdog.exe",
    "skin.js",
    "app-icon.ico",
    "install-shortcut.ps1",
    "使用说明.txt"
)

function Get-ProcessesUnder {
    param([string]$Name, [string]$Dir)
    $full = [IO.Path]::GetFullPath($Dir).TrimEnd('\') + '\'
    $result = @()
    foreach ($p in @(Get-Process -Name $Name -ErrorAction SilentlyContinue)) {
        $pp = $null
        try { $pp = $p.Path } catch { $pp = $null }
        if ($pp -and [IO.Path]::GetFullPath($pp).StartsWith($full, [StringComparison]::OrdinalIgnoreCase)) {
            $result += $p
        }
    }
    return $result
}

function Get-AllProcessesByName {
    param([string]$Name)
    $result = @()
    foreach ($p in @(Get-Process -Name $Name -ErrorAction SilentlyContinue)) {
        $pp = ""
        try { $pp = $p.Path } catch { $pp = "" }
        $result += [pscustomobject]@{ Id = $p.Id; Path = $pp }
    }
    return $result
}

function Get-ShortcutInfo {
    $desktop = [Environment]::GetFolderPath("Desktop")
    $startup = [Environment]::GetFolderPath("Startup")
    $d = @(Get-ChildItem -LiteralPath $desktop -Filter "*.lnk" -ErrorAction SilentlyContinue | Where-Object { $_.Name -like "*质肤*" })
    $s = @(Get-ChildItem -LiteralPath $startup -Filter "*.lnk" -ErrorAction SilentlyContinue | Where-Object { $_.Name -like "*质肤*" })
    return [pscustomobject]@{ DesktopShortcuts = $d; StartupShortcuts = $s }
}

function Invoke-Status {
    $full = [IO.Path]::GetFullPath($InstallDir).TrimEnd('\')
    Write-Output ("安装目录: " + $full)
    $present = 0
    foreach ($f in $CopyFiles) {
        if (Test-Path -LiteralPath (Join-Path $full $f)) { $present++ }
    }
    $installed = $false
    if ($present -eq $CopyFiles.Count) { $installed = $true }
    Write-Output ("已安装: " + $(if ($installed) { "是（" + $present + "/" + $CopyFiles.Count + " 个文件齐全）" } else { "否（" + $present + "/" + $CopyFiles.Count + " 个文件）" }))

    $skinExe = Join-Path $full "DoubaoBuxuSkin.exe"
    if (Test-Path -LiteralPath $skinExe) {
        $ver = ""
        try { $ver = (Get-Item -LiteralPath $skinExe).VersionInfo.FileVersion } catch { $ver = "" }
        Write-Output ("注入器版本: " + $ver)
    }

    $wp = @(Get-ProcessesUnder -Name "DoubaoBuxuWatchdog" -Dir $full)
    $sp = @(Get-ProcessesUnder -Name "DoubaoBuxuSkin" -Dir $full)
    Write-Output ("看护进程: " + $(if ($wp.Count -gt 0) { "运行中（PID " + (($wp | ForEach-Object { $_.Id }) -join ",") + "）" } else { "未运行" }))
    Write-Output ("注入器进程: " + $(if ($sp.Count -gt 0) { "运行中（PID " + (($sp | ForEach-Object { $_.Id }) -join ",") + "）" } else { "未运行" }))

    $otherW = @(Get-AllProcessesByName -Name "DoubaoBuxuWatchdog" | Where-Object { $_.Path -and -not ([IO.Path]::GetFullPath($_.Path).StartsWith($full + '\', [StringComparison]::OrdinalIgnoreCase)) })
    $otherS = @(Get-AllProcessesByName -Name "DoubaoBuxuSkin" | Where-Object { $_.Path -and -not ([IO.Path]::GetFullPath($_.Path).StartsWith($full + '\', [StringComparison]::OrdinalIgnoreCase)) })
    if ($otherW.Count -gt 0 -or $otherS.Count -gt 0) {
        Write-Output "注意: 检测到其他安装位置正在运行不虚质肤（未计入上方状态）："
        foreach ($o in @($otherW + $otherS)) { Write-Output ("  PID " + $o.Id + "  " + $o.Path) }
    }

    $dbx = @(Get-Process -Name "Doubao" -ErrorAction SilentlyContinue)
    Write-Output ("豆包进程: " + $(if ($dbx.Count -gt 0) { "运行中（PID " + (($dbx | ForEach-Object { $_.Id }) -join ",") + "）" } else { "未运行" }))

    $sc = Get-ShortcutInfo
    Write-Output ("桌面快捷方式: " + $(if ($sc.DesktopShortcuts.Count -gt 0) { "存在（" + (($sc.DesktopShortcuts | ForEach-Object { $_.Name }) -join "、") + "）" } else { "不存在" }))
    Write-Output ("开机/看护自启项: " + $(if ($sc.StartupShortcuts.Count -gt 0) { "存在（" + (($sc.StartupShortcuts | ForEach-Object { $_.Name }) -join "、") + "）" } else { "不存在" }))
}

function Invoke-Install {
    if (-not (Test-Path -LiteralPath $AssetsDir)) {
        throw "缺少随包资源目录：$AssetsDir。请重新下载完整插件包。"
    }
    $missing = @()
    foreach ($f in $CopyFiles) {
        if (-not (Test-Path -LiteralPath (Join-Path $AssetsDir $f))) { $missing += $f }
    }
    if ($missing.Count -gt 0) {
        throw ("插件包不完整，assets 目录缺少：" + ($missing -join "、") + "。请重新下载完整插件包。")
    }

    $full = [IO.Path]::GetFullPath($InstallDir)
    New-Item -ItemType Directory -Force -Path $full | Out-Null
    foreach ($f in $CopyFiles) {
        Copy-Item -LiteralPath (Join-Path $AssetsDir $f) -Destination (Join-Path $full $f) -Force
    }
    Write-Output ("已复制 " + $CopyFiles.Count + " 个运行文件到：" + $full)

    if (-not $NoShortcut) {
        $isc = Join-Path $full "install-shortcut.ps1"
        $iscArgs = @("-NoProfile", "-ExecutionPolicy", "Bypass", "-File", $isc)
        if ($Startup) { $iscArgs += "-Startup" }
        & powershell.exe @iscArgs
        if ($LASTEXITCODE -ne 0) { throw "创建快捷方式失败（install-shortcut.ps1 退出码 $LASTEXITCODE）。" }
        Write-Output "快捷方式已处理完成。"
    }

    if ($NoLaunch) {
        Write-Output "已跳过启动（-NoLaunch）。"
        return
    }

    $otherW = @(Get-ProcessesUnder -Name "DoubaoBuxuWatchdog" -Dir $full)
    if ($otherW.Count -gt 0) {
        Write-Output "本安装目录的看护进程已在运行（PID " + (($otherW | ForEach-Object { $_.Id }) -join ",") + "）。"
    }

    $foreign = @()
    foreach ($n in @("DoubaoBuxuWatchdog", "DoubaoBuxuSkin")) {
        foreach ($o in @(Get-AllProcessesByName -Name $n)) {
            if ($o.Path -and -not ([IO.Path]::GetFullPath($o.Path).StartsWith($full + '\', [StringComparison]::OrdinalIgnoreCase))) {
                $foreign += $o
            }
        }
    }
    if ($foreign.Count -gt 0) {
        throw "检测到其他位置的不虚质肤进程正在运行（PID " + (($foreign | ForEach-Object { $_.Id }) -join ",") + "），为避免双开未启动。请先在原位置退出或恢复后再安装。"
    }

    $running = @(Get-ProcessesUnder -Name "DoubaoBuxuSkin" -Dir $full)
    if ($running.Count -gt 0) {
        Write-Output "注入器已在运行（PID " + (($running | ForEach-Object { $_.Id }) -join ",") + "），无需重复启动。"
        return
    }

    Start-Process -FilePath (Join-Path $full "DoubaoBuxuSkin.exe") -ArgumentList "--launch" -WorkingDirectory $full
    Write-Output "已启动不虚质肤（--launch），等待豆包重启并加载皮肤。"
}

function Invoke-Restore {
    $full = [IO.Path]::GetFullPath($InstallDir).TrimEnd('\')
    $stopped = @()
    foreach ($n in @("DoubaoBuxuWatchdog", "DoubaoBuxuSkin")) {
        foreach ($p in @(Get-ProcessesUnder -Name $n -Dir $full)) {
            try {
                Stop-Process -Id $p.Id -Force -ErrorAction Stop
                $stopped += ($n + "(PID " + $p.Id + ")")
            } catch {
                throw ("无法结束进程 " + $n + "（PID " + $p.Id + "）：" + $_.Exception.Message)
            }
        }
        Start-Sleep -Milliseconds 300
    }
    if ($stopped.Count -gt 0) {
        Write-Output ("已结束: " + ($stopped -join "、"))
    } else {
        Write-Output "该安装目录下没有正在运行的看护或注入器。"
    }

    $sc = Get-ShortcutInfo
    $allLnks = @($sc.DesktopShortcuts) + @($sc.StartupShortcuts)
    $removed = @()
    $skipped = @()
    if ($allLnks.Count -gt 0) {
        $ws = New-Object -ComObject WScript.Shell
        foreach ($lnk in $allLnks) {
            $target = ""
            try { $target = $ws.CreateShortcut($lnk.FullName).TargetPath } catch { $target = "" }
            $under = $false
            if ($target) {
                try { $under = [IO.Path]::GetFullPath($target).StartsWith($full + '\', [StringComparison]::OrdinalIgnoreCase) } catch { $under = $false }
            }
            if ($under) {
                Remove-Item -LiteralPath $lnk.FullName -Force
                $removed += $lnk.Name
            } else {
                $skipped += $lnk.Name
            }
        }
    }
    if ($removed.Count -gt 0) {
        Write-Output ("已移除本安装目录的快捷方式/自启项: " + ($removed -join "、"))
    } else {
        Write-Output "没有指向本安装目录的快捷方式或自启项需要移除。"
    }
    if ($skipped.Count -gt 0) {
        Write-Output ("保留指向其他位置的快捷方式（未动）: " + ($skipped -join "、"))
    }

    if ($Purge) {
        $guard = @($env:USERPROFILE.TrimEnd('\'), $env:LOCALAPPDATA.TrimEnd('\'), [IO.Path]::GetPathRoot($full).TrimEnd('\'))
        foreach ($g in $guard) {
            if ([string]::Equals($full, $g, [StringComparison]::OrdinalIgnoreCase)) {
                throw "拒绝删除受保护目录：$full"
            }
        }
        if (-not (Test-Path -LiteralPath $full)) {
            Write-Output "安装目录不存在，无需删除：$full"
        } else {
            Remove-Item -LiteralPath $full -Recurse -Force
            Write-Output "已删除安装目录：$full"
        }
    } else {
        Write-Output "已保留程序文件（如需彻底删除，请加 -Purge）。"
    }
    Write-Output "请手动重启豆包，重启后回到原版界面。"
}

try {
    switch ($Command) {
        "status"  { Invoke-Status }
        "install" { Invoke-Install }
        "restore" { Invoke-Restore }
    }
    exit 0
} catch {
    Write-Output ("失败：" + $_.Exception.Message)
    exit 1
}