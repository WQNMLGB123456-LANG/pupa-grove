$ErrorActionPreference = 'Stop'
$root = Split-Path (Split-Path $PSScriptRoot -Parent) -Parent
$dest = Join-Path $root 'dist'
$stage = Join-Path $dest '.build/mobile'
$html = Join-Path $dest '蛹·林间杯-v13-rc1-手机离线网页.html'
$fileName = '蛹·林间杯-v13-rc1-手机扫码试玩.exe'

& node (Join-Path $PSScriptRoot 'build.cjs')
if ($LASTEXITCODE -ne 0) { throw 'Mobile page build failed' }
$csc = Join-Path $env:SystemRoot 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
if (!(Test-Path -LiteralPath $csc)) {
    $csc = Join-Path $env:SystemRoot 'Microsoft.NET\Framework\v4.0.30319\csc.exe'
}
if (!(Test-Path -LiteralPath $csc)) { throw 'Missing .NET Framework C# compiler' }

[void][IO.Directory]::CreateDirectory($stage)
foreach ($name in 'Share.cs','Window.cs','Version.cs','LocalQr.cs','app.manifest','Pupa.ico','icon.png') {
    Copy-Item -LiteralPath (Join-Path $PSScriptRoot $name) -Destination $stage -Force
}
Copy-Item -LiteralPath $html -Destination (Join-Path $stage 'mobile.html') -Force
Push-Location -LiteralPath $stage
try {
    $flags = @('/nologo','/target:winexe','/codepage:65001','/optimize+','/platform:anycpu',
               '/win32manifest:app.manifest','/win32icon:Pupa.ico','/resource:icon.png,Icon',
               '/resource:mobile.html,Mobile','/reference:System.Windows.Forms.dll','/reference:System.Drawing.dll')
    & $csc @flags "/out:$fileName" Share.cs Window.cs Version.cs LocalQr.cs
    if ($LASTEXITCODE -ne 0) { throw 'QR build failed' }

    # Read back the page and icon without opening a window or listening on a port.
    $out = Join-Path $stage $fileName
    $assembly = [Reflection.Assembly]::Load([IO.File]::ReadAllBytes($out))
    if ($assembly.GetName().Version.ToString() -ne '13.0.0.0') { throw 'Wrong QR version' }
    $payload = @{ Mobile=$html; Icon=(Join-Path $PSScriptRoot 'icon.png') }
    foreach ($pair in $payload.GetEnumerator()) {
        $raw = $assembly.GetManifestResourceStream($pair.Key)
        try {
            if ((Get-FileHash -InputStream $raw -Algorithm SHA256).Hash -ne (Get-FileHash -LiteralPath $pair.Value -Algorithm SHA256).Hash) {
                throw "Corrupt QR resource $($pair.Key)"
            }
        } finally { $raw.Dispose() }
    }
    $target = Join-Path $dest $fileName
    Copy-Item -LiteralPath $out -Destination $target -Force
    Get-Item -LiteralPath $target | Select-Object Name,Length
} finally { Pop-Location }
