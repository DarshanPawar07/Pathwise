param(
    [string]$EnvFile = (Join-Path $PSScriptRoot '../.env'),
    [switch]$SkipMigrations,
    [switch]$ImportLegacyUploads
)

$ErrorActionPreference = 'Stop'
if (!(Test-Path -LiteralPath $EnvFile -PathType Leaf)) {
    throw 'Create a local .env from .env.example and set PATHWISE_DATABASE_URL and Jwt__Secret.'
}

$config = @{}
foreach ($line in Get-Content -LiteralPath $EnvFile) {
    if ($line -match '^\s*(PATHWISE_DATABASE_URL|Jwt__Secret|Database__ApplyMigrationsOnStartup|Razorpay__KeyId|Razorpay__KeySecret|Razorpay__WebhookSecret|PathwisePlus__AmountPaise|PathwisePlus__AccessDays|OpenAI_API_KEY|PathwiseAI__ApiKey|PathwiseAI__Model|Razorpay__PlusPlanId|Razorpay__PlusCycles|PracticeJudge__Url|PracticeJudge__Token)\s*=\s*(.*?)\s*$') {
        $value = $Matches[2]
        $key = $Matches[1]
        if ($key -ieq 'OPENAI_API_KEY') { $key = 'OPENAI_API_KEY' }
        if ($value.Length -ge 2 -and ($value[0] -eq [char]34 -or $value[0] -eq [char]39) -and $value[0] -eq $value[$value.Length - 1]) {
            $value = $value.Substring(1, $value.Length - 2)
        }
        $config[$key] = $value
    }
}

$uri = $null
if (![Uri]::TryCreate($config['PATHWISE_DATABASE_URL'], [UriKind]::Absolute, [ref]$uri) -or
    $uri.Scheme -notin @('postgresql', 'postgres') -or
    [string]::IsNullOrWhiteSpace($uri.Host) -or $uri.AbsolutePath.Length -le 1) {
    throw 'Set PATHWISE_DATABASE_URL to the postgresql:// URL from Neon Connect.'
}
$credentials = $uri.UserInfo.Split([char]':', 2)
if ($credentials.Length -ne 2 -or !$credentials[0] -or !$credentials[1]) {
    throw 'The PostgreSQL URL must include the role name and password.'
}
if ([Text.Encoding]::UTF8.GetByteCount([string]$config['Jwt__Secret']) -lt 32) {
    throw 'Set Jwt__Secret in .env to a random secret of at least 32 bytes.'
}
$migrate = $config['Database__ApplyMigrationsOnStartup']
if ($null -ne $migrate -and $migrate -notin @('true', 'false')) {
    throw 'Database__ApplyMigrationsOnStartup must be true or false.'
}

$dotnet = Get-Command dotnet -ErrorAction SilentlyContinue
$portableRoot = $null
if (!$dotnet -or !(& $dotnet --list-sdks | Where-Object { $_ -match '^10\.' })) {
    $portableRoot = Join-Path $env:LOCALAPPDATA 'Pathwise/dotnet'
    $dotnet = Join-Path $portableRoot 'dotnet.exe'
    if (!(Test-Path -LiteralPath $dotnet) -or !(& $dotnet --list-sdks | Where-Object { $_ -match '^10\.' })) {
        throw 'Pathwise needs the .NET 10 SDK. Install it or place the portable SDK under LocalAppData/Pathwise/dotnet.'
    }
}

$connection = New-Object System.Data.Common.DbConnectionStringBuilder
$connection['Host'] = $uri.Host
$connection['Port'] = if ($uri.IsDefaultPort) { 5432 } else { $uri.Port }
$connection['Database'] = [Uri]::UnescapeDataString($uri.AbsolutePath.Substring(1))
$connection['Username'] = [Uri]::UnescapeDataString($credentials[0])
$connection['Password'] = [Uri]::UnescapeDataString($credentials[1])
$connection['SSL Mode'] = 'VerifyFull'

$variables = @{
    ConnectionStrings__Default = $connection.ToString()
    Jwt__Secret = $config['Jwt__Secret']
    Database__ApplyMigrationsOnStartup = if ($migrate -and !$SkipMigrations) { $migrate } else { 'false' }
    ASPNETCORE_ENVIRONMENT = 'Development'
}
foreach ($key in @('Razorpay__KeyId', 'Razorpay__KeySecret', 'Razorpay__WebhookSecret',
    'PathwisePlus__AmountPaise', 'PathwisePlus__AccessDays', 'OPENAI_API_KEY', 'PathwiseAI__ApiKey', 'PathwiseAI__Model', 'Razorpay__PlusPlanId', 'Razorpay__PlusCycles',
    'PracticeJudge__Url', 'PracticeJudge__Token')) {
    if ($config[$key]) { $variables[$key] = $config[$key] }
}
if ($portableRoot) { $variables['DOTNET_ROOT'] = $portableRoot }
$previous = @{}
try {
    foreach ($key in $variables.Keys) {
        $previous[$key] = [Environment]::GetEnvironmentVariable($key, 'Process')
        [Environment]::SetEnvironmentVariable($key, $variables[$key], 'Process')
    }
    $project = Join-Path $PSScriptRoot '../Backend/src/SKILLabUs.API/SKILLabUs.API.csproj'
    $apiArguments = @('--urls', 'http://127.0.0.1:5000')
    $configuration = 'Debug'
    if ($ImportLegacyUploads) {
        $apiArguments += '--import-legacy-uploads'
        $configuration = 'Release'
    }
    & $dotnet run --project $project --configuration $configuration --no-launch-profile -- @apiArguments
    if ($LASTEXITCODE -ne 0) { throw 'The Pathwise API exited with an error.' }
} finally {
    foreach ($key in $previous.Keys) {
        if ($null -eq $previous[$key]) {
            Remove-Item -LiteralPath ("Env:" + $key) -ErrorAction SilentlyContinue
        } else {
            [Environment]::SetEnvironmentVariable($key, $previous[$key], 'Process')
        }
    }
}
