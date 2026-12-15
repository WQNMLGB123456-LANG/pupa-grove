$ErrorActionPreference = 'Stop'
$root = Split-Path (Split-Path $PSScriptRoot -Parent) -Parent
$dest = Join-Path $root 'dist'
$game = Join-Path $dest '甲虫物语·林间杯.html'
$guide = Join-Path $root 'docs/试玩说明.txt'
$stage = Join-Path $dest '.build/windows'
$fileName = '甲虫物语·林间杯-v19-Windows安装.exe'

foreach ($asset in @($game, $guide)) {
    if (!(Test-Path -LiteralPath $asset -PathType Leaf) -or (Get-Item -LiteralPath $asset).Length -eq 0) {
        throw "Missing or empty installer input $asset"
    }
}
$csc = Join-Path $env:SystemRoot 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
if (!(Test-Path -LiteralPath $csc)) {
    $csc = Join-Path $env:SystemRoot 'Microsoft.NET\Framework\v4.0.30319\csc.exe'
}
if (!(Test-Path -LiteralPath $csc)) { throw 'Missing .NET Framework C# compiler' }

[void][IO.Directory]::CreateDirectory($stage)
foreach ($name in 'Shared.cs','Launcher.cs','Setup.cs','Beetle.cs','Pupa.ico','app.manifest') {
    Copy-Item -LiteralPath (Join-Path $PSScriptRoot $name) -Destination $stage -Force
}
Push-Location -LiteralPath $stage
try {
    $flags = @('/nologo','/codepage:65001','/target:winexe','/win32manifest:app.manifest',
               '/win32icon:Pupa.ico','/platform:anycpu','/optimize+')
    & $csc @flags '/out:PupaGrove.exe' Shared.cs Launcher.cs
    if ($LASTEXITCODE -ne 0) { throw 'Launcher build failed' }

    $payload = [ordered]@{ Game=$game; Guide=$guide; App=(Join-Path $stage 'PupaGrove.exe') }
    $digests = 'static class Digests {'
    $installedBytes = 0L
    $embeds = @()
    $hashes = @{}
    foreach ($pair in $payload.GetEnumerator()) {
        $name = $pair.Key.ToLowerInvariant()
        $installedBytes += (Get-Item -LiteralPath $pair.Value).Length
        $hashes[$name] = (Get-FileHash -LiteralPath $pair.Value -Algorithm SHA256).Hash
        $digests += 'internal const string '+$pair.Key+'="'+$hashes[$name]+'";'
        $f = [IO.File]::Create((Join-Path $stage "$name.gz"))
        $zip = [IO.Compression.GZipStream]::new($f,[IO.Compression.CompressionLevel]::Optimal)
        try {
            $data = [IO.File]::OpenRead($pair.Value)
            try { $data.CopyTo($zip) } finally { $data.Dispose() }
        } finally { $zip.Dispose(); $f.Dispose() }
        $embeds += "/resource:$name.gz,$name"
    }
    $digests += 'internal const int InstalledMB = '+[int][Math]::Ceiling($installedBytes/1000000.0)+';'
    [IO.File]::WriteAllText((Join-Path $stage 'Digests.cs'),$digests+'}')
    & $csc @flags @embeds "/out:$fileName" Shared.cs Setup.cs Beetle.cs Digests.cs
    if ($LASTEXITCODE -ne 0) { throw 'Installer build failed' }

    # Read and verify the embedded files without launching the installer.
    $out = Join-Path $stage $fileName
    $assembly = [Reflection.Assembly]::Load([IO.File]::ReadAllBytes($out))
    if ($assembly.GetName().Version.ToString() -ne '19.0.0.0') { throw 'Wrong installer version' }
    foreach ($name in $hashes.Keys) {
        $raw = $assembly.GetManifestResourceStream($name)
        $zip = [IO.Compression.GZipStream]::new($raw,[IO.Compression.CompressionMode]::Decompress)
        try {
            if ((Get-FileHash -InputStream $zip -Algorithm SHA256).Hash -ne $hashes[$name]) {
                throw "Corrupt embedded file $name"
            }
        } finally { $zip.Dispose(); $raw.Dispose() }
    }
    $target = Join-Path $dest $fileName
    Copy-Item -LiteralPath $out -Destination $target -Force
    Get-Item -LiteralPath $target | Select-Object Name,Length
} finally { Pop-Location }
