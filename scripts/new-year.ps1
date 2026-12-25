param(
  [Parameter(Mandatory = $true)]
  [ValidatePattern("^\d{4}$")]
  [string]$Year,

  [string]$FromYear = "2026"
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$src = Join-Path $root "christmas\$FromYear"
$dst = Join-Path $root "christmas\$Year"

if (-not (Test-Path $src)) {
  throw "Source year directory not found: $src"
}
if (Test-Path $dst) {
  throw "Target year directory already exists (preserving existing archive): $dst"
}

Copy-Item -Path $src -Destination $dst -Recurse

$configPath = Join-Path $dst "config.js"
$configText = Get-Content -Path $configPath -Raw -Encoding UTF8
$configText = $configText.Replace("year: `"$FromYear`"", "year: `"$Year`"")
$configText = $configText.Replace("圣诞快乐 · $FromYear", "圣诞快乐 · $Year")
$configText = $configText.Replace("${FromYear}年圣诞夜", "${Year}年圣诞夜")
Set-Content -Path $configPath -Value $configText -Encoding UTF8 -NoNewline

$indexPath = Join-Path $dst "index.html"
$indexText = Get-Content -Path $indexPath -Raw -Encoding UTF8
$indexText = $indexText.Replace("圣诞快乐 · $FromYear", "圣诞快乐 · $Year")
Set-Content -Path $indexPath -Value $indexText -Encoding UTF8 -NoNewline

Write-Host "Created self-contained archive: $dst"
Write-Host "Existing archive untouched: $src"
Write-Host "Next steps:"
Write-Host "  1. Edit christmas/$Year/config.js with the new letter."
Write-Host "  2. Optionally update root index.html and christmas/index.html to redirect to $Year."
