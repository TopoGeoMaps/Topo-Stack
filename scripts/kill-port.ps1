#Requires -Version 5.1
<#
    Знаходить процес(и), що займають вказаний TCP-порт, і завершує їх.
#>

[CmdletBinding()]
param(
    [Parameter(Position = 0)]
    [int]$Port,

    [switch]$Force
)

try {
    [Console]::OutputEncoding = [System.Text.Encoding]::UTF8
    $OutputEncoding = [System.Text.Encoding]::UTF8
} catch {}

$ErrorActionPreference = 'Stop'
$script:CurrentStep = 'Ініціалізація'

function Set-Step {
    param([string]$Name)
    $script:CurrentStep = $Name
    Write-Host "`n==> $Name" -ForegroundColor Cyan
}

function Invoke-KillPort {
    Set-Step 'Визначення порту'
    if ($Port -le 0) {
        $portInput = Read-Host "Введіть номер порту"
        if (-not [int]::TryParse($portInput, [ref]$Port)) {
            throw "Некоректний номер порту: '$portInput'."
        }
    }
    if ($Port -lt 1 -or $Port -gt 65535) {
        throw "Номер порту має бути в діапазоні 1-65535 (отримано: $Port)."
    }

    Set-Step "Пошук процесів на порту $Port (TCP)"
    $connections = Get-NetTCPConnection -LocalPort $Port -ErrorAction SilentlyContinue

    if (-not $connections) {
        Write-Host "Порт $Port (TCP) не зайнятий жодним процесом." -ForegroundColor Yellow
        return
    }

    $procIds = $connections | Select-Object -ExpandProperty OwningProcess -Unique

    Set-Step 'Визначення процесів за PID'
    $targets = foreach ($procId in $procIds) {
        if ($procId -eq 0) {
            Write-Warning "PID 0 (System Idle) не можна завершити — пропускаю."
            continue
        }
        try {
            $proc = Get-Process -Id $procId -ErrorAction Stop
            [PSCustomObject]@{ Id = $procId; Name = $proc.Name }
        } catch {
            Write-Warning "Процес з PID $procId вже не існує — пропускаю."
        }
    }

    if (-not $targets) {
        Write-Host "Немає процесів, які можна завершити." -ForegroundColor Yellow
        return
    }

    Write-Host "`nЗнайдено на порту ${Port}:" -ForegroundColor Cyan
    $targets | ForEach-Object { Write-Host ("  PID {0,-7} {1}" -f $_.Id, $_.Name) }

    if (-not $Force) {
        $answer = (Read-Host "`nЗавершити ці процеси? (y/n)").Trim().ToLowerInvariant()
        if ($answer -notin @('y', 'yes', 'т', 'так')) {
            Write-Host "Скасовано." -ForegroundColor Yellow
            return
        }
    }

    Set-Step 'Завершення процесів'
    foreach ($target in $targets) {
        try {
            Stop-Process -Id $target.Id -Force -ErrorAction Stop
            Write-Host "Процес PID $($target.Id) ($($target.Name)) завершено." -ForegroundColor Green
        } catch {
            Write-Warning "Не вдалося завершити PID $($target.Id) ($($target.Name)): $($_.Exception.Message). Спробуйте запустити скрипт від імені адміністратора."
        }
    }
}

try {
    Invoke-KillPort
    $exitCode = 0
} catch {
    $exitCode = 1
    Write-Host "`n[ПОМИЛКА] Етап: $($script:CurrentStep)" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
} finally {
    if ($Host.Name -eq 'ConsoleHost' -and -not [Console]::IsInputRedirected) {
        Write-Host "`nНатисніть Enter, щоб закрити це вікно..."
        try { [void][Console]::ReadLine() } catch {}
    }
}

exit $exitCode
