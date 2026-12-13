@echo off
setlocal EnableExtensions

cd /d "%~dp0"
set "WORKBENCH_URL=http://127.0.0.1:8765/"
set "PYTHON_EXE=D:\python.exe"

rem Reuse an existing local service instead of starting a duplicate.
netstat -ano | findstr ":8765" | findstr "LISTENING" >nul
if not errorlevel 1 goto already_running

if exist "%PYTHON_EXE%" goto start_server
for /f "delims=" %%P in ('where python 2^>nul') do if not defined PYTHON_EXE set "PYTHON_EXE=%%P"
if defined PYTHON_EXE goto start_server
for /f "delims=" %%P in ('where py 2^>nul') do if not defined PYTHON_EXE set "PYTHON_EXE=%%P"
if defined PYTHON_EXE goto start_server

echo Python was not found. Please install Python or update PYTHON_EXE in this script.
pause
exit /b 1

:start_server
echo Starting Matrix Theory workbench...
start "Matrix Theory Workbench Service" /D "%~dp0" "%PYTHON_EXE%" "%~dp0start_workbench.py"
timeout /t 2 /nobreak >nul
start "" "%WORKBENCH_URL%"
exit /b 0

:already_running
start "" "%WORKBENCH_URL%"
exit /b 0
