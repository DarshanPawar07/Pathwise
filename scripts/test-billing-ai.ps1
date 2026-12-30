param(
    [string]$PostgresBin = (Join-Path $env:TEMP 'pathwise-postgres-billing/pg/bin')
)

$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$sdk = (Get-Command dotnet -ErrorAction SilentlyContinue).Source
if (!$sdk -or !(& $sdk --list-sdks | Where-Object { $_ -match '^10\.' })) {
    $sdk = Join-Path $env:LOCALAPPDATA 'Pathwise/dotnet/dotnet.exe'
}
if (!(Test-Path -LiteralPath $sdk)) { throw 'The .NET 10 SDK is required.' }

$init = Join-Path $PostgresBin 'initdb.exe'
$ctl = Join-Path $PostgresBin 'pg_ctl.exe'
if (!(Test-Path -LiteralPath $init) -or !(Test-Path -LiteralPath $ctl)) {
    throw 'Pass -PostgresBin with the PostgreSQL 16 bin directory containing initdb.exe and pg_ctl.exe.'
}

$run = Join-Path $env:TEMP ("pathwise-billing-ai-" + [Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $run | Out-Null
$data = Join-Path $run 'data'
$log = Join-Path $run 'postgres.log'
$listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, 0)
$listener.Start()
try { $port = $listener.LocalEndpoint.Port } finally { $listener.Stop() }

& $init -D $data -U postgres -A trust -E UTF8 | Out-Null
if ($LASTEXITCODE -ne 0) { throw 'Could not initialize the isolated PostgreSQL test database.' }
& $ctl -D $data -l $log -o "-h 127.0.0.1 -p $port -c shared_buffers=32MB -c max_connections=24" -w start
if ($LASTEXITCODE -ne 0) { throw "Could not start isolated PostgreSQL. See $log." }

try {
    $testProject = Join-Path $root 'tests/BillingTutorSmoke/BillingTutorSmoke.csproj'
    $api = Join-Path $root 'Backend/src/SKILLabUs.API'
    & $sdk run --project $testProject --artifacts-path (Join-Path $run "build") -- $port $api
    if ($LASTEXITCODE -ne 0) { throw 'Pathwise integration tests failed.' }
} finally {
    & $ctl -D $data -m fast -w stop
}


