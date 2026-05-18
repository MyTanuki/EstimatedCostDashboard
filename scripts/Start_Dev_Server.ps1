param(
  [int]$Port = 5173
)

$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)

Set-Location $Root

function Invoke-Npm {
  param([string[]]$Arguments)

  $npm = Get-Command npm -ErrorAction SilentlyContinue
  if ($npm) {
    & $npm.Source @Arguments
    return
  }

  $localNpm = Get-ChildItem -LiteralPath (Join-Path $Root ".tools") -Recurse -Filter "npm-cli.js" -ErrorAction SilentlyContinue |
    Select-Object -First 1 -ExpandProperty FullName
  $nodeDir = Join-Path $HOME ".cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin"
  $node = Join-Path $nodeDir "node.exe"
  if ($localNpm -and (Test-Path -LiteralPath $node -PathType Leaf)) {
    $env:PATH = "$nodeDir;$env:PATH"
    & $node $localNpm @Arguments
    return
  }

  throw "npm was not found. Install Node.js LTS from https://nodejs.org, or download local npm into .tools."
}

if (-not (Test-Path -LiteralPath (Join-Path $Root "node_modules") -PathType Container)) {
  Write-Host "Installing dependencies..."
  Invoke-Npm @("install")
}

$url = "http://127.0.0.1:$Port/"
Start-Process $url
Invoke-Npm @("run", "dev", "--", "--host", "127.0.0.1", "--port", "$Port")
