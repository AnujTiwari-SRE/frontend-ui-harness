@echo off
rem lint-ui.bat - thin wrapper for tools that only run .bat files. Calls the PowerShell gate.
powershell -ExecutionPolicy Bypass -File "%~dp0lint-ui.ps1" %*
exit /b %ERRORLEVEL%
