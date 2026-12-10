@echo off
rem Registra Mi Jardin en ProjectOS y pasa docs\bitacora.md como tareas. Se puede repetir.
py -3 -I -B "%~dp0registrar.py"
type "%~dp0resultado-registrar.txt"
pause
