<#
.SYNOPSIS
Installs and verifies Windows runtime tools required by `.agents/skills/video-explainer`.

.DESCRIPTION
Upstream `.agents/skills/video-explainer/` targets Linux/macOS (`setup.sh` + `npx`).
This project-level setup script leaves the skill untouched and prepares native Windows tools:
  - Node.js 22+ with `--use-system-ca` TLS support
  - FFmpeg & FFprobe
  - Python 3 with `numpy` (and optional `kokoro-onnx` + `soundfile` via `-WithLocalTts`)
  - `hyperframes@0.9.79` CLI (`npm-cache\_npx`)
  - HyperFrames `chrome-headless-shell`
  - HyperFrames Parakeet (`parakeet-tdt-0.6b-v3-int8` + `sherpa-onnx-node`)
  - Optional Three.js vendor cache (`~/.cache/video-explainer/vendor/three.min.js`)

Run video-explainer commands on Windows through `python scripts/run_video_explainer.py ...`.
#>
[CmdletBinding()]
param(
  [switch]$WithLocalTts,
  [switch]$PersistUserEnv,
  [switch]$SmokeTest
)

$ErrorActionPreference = "Stop"

$HF_PKG = "hyperframes@0.9.79"
$HF_VER = "0.9.79"

function Add-SystemCaNodeOption {
  $cur = $env:NODE_OPTIONS
  if ([string]::IsNullOrWhiteSpace($cur)) {
    $env:NODE_OPTIONS = "--use-system-ca"
  } elseif ($cur -notmatch "--use-system-ca") {
    $env:NODE_OPTIONS = "$cur --use-system-ca".Trim()
  }
  $env:PYTHONUTF8 = "1"
  $env:NO_UPDATE_NOTIFIER = "1"
  $env:npm_config_update_notifier = "false"

  if ($PersistUserEnv) {
    $userNodeOpts = [Environment]::GetEnvironmentVariable("NODE_OPTIONS", "User")
    if ([string]::IsNullOrWhiteSpace($userNodeOpts)) {
      [Environment]::SetEnvironmentVariable("NODE_OPTIONS", "--use-system-ca", "User")
    } elseif ($userNodeOpts -notmatch "--use-system-ca") {
      [Environment]::SetEnvironmentVariable("NODE_OPTIONS", "$userNodeOpts --use-system-ca".Trim(), "User")
    }
    [Environment]::SetEnvironmentVariable("PYTHONUTF8", "1", "User")
    Write-Host "[env] Persisted NODE_OPTIONS=--use-system-ca and PYTHONUTF8=1 to User environment."
  }
}

function Require-Command {
  param([string]$Name, [string]$Hint)
  $cmd = Get-Command $Name -ErrorAction SilentlyContinue
  if (-not $cmd) {
    throw "Missing required tool '$Name'. Install hint: $Hint"
  }
  return $cmd.Source
}

function Find-CachedHyperFramesMjs {
  $roots = @()
  if ($env:LOCALAPPDATA) { $roots += (Join-Path $env:LOCALAPPDATA "npm-cache\_npx") }
  $roots += (Join-Path $env:USERPROFILE ".npm\_npx")
  foreach ($r in $roots) {
    if (-not (Test-Path $r)) { continue }
    $pkgs = Get-ChildItem -Path $r -Filter "package.json" -Recurse -Depth 3 -ErrorAction SilentlyContinue |
      Where-Object { $_.Directory.Name -eq "hyperframes" }
    foreach ($p in $pkgs) {
      try {
        $meta = Get-Content $p.FullName -Raw -Encoding UTF8 | ConvertFrom-Json
        if ($meta.version -eq $HF_VER) {
          $mjs = Join-Path $p.DirectoryName "bin\hyperframes.mjs"
          if (Test-Path $mjs) { return $mjs }
        }
      } catch {}
    }
  }
  return $null
}

Add-SystemCaNodeOption

$nodeExe    = Require-Command "node" "Install Node.js 22+ from https://nodejs.org or winget install OpenJS.NodeJS.LTS"
$ffmpegExe  = Require-Command "ffmpeg" "winget install Gyan.FFmpeg"
$ffprobeExe = Require-Command "ffprobe" "winget install Gyan.FFmpeg"
$pythonExe  = Require-Command "python" "Install Python 3.11+ from https://python.org"

$nodeMajor = [int](& $nodeExe -p "process.versions.node.split('.')[0]")
if ($nodeMajor -lt 22) {
  throw "Node.js v22+ required (found $(& $nodeExe -v))."
}

Write-Host "[check] Node $(& $nodeExe -v) | Python $(& $pythonExe --version 2>&1)"
Write-Host "[check] FFmpeg: $ffmpegExe"

