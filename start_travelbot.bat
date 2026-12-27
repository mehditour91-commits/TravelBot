@echo off
setlocal
cd /d "%~dp0"

if not exist ".venv\Scripts\python.exe" (
  echo Environnement Python introuvable dans .venv.
  echo Ouvrez PowerShell dans ce dossier et executez: py -m venv .venv
  echo Puis: .venv\Scripts\python.exe -m pip install -r requirements.txt
  pause
  exit /b 1
)

rem Verify the TravelBot health route instead of assuming any listener on port 8000 is this app.
powershell -NoProfile -Command "try { $r=Invoke-WebRequest -Uri 'http://127.0.0.1:8000/health' -TimeoutSec 2 -UseBasicParsing; if ($r.StatusCode -eq 200) { exit 0 } else { exit 1 } } catch { exit 1 }" >nul 2>nul
if errorlevel 1 (
  echo Demarrage de TravelBot Maroc...
  start "TravelBot Maroc - serveur" cmd /k ""%~dp0.venv\Scripts\python.exe" -m uvicorn app:app --host 127.0.0.1 --port 8000"
  echo Attente du demarrage de l'application...
  for /L %%i in (1,1,30) do (
    powershell -NoProfile -Command "try { $r=Invoke-WebRequest -Uri 'http://127.0.0.1:8000/health' -TimeoutSec 2 -UseBasicParsing; if ($r.StatusCode -eq 200) { exit 0 } else { exit 1 } } catch { exit 1 }" >nul 2>nul
    if not errorlevel 1 goto app_ready
    timeout /t 1 /nobreak >nul
  )
  echo TravelBot ne repond pas sur le port 8000.
  echo Regardez la fenetre noire du serveur pour lire le message d'erreur.
  pause
  exit /b 1
)

:app_ready
echo TravelBot Maroc est pret. Ouverture du navigateur...
start "" "http://127.0.0.1:8000/"
endlocal
