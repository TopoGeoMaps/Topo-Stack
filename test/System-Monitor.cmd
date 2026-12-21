@echo off
title System Monitor

where node >nul 2>nul
if errorlevel 1 (
    echo [31mNode.js не встановлено. Будь ласка, встановіть Node.js перед запуском цього скрипта.[0m
    pause
    exit /b 1
)

cd /d "%~dp0..\SystemMonitor"
npm run dev -- --port 6006 --strictPort
