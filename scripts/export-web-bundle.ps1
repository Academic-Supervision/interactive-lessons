$ErrorActionPreference = "Stop"

$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$distDir  = Join-Path $repoRoot "dist"
New-Item -ItemType Directory -Force -Path $distDir | Out-Null

$outFile = Join-Path $distDir "INTERACTIVE_LESSONS_BUNDLE.md"
$sb = New-Object System.Text.StringBuilder

$null = $sb.AppendLine("# Interactive Lessons - Portable Cross-Model Context Bundle")
$null = $sb.AppendLine("Generated: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')")
$null = $sb.AppendLine("")

foreach ($doc in @("AGENTS.md", "PEDAGOGY.md", "ARCHITECTURE.md", "STATE.json", "CHANGELOG.md")) {
  $p = Join-Path $repoRoot $doc
  if (Test-Path $p) {
    $null = $sb.AppendLine("---")
    $null = $sb.AppendLine("## File: $doc")
    $null = $sb.AppendLine("")
    $null = $sb.AppendLine((Get-Content $p -Raw -Encoding UTF8))
    $null = $sb.AppendLine("")
  }
}

# Subject sheets: subjects/README.md and subjects/<subject>/README.md (+ PEDAGOGY.md when a subject has one)
Get-ChildItem (Join-Path $repoRoot "subjects") -Recurse -Depth 1 -Include "README.md", "PEDAGOGY.md" -ErrorAction SilentlyContinue | Sort-Object FullName | ForEach-Object {
  $rel = $_.FullName.Substring($repoRoot.Length + 1).Replace('\', '/')
  $null = $sb.AppendLine("---")
  $null = $sb.AppendLine("## File: $rel")
  $null = $sb.AppendLine("")
  $null = $sb.AppendLine((Get-Content $_.FullName -Raw -Encoding UTF8))
  $null = $sb.AppendLine("")
}

$null = $sb.AppendLine("---")
$null = $sb.AppendLine("## Rules (.agents/rules/)")
Get-ChildItem (Join-Path $repoRoot ".agents\rules") -Filter "*.md" | Sort-Object Name | ForEach-Object {
  $null = $sb.AppendLine("### Rule: $($_.Name)")
  $null = $sb.AppendLine((Get-Content $_.FullName -Raw -Encoding UTF8))
  $null = $sb.AppendLine("")
}

$labInstructions = Join-Path $repoRoot ".agents\skills\lab-module-skill\INSTRUCTIONS.md"
if (Test-Path $labInstructions) {
  $null = $sb.AppendLine("---")
  $null = $sb.AppendLine("## Core Skill: lab-module-skill/INSTRUCTIONS.md")
  $null = $sb.AppendLine((Get-Content $labInstructions -Raw -Encoding UTF8))
  $null = $sb.AppendLine("")
}

$null = $sb.AppendLine("---")
$null = $sb.AppendLine("## Registered Interactive Skills (.agents/skills/)")
Get-ChildItem (Join-Path $repoRoot ".agents\skills") -Directory | Sort-Object Name | ForEach-Object {
  $skillMd = Join-Path $_.FullName "SKILL.md"
  $desc = ""
  if (Test-Path $skillMd) {
    $head = (Get-Content $skillMd -TotalCount 15) -join " "
    if ($head -match "description:\s*>?-?\s*(.+?)(?:---|name:|$)") {
      $desc = $Matches[1].Trim()
    }
  }
  $null = $sb.AppendLine("- **$($_.Name)**: $desc")
}

$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
[IO.File]::WriteAllText($outFile, $sb.ToString(), $utf8NoBom)
Write-Output "Generated web bundle: $outFile ($([math]::Round((Get-Item $outFile).Length / 1KB, 1)) KB)"