# Ensure numpy is available for audio DSP in build.py
$hasNumpy = $false
try {
  & $pythonExe -c "import numpy" 2>$null
  if ($LASTEXITCODE -eq 0) { $hasNumpy = $true }
} catch {}
if (-not $hasNumpy) {
  Write-Host "[install] Installing Python package 'numpy'..."
  & $pythonExe -m pip install --quiet --disable-pip-version-check numpy
  if ($LASTEXITCODE -ne 0) { throw "Failed to install numpy." }
}

if ($WithLocalTts) {
  $hasKokoro = $false
  try {
    & $pythonExe -c "import kokoro_onnx, soundfile" 2>$null
    if ($LASTEXITCODE -eq 0) { $hasKokoro = $true }
  } catch {}
  if (-not $hasKokoro) {
    Write-Host "[install] Installing optional local TTS packages 'kokoro-onnx' and 'soundfile'..."
    & $pythonExe -m pip install --quiet --disable-pip-version-check kokoro-onnx soundfile
    if ($LASTEXITCODE -ne 0) { throw "Failed to install kokoro-onnx / soundfile." }
  }
}

$hfMjs = Find-CachedHyperFramesMjs
if (-not $hfMjs) {
  $npxCmd = (Get-Command "npx.cmd" -ErrorAction SilentlyContinue).Source
  if (-not $npxCmd) { $npxCmd = Require-Command "npx" "Included with Node.js 22+" }
  Write-Host "[install] Caching $HF_PKG via npx..."
  & $npxCmd -y $HF_PKG --version | Out-Null
  if ($LASTEXITCODE -ne 0) { throw "Failed to cache $HF_PKG via npx." }
  $hfMjs = Find-CachedHyperFramesMjs
  if (-not $hfMjs) { throw "Cached $HF_PKG binary not found after npx install." }
}
Write-Host "[ok] HyperFrames CLI ($HF_VER): $hfMjs"

Write-Host "[ensure] Verifying HyperFrames headless Chrome..."
$chromePath = (& $nodeExe $hfMjs browser ensure | Out-String).Trim()
if ($LASTEXITCODE -ne 0) { throw "HyperFrames browser ensure failed." }

Write-Host "[ensure] Verifying Parakeet speech alignment model..."
& $nodeExe $hfMjs models install parakeet | Out-Null
if ($LASTEXITCODE -ne 0) { throw "HyperFrames models install parakeet failed." }

$parakeetDir = Join-Path $env:USERPROFILE ".cache\hyperframes\parakeet\parakeet-tdt-0.6b-v3-int8"
foreach ($req in @("encoder.int8.onnx", "decoder.int8.onnx", "joiner.int8.onnx", "tokens.txt")) {
  $rp = Join-Path $parakeetDir $req
  if (-not (Test-Path $rp)) {
    throw "Expected Parakeet model file missing: $rp"
  }
}
Write-Host "[ok] Parakeet model directory verified: $parakeetDir"

# Match setup.sh optional Three.js vendor cache for Mode: 3d
$threeCache = Join-Path $env:USERPROFILE ".cache\video-explainer\vendor\three.min.js"
if (-not (Test-Path $threeCache)) {
  try {
    New-Item -ItemType Directory -Force -Path (Split-Path $threeCache -Parent) | Out-Null
    Invoke-WebRequest -UseBasicParsing -Uri "https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js" -OutFile $threeCache
    Write-Host "[ok] Cached Three.js vendor bundle: $threeCache"
  } catch {
    Write-Warning "Optional Three.js cache download failed (Mode: motion does not require it): $_"
  }
} else {
  Write-Host "[ok] Three.js vendor cache present: $threeCache"
}

if ($SmokeTest) {
  Write-Host "[smoke] Checking browser path & doctor..."
  $bp = (& $nodeExe $hfMjs browser path | Select-Object -Last 1).Trim()
  if (-not (Test-Path $bp)) { throw "Chrome binary missing at: $bp" }
  Write-Host "[smoke] Chrome binary ready: $bp"
}

Write-Host ""
Write-Host "Video Explainer Windows toolchain ready."
Write-Host "Run workflow scripts via:"
Write-Host "  python scripts/run_video_explainer.py narrate <project_dir>"
Write-Host "  python scripts/run_video_explainer.py render <project_dir> --preview"
Write-Host "  python scripts/run_video_explainer.py render <project_dir> --draft"
Write-Host "  python scripts/run_video_explainer.py qa <project_dir>"
Write-Host "  python scripts/run_video_explainer.py render <project_dir> --share"
