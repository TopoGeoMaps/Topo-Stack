#Requires -Version 5.1
<#
    Starts the test environments (test/*.cmd except kill-port.cmd) plus the
    SystemMonitor dev server, opens SystemMonitor in the browser once it is
    ready, and then monitors all four TCP ports once per second, repainting
    the status lines in place instead of scrolling the console.
#>

[CmdletBinding()]
param()

try {
    [Console]::OutputEncoding = [System.Text.Encoding]::UTF8
    $OutputEncoding = [System.Text.Encoding]::UTF8
}
catch {}

$ErrorActionPreference = 'Stop'
$script:CurrentStep = 'Init'

function Set-Step {
    param([string]$Name)
    $script:CurrentStep = $Name
}

function Test-PortListening {
    param([int]$Port)
    return [bool](Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue)
}

function Invoke-StartAll {
    Set-Step 'Resolve paths'
    $rootDir = Split-Path -Parent $PSScriptRoot
    $testDir = Join-Path $rootDir 'test'
    $monitorPort = 6006

    $targets = [ordered]@{
        'Tile-Server' = @{
            Port   = 6010
            Launch = { Start-Process -FilePath (Join-Path $testDir 'Tile-Server.cmd') -WorkingDirectory $testDir }
        }
        'KOATUU'      = @{
            Port   = 6011
            Launch = { Start-Process -FilePath (Join-Path $testDir 'KOATUU.cmd') -WorkingDirectory $testDir }
        }
        'OSRM'        = @{
            Port   = 6012
            Launch = { Start-Process -FilePath (Join-Path $testDir 'OSRM.cmd') -WorkingDirectory $testDir }
        }
        'SystemMonitor' = @{
            Port   = $monitorPort
            Launch = { Start-Process -FilePath (Join-Path $testDir 'System-Monitor.cmd') -WorkingDirectory $testDir }
        }
    }

    Set-Step 'Launch environments'
    Write-Host "Запуск середовищ..." -ForegroundColor Cyan

    foreach ($name in $targets.Keys) {
        if (Test-PortListening -Port $targets[$name].Port) {
            Write-Host "  $name вже запущений (порт $($targets[$name].Port))" -ForegroundColor DarkGray
            continue
        }
        Write-Host "  Запускаю $name..." -ForegroundColor DarkCyan
        & $targets[$name].Launch
    }

    Set-Step 'Wait for SystemMonitor'
    Write-Host "Очікування SystemMonitor на порту $monitorPort..." -ForegroundColor Cyan
    $waited = 0
    while (-not (Test-PortListening -Port $monitorPort) -and $waited -lt 30) {
        Start-Sleep -Seconds 1
        $waited += 1
    }

    if (Test-PortListening -Port $monitorPort) {
        Start-Process "http://localhost:$monitorPort"
    }
    else {
        Write-Warning "SystemMonitor не відповів за $waited с - браузер не відкрито."
    }

    Set-Step 'Monitor ports'

    # Print the static header once, remember where the status block starts,
    # then repaint only that block each tick (no Clear-Host, no scrolling).
    Write-Host ''
    Write-Host ('=' * 40)
    $statusTop = [Console]::CursorTop
    foreach ($name in $targets.Keys) { Write-Host '' }
    Write-Host ('=' * 40)
    Write-Host 'Оновлення щосекунди. Ctrl+C - вихід.'

    while ($true) {
        [Console]::SetCursorPosition(0, $statusTop)
        foreach ($name in $targets.Keys) {
            $port = $targets[$name].Port
            $isUp = Test-PortListening -Port $port
            $line = "  {0,-14} port {1,-6} {2}" -f $name, $port, $(if ($isUp) { 'UP' } else { 'DOWN' })
            $line = $line.PadRight([Console]::WindowWidth - 1)
            Write-Host $line -ForegroundColor $(if ($isUp) { 'Green' } else { 'Red' })
        }
        Start-Sleep -Seconds 1
    }
}

try {
    Invoke-StartAll
    $exitCode = 0
}
catch {
    $exitCode = 1
    Write-Host "`n[ERROR] Step: $($script:CurrentStep)" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    Write-Host $_.ScriptStackTrace -ForegroundColor DarkRed
}
finally {
    if ($exitCode -ne 0 -and $Host.Name -eq 'ConsoleHost' -and -not [Console]::IsInputRedirected) {
        Write-Host "`nPress Enter to close..."
        try { [void][Console]::ReadLine() } catch {}
    }
}

exit $exitCode
