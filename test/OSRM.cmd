@echo off
title OSRM ROUTED
cd /d "D:\Projects\DiagramService\OSRM-Server"
osrm-routed.exe ".\osrm\dat\ukraine.osrm" --port 6012
