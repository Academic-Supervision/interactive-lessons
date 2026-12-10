<#
  tidy-workspace.ps1 - one-time tidy of the local folder (D:\LMS\interactive-lessons) to match the
  layout in README.md and subjects\README.md. Nothing is deleted: strays move to _trash\<date>\ (ignored by git); review, then
  delete that folder yourself. Safe to run twice.

  Run from the repository root:
    powershell -ExecutionPolicy Bypass -File scripts\tidy-workspace.ps1          # show what would move
    powershell -ExecutionPolicy Bypass -File scripts\tidy-workspace.ps1 -Apply   # do it
#>
param([switch]$Apply)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root
$stamp = Get-Date -Format 'yyyy-MM-dd_HHmm'
$trash = Join-Path $root "_trash\$stamp"

function Move-Item-Safe($from, $to) {
  if (-not (Test-Path -LiteralPath $from)) { return }
  if (Test-Path -LiteralPath $to) { Write-Host "  skip (target exists): $from -> $to"; return }
  Write-Host ("  {0}: {1} -> {2}" -f ($(if ($Apply) { 'move' } else { 'would move' })), $from, $to)
  if ($Apply) {
    $parent = Split-Path -Parent $to
    if ($parent -and -not (Test-Path -LiteralPath $parent)) { New-Item -ItemType Directory -Path $parent | Out-Null }
    Move-Item -LiteralPath $from -Destination $to
  }
}

Write-Host "1) Older copies of the writing lesson at the root -> _trash (the lesson lives in subjects\english\lessons\ew5-u3-writing)"
# keep Harper (grammar checker) - the lesson needs it in its own vendor folder
$harperSrc = 'res\js\vendor\harper'
$harperDst = 'subjects\english\lessons\ew5-u3-writing\res\js\vendor\harper'
if ((Test-Path -LiteralPath $harperSrc) -and -not (Test-Path -LiteralPath $harperDst)) { Move-Item-Safe $harperSrc $harperDst }
foreach ($p in @('res', 'ew5-u3-writing', 'imsmanifest.xml', 'VOICE_SCRIPT.md', 'voice_lines.json', 'lessons\imsmanifest.xml')) {
  Move-Item-Safe $p (Join-Path $trash $p)
}

Write-Host "2) Built packages -> dist\"
Get-ChildItem -Path 'subjects' -Recurse -Depth 3 -Filter '*.zip' -ErrorAction SilentlyContinue | ForEach-Object {
  Move-Item-Safe $_.FullName (Join-Path $root ("dist\" + $_.Name))
}
Move-Item-Safe 'lessons\ew5-u3-grammar.rar' (Join-Path $trash 'lessons\ew5-u3-grammar.rar')

Write-Host "3) Design sources and skill imports out of the top level"
Move-Item-Safe 'new spark character' 'design\noro-character'
Move-Item-Safe 'skill resources' 'archive\skill-imports'
Move-Item-Safe 'assets' 'design\legacy-guide-images'
Move-Item-Safe 'design\noro-character\Gemini_Generated_Image_r5aurr5aurr5aurr.png' 'design\noro-character\noro-concept-a.png'
Move-Item-Safe 'design\noro-character\Gemini_Generated_Image_r5aurr5aurr5aurr (1).png' 'design\noro-character\noro-concept-b.png'
Move-Item-Safe 'archive\skill-imports\SKILL (1).md' 'archive\skill-imports\teach-SKILL.md'
Move-Item-Safe 'archive\skill-imports\SKILL (2).md' 'archive\skill-imports\web-typography-SKILL.md'

Write-Host "4) Unused files in the grammar lesson -> _trash"
foreach ($p in @('subjects\english\lessons\ew5-u3-grammar\res\js\vendor\Flip.min.js', 'subjects\english\lessons\ew5-u3-grammar\res\js\vendor\SplitText.min.js')) {
  Move-Item-Safe $p (Join-Path $trash $p)
}
Move-Item-Safe 'speech_engine_router.js' (Join-Path $trash 'speech_engine_router.js')

Write-Host "5) Empty (0-byte) media - restore them from git: git checkout -- <file>"
Get-ChildItem -Path 'subjects' -Recurse -File | Where-Object { $_.Length -eq 0 -and $_.Name -ne '.gitkeep' } | ForEach-Object { Write-Host "  EMPTY: $($_.FullName.Substring($root.Length + 1))" }

Write-Host "6) Leftovers in the old lessons\ folder (subjects layout, 2026-12-10) -> subjects\english\lessons\"
# git moves the tracked files on pull; what stays behind is untracked (zips, video-src build output, local notes).
# The three lessons before the move were all English. A file that already exists at the new place goes to _trash.
if (Test-Path -LiteralPath 'lessons') {
  Get-ChildItem -Path 'lessons' -Recurse -File -Force | ForEach-Object {
    $rel = $_.FullName.Substring((Join-Path $root 'lessons').Length + 1)
    $dst = Join-Path 'subjects\english\lessons' $rel
    # built packages never go back inside a lesson folder (see .gitignore): they go to dist\
    if ($_.Extension -eq '.zip') { $dst = Join-Path 'dist' $_.Name }
    if (Test-Path -LiteralPath $dst) { Move-Item-Safe $_.FullName (Join-Path $trash ('lessons\' + $rel)) }
    else { Move-Item-Safe $_.FullName $dst }
  }
  if ($Apply) { Get-ChildItem -Path 'lessons' -Recurse -Directory | Sort-Object { $_.FullName.Length } -Descending | Where-Object { -not (Get-ChildItem -LiteralPath $_.FullName -Force) } | Remove-Item -Force; if (-not (Get-ChildItem -LiteralPath 'lessons' -Force)) { Remove-Item 'lessons' -Force } }
}

Write-Host "7) Empty top-level folders left behind by the moves (no files anywhere inside) -> removed"
# git does not track empty folders, so a pull leaves the old tree (knowledge\, assets\, ...) as empty shells.
$tracked = @(git ls-files | ForEach-Object { ($_ -split '/')[0] } | Sort-Object -Unique)
Get-ChildItem -Path . -Directory -Force | Where-Object {
  $_.Name -notlike '.*' -and $_.Name -ne '_trash' -and $tracked -notcontains $_.Name -and
  -not (Get-ChildItem -LiteralPath $_.FullName -Recurse -File -Force -ErrorAction SilentlyContinue)
} | ForEach-Object {
  Write-Host ("  {0}: {1}\" -f ($(if ($Apply) { 'remove' } else { 'would remove' })), $_.Name)
  if ($Apply) { Remove-Item -LiteralPath $_.FullName -Recurse -Force }
}

if (-not $Apply) { Write-Host "`nNothing moved. Run again with -Apply to do it." }
