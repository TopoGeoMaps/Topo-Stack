@echo off
title Local Tile Server

where node >nul 2>nul
if errorlevel 1 (
    echo [31mNode.js не встановлено. Будь ласка, встановіть Node.js перед запуском цього скрипта.[0m
    pause
    exit /b 1
)

cd /d "D:\Projects\DiagramService\Local-Tile-Server"
npm run start --port 6010
