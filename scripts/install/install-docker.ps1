#Requires -Version 5.1
<#
    Автоматичне встановлення Docker Desktop на Windows.
    Перевіряє наявність Docker, увімкнення WSL2, встановлює Docker Desktop через winget
    і запускає Docker, очікуючи готовності daemon.
#>

[CmdletBinding()]
param(
    [switch]$SkipWsl
)

# Узгоджуємо кодування виводу консолі з UTF-8, щоб кирилиця коректно
# відображалась і в PowerShell, і в cmd.exe (там має бути встановлено
# `chcp 65001` перед викликом цього скрипта — це робить install-docker.cmd).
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

function Test-IsAdministrator {
    $identity = [Security.Principal.WindowsIdentity]::GetCurrent()
    $principal = New-Object Security.Principal.WindowsPrincipal($identity)
    return $principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
}

function Test-DockerInstalled {
    return [bool](Get-Command docker -ErrorAction SilentlyContinue)
}

function Wait-DockerReady {
    param([int]$TimeoutSeconds = 180)

    Write-Host "Очікування готовності Docker daemon (до $TimeoutSeconds сек.)..."
    $deadline = (Get-Date).AddSeconds($TimeoutSeconds)
    while ((Get-Date) -lt $deadline) {
        try {
            docker info *> $null
            if ($LASTEXITCODE -eq 0) {
                Write-Host "Docker daemon готовий." -ForegroundColor Green
                return $true
            }
        } catch {}
        Start-Sleep -Seconds 5
    }
    return $false
}

function Invoke-DockerInstall {
    Set-Step 'Перевірка прав адміністратора'
    if (-not (Test-IsAdministrator)) {
        throw "Запустіть цей скрипт від імені адміністратора (Run as Administrator)."
    }

    Set-Step 'Перевірка, чи Docker вже встановлено'
    if (Test-DockerInstalled) {
        Write-Host "Docker вже встановлено: $(docker --version)"

        Set-Step 'Перевірка, чи запущено Docker daemon'
        if (-not (Wait-DockerReady -TimeoutSeconds 30)) {
            Set-Step 'Запуск Docker Desktop (вже встановлений)'
            Start-Process "$env:ProgramFiles\Docker\Docker\Docker Desktop.exe" -ErrorAction SilentlyContinue
            if (-not (Wait-DockerReady)) {
                throw "Docker Desktop встановлено, але daemon не відповів за відведений час."
            }
        }
        return
    }

    if (-not $SkipWsl) {
        Set-Step 'Увімкнення компонентів WSL2'
        $features = @('Microsoft-Windows-Subsystem-Linux', 'VirtualMachinePlatform')
        $needsReboot = $false

        foreach ($feature in $features) {
            Write-Host "Перевірка компонента $feature..."
            $state = (Get-WindowsOptionalFeature -Online -FeatureName $feature).State
            if ($state -ne 'Enabled') {
                Write-Host "Увімкнення $feature..."
                $result = Enable-WindowsOptionalFeature -Online -FeatureName $feature -NoRestart -All
                if ($result.RestartNeeded) { $needsReboot = $true }
            }
        }

        Set-Step 'Встановлення WSL2 як версії за замовчуванням'
        try {
            wsl --set-default-version 2 *> $null
        } catch {
            Write-Warning "Не вдалося встановити WSL2 як версію за замовчуванням. Можливо, потрібне оновлення ядра WSL: https://aka.ms/wsl2kernel"
        }

        if ($needsReboot) {
            throw "Потрібен перезапуск Windows для завершення увімкнення WSL2. Перезапустіть комп'ютер і запустіть цей скрипт ще раз."
        }
    }

    Set-Step 'Перевірка наявності winget'
    $winget = Get-Command winget -ErrorAction SilentlyContinue
    if (-not $winget) {
        throw "winget не знайдено. Встановіть App Installer з Microsoft Store, або встановіть Docker Desktop вручну: https://www.docker.com/products/docker-desktop/"
    }

    Set-Step 'Встановлення Docker Desktop через winget'
    winget install --id Docker.DockerDesktop --source winget --accept-package-agreements --accept-source-agreements -e
    if ($LASTEXITCODE -ne 0) {
        throw "Встановлення Docker Desktop через winget завершилося з помилкою (код виходу $LASTEXITCODE). Див. вивід winget вище."
    }

    Set-Step 'Запуск Docker Desktop'
    $dockerDesktopExe = "$env:ProgramFiles\Docker\Docker\Docker Desktop.exe"
    if (Test-Path $dockerDesktopExe) {
        Start-Process $dockerDesktopExe
    } else {
        Write-Warning "Не знайдено Docker Desktop.exe за очікуваним шляхом ($dockerDesktopExe). Запустіть Docker Desktop вручну."
    }

    Set-Step 'Очікування готовності Docker daemon'
    if (-not (Wait-DockerReady)) {
        throw "Docker daemon не відповів за відведений час після встановлення. Перевірте Docker Desktop вручну (можливо, потрібен перезапуск системи)."
    }

    Write-Host "`nDocker успішно встановлено та запущено: $(docker --version)" -ForegroundColor Green
}

try {
    Invoke-DockerInstall
    $exitCode = 0
} catch {
    $exitCode = 1
    Write-Host "`n[ПОМИЛКА] Етап: $($script:CurrentStep)" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    Write-Host "Джерело: $($_.InvocationInfo.ScriptName):$($_.InvocationInfo.ScriptLineNumber)" -ForegroundColor DarkGray
} finally {
    if ($Host.Name -eq 'ConsoleHost' -and -not [Console]::IsInputRedirected) {
        Write-Host "`nНатисніть Enter, щоб закрити це вікно..."
        try { [void][Console]::ReadLine() } catch {}
    }
}

exit $exitCode
