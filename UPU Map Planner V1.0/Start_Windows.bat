@echo off
cd /d "%~dp0"
where py >nul 2>&1
if errorlevel 1 (
    python UPU_Map_Planner.py
) else (
    py -3 UPU_Map_Planner.py
)
pause
