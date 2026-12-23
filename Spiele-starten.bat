@echo off
rem Startet den Spiele-Server auf Port 8090 und oeffnet TOKEN TYCOON im Browser.
rem Drachenhort AG: http://localhost:8090/
rem Fenster offen lassen, solange du spielst. Zum Beenden: Fenster schliessen.
cd /d "%~dp0"
set PORT=8090
start "" "http://localhost:8090/ki-idle/"
node serve.js
pause
