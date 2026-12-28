@echo off
setlocal
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0Serve-Local.ps1" -Site Wedding
if errorlevel 1 pause
