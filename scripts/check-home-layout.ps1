param(
  [string]$Project = (Split-Path -Parent $PSScriptRoot),
  [string]$ClientName = 'Codex'
)

$ErrorActionPreference = 'Stop'
$Project = (Resolve-Path -LiteralPath $Project).Path

# Open the home page in Developer Tools before running. This probe is read-only.
$layoutProbe = @'
function() {
  return new Promise(function(resolve) {
    var query = wx.createSelectorQuery();
    query.select('.game-grid').boundingClientRect();
    query.selectAll('.game-card').boundingClientRect();
    query.exec(function(rects) {
      var info = wx.getSystemInfoSync();
      resolve({model:info.model,windowWidth:info.windowWidth,grid:rects[0],cards:rects[1]});
    });
  });
}
'@
# The Windows .cmd shim does not preserve multiline arguments.
$layoutProbe = $layoutProbe -replace '\r?\n', ' '
$rawOutput = (& wechatide -c $ClientName automation_evaluate --project $Project --fn-source $layoutProbe | Out-String)
$jsonStart = $rawOutput.IndexOf('{')
if ($jsonStart -lt 0) { throw "No JSON response: $rawOutput" }
$response = $rawOutput.Substring($jsonStart) | ConvertFrom-Json
if (-not $response.ok) { throw "wechatide probe failed: $rawOutput" }
$layout = $response
while ($null -eq $layout.cards -and $null -ne $layout.result) { $layout = $layout.result }
if ($null -eq $layout.grid -or @($layout.cards).Count -ne 8) {
  throw 'Expected the home page with eight game cards; navigate to pages/index/index first.'
}

$epsilon = 0.5
$rowSizes = @(1, 2, 2, 3)
$offset = 0
$previousBottom = $null
foreach ($size in $rowSizes) {
  $first = $layout.cards[$offset]
  if ($null -ne $previousBottom -and $first.top -le $previousBottom) { throw "Rows overlap." }
  if ([Math]::Abs($first.left - $layout.grid.left) -gt $epsilon) { throw "Row does not reach left edge." }
  $lastRight = $null
  for ($column = 0; $column -lt $size; $column++) {
    $card = $layout.cards[$offset + $column]
    if ([Math]::Abs($card.top - $first.top) -gt $epsilon) { throw "Row wraps." }
    if ([Math]::Abs($card.width - $first.width) -gt 1) { throw "Unequal card widths." }
    if ($null -ne $lastRight -and $card.left -le $lastRight) { throw "Cards overlap." }
    $lastRight = $card.right
  }
  if ([Math]::Abs($lastRight - $layout.grid.right) -gt $epsilon) { throw "Row does not reach right edge." }
  $previousBottom = $first.bottom
  $offset += $size
}

[PSCustomObject]@{
  Result = 'PASS'
  Model = $layout.model
  ViewportWidth = $layout.windowWidth
  GridWidth = $layout.grid.width
  RowSizes = $rowSizes
} | ConvertTo-Json
