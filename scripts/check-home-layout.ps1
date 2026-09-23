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
if ($null -eq $layout.grid -or @($layout.cards).Count -ne 6) {
  throw 'Expected the home page with six game cards; navigate to pages/index/index first.'
}

$epsilon = 0.5
for ($row = 0; $row -lt 3; $row++) {
  $leftCard = $layout.cards[$row * 2]
  $rightCard = $layout.cards[$row * 2 + 1]
  if ([Math]::Abs($leftCard.top - $rightCard.top) -gt $epsilon) {
    throw "Row $($row + 1) wrapped: left top=$($leftCard.top), right top=$($rightCard.top), viewport=$($layout.windowWidth)px."
  }
  if ($rightCard.left -le $leftCard.right) { throw "Row $($row + 1) overlaps." }
  if ($leftCard.left -lt $layout.grid.left - $epsilon -or $rightCard.right -gt $layout.grid.right + $epsilon) {
    throw "Row $($row + 1) overflows the grid."
  }
  if ([Math]::Abs($leftCard.width - $rightCard.width) -gt 1) { throw "Row $($row + 1) has unequal card widths." }
  if ($row -gt 0 -and $leftCard.top -le $layout.cards[($row - 1) * 2].bottom) { throw 'Rows overlap.' }
}

[PSCustomObject]@{
  Result = 'PASS'
  Model = $layout.model
  ViewportWidth = $layout.windowWidth
  GridWidth = $layout.grid.width
  CardWidth = $layout.cards[0].width
  Columns = 2
  Rows = 3
  HorizontalGap = $layout.cards[1].left - $layout.cards[0].right
} | ConvertTo-Json
