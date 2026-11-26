@echo off
rem DEVLAB by Raphael - double-cliquez sur ce fichier pour lancer DEVLAB.
rem "-ExecutionPolicy Bypass" ne concerne que ce script, pas la configuration de Windows.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0start.ps1" %*
if errorlevel 1 pause
