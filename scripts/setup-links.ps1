param(
  [switch]$Global
)

$ErrorActionPreference = "Stop"

$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$canonicalSkills = Join-Path $repoRoot ".agents\skills"

if (-not (Test-Path $canonicalSkills)) {
  throw "Canonical skills directory not found: $canonicalSkills"
}

function Set-DirJunction {
  param(
    [string]$LinkPath,
    [string]$TargetPath
  )

  $parent = Split-Path -Parent $LinkPath
  if (-not (Test-Path $parent)) {
    New-Item -ItemType Directory -Force -Path $parent | Out-Null
  }

  if (Test-Path -LiteralPath $LinkPath) {
    $item = Get-Item -LiteralPath $LinkPath -Force
    $isReparse = ($item.Attributes -band [IO.FileAttributes]::ReparsePoint) -ne 0
    if ($isReparse) {
      $currentTarget = ($item.Target | Select-Object -First 1)
      $resolvedCurrent = if ($currentTarget) { Resolve-Path -LiteralPath $currentTarget -ErrorAction SilentlyContinue } else { $null }
      $resolvedDesired = Resolve-Path -LiteralPath $TargetPath
      if ($resolvedCurrent -and ($resolvedCurrent.Path -eq $resolvedDesired.Path)) {
        return "unchanged"
      }
      [System.IO.Directory]::Delete($LinkPath, $false)
    } else {
      Remove-Item -LiteralPath $LinkPath -Recurse -Force
    }
  }

  New-Item -ItemType Junction -Path $LinkPath -Target $TargetPath | Out-Null
  return "linked"
}

# 1. Project-local junctions for Claude Code and Cursor
foreach ($localAgent in @(".claude", ".cursor")) {
  $link = Join-Path $repoRoot "$localAgent\skills"
  $status = Set-DirJunction -LinkPath $link -TargetPath $canonicalSkills
  Write-Output "Project $localAgent\skills -> $status"
}

# 2. Optional global per-skill junctions (only interactive-lessons skills; never touches exams/reports)
if ($Global) {
  $skillDirs = Get-ChildItem -Path $canonicalSkills -Directory
  $globalRoots = @(
    (Join-Path $env:USERPROFILE ".gemini\config\skills"),
    (Join-Path $env:USERPROFILE ".claude\skills"),
    (Join-Path $env:USERPROFILE ".cursor\skills"),
    (Join-Path $env:USERPROFILE ".agents\skills")
  )

  foreach ($gRoot in $globalRoots) {
    if (-not (Test-Path $gRoot)) {
      New-Item -ItemType Directory -Force -Path $gRoot | Out-Null
    }
    $linkedCount = 0
    foreach ($s in $skillDirs) {
      $target = $s.FullName
      $link   = Join-Path $gRoot $s.Name
      $null = Set-DirJunction -LinkPath $link -TargetPath $target
      $linkedCount++
    }
    Write-Output "Global $gRoot -> $linkedCount interactive-lessons skills linked"
  }
}
