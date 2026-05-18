param(
  [Parameter(ValueFromRemainingArguments = $true)]
  [string[]]$NpmArgs
)

$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$localNpm = Get-ChildItem -LiteralPath (Join-Path $Root ".tools") -Recurse -Filter "npm-cli.js" -ErrorAction SilentlyContinue |
  Select-Object -First 1 -ExpandProperty FullName
$nodeDir = Join-Path $HOME ".cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin"
$node = Join-Path $nodeDir "node.exe"

if (-not $localNpm) {
  throw "Local npm was not found under .tools. Download npm first."
}

if (-not (Test-Path -LiteralPath $node -PathType Leaf)) {
  throw "Bundled Node.js was not found: $node"
}

Set-Location $Root
$env:PATH = "$nodeDir;$env:PATH"
& $node $localNpm @NpmArgs
