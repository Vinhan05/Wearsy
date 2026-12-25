<#
.SYNOPSIS
    Fast-installs (and optionally builds) the WEARSY mobile APK onto the Android Studio emulator and launches it.
#>

param(
    [switch]$Build,
    [ValidateSet("debug", "release")]
    [string]$Mode = "debug",
    [string]$DeviceId = "",
    [string]$AvdName = "Pixel_8"
)

$ErrorActionPreference = "Stop"

$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path
$adb = Join-Path $env:LOCALAPPDATA "Android\Sdk\platform-tools\adb.exe"
$emulator = Join-Path $env:LOCALAPPDATA "Android\Sdk\emulator\emulator.exe"
$apkPath = Join-Path $repoRoot "releases\apk\wearsy-latest.apk"
$packageId = "app.wearsy.mobile"

if (-not (Test-Path $adb)) {
    throw "ADB not found at: $adb"
}

if ($Build) {
    Write-Host "[*] Building APK ($Mode)..." -ForegroundColor Yellow
    & (Join-Path $repoRoot "build_and_archive_apk.ps1") -Mode $Mode
    if ($LASTEXITCODE -ne 0) {
        exit $LASTEXITCODE
    }
}

if (-not (Test-Path $apkPath)) {
    throw "APK not found at $apkPath. Run with -Build first."
}

# Detect connected emulator/device
$devicesOutput = & $adb devices
$connected = @()
foreach ($line in $devicesOutput) {
    if ($line -match "^(\S+)\s+device$") {
        $connected += $matches[1]
    }
}

if (-not $DeviceId) {
    if ($connected -contains "emulator-5556") {
        $DeviceId = "emulator-5556"
    } elseif ($connected.Count -gt 0) {
        $DeviceId = $connected[0]
    } else {
        if (-not (Test-Path $emulator)) {
            throw "No emulator connected and emulator.exe not found at: $emulator"
        }
        Write-Host "[*] Starting AVD '$AvdName'..." -ForegroundColor Yellow
        Start-Process $emulator -ArgumentList "-avd $AvdName"
        & $adb wait-for-device
        $DeviceId = (& $adb devices | Where-Object { $_ -match "^(\S+)\s+device$" } | ForEach-Object { $matches[1] } | Select-Object -First 1)
    }
}

Write-Host "[+] Target Device: $DeviceId" -ForegroundColor Green
Write-Host "[*] Installing $apkPath ..." -ForegroundColor Yellow
& $adb -s $DeviceId install -r -d $apkPath
if ($LASTEXITCODE -ne 0) {
    exit $LASTEXITCODE
}

Write-Host "[*] Launching $packageId ..." -ForegroundColor Yellow
& $adb -s $DeviceId shell monkey -p $packageId -c android.intent.category.LAUNCHER 1 | Out-Null
Write-Host "[OK] WEARSY installed and launched on $DeviceId!" -ForegroundColor Green
