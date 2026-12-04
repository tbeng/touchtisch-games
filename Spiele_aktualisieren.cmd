@echo off
setlocal EnableExtensions DisableDelayedExpansion
title Touchtisch - Spiele aktualisieren
set "repo=https://github.com/tbeng/touchtisch-games.git"
git --version >nul 2>&1
if errorlevel 1 (
    echo Bitte Git fuer Windows installieren und diese Datei danach erneut starten.
    echo https://git-scm.com/install/windows
    echo Alternativ in CMD ausfuehren: winget install --id Git.Git -e --source winget
    pause
    exit /b 1
)

pushd "%~dp0" || exit /b 1
if exist ".git" goto update
if exist "Touchtisch-Games\.git" goto installed
echo Lade die drei Spiele von GitHub. Bei Bedarf bitte im Browser anmelden.
git clone --branch main --single-branch "%repo%" "Touchtisch-Games"
if errorlevel 1 goto failed

:installed
cd /d "Touchtisch-Games" || goto failed

:update
git config --get remote.origin.url "^https://github[.]com/tbeng/touchtisch-games[.]git$" >nul
if errorlevel 1 (
    echo Dieser Ordner gehoert nicht zum erwarteten GitHub-Projekt.
    echo Lege die CMD fuer eine neue Installation in einen eigenen Ordner.
    goto failed
)
for /f "delims=" %%B in ('git branch --show-current') do if "%%B"=="main" goto checked
echo Bitte zuerst zum Zweig main wechseln.
goto failed

:checked
git diff --quiet HEAD --
if errorlevel 1 (
    echo Lokale Aenderungen gefunden. Bitte zuerst sichern.
    goto failed
)
echo Pruefe den aktuellen Stand auf GitHub ...
git fetch origin main
if errorlevel 1 goto failed
git merge-base --is-ancestor HEAD FETCH_HEAD
if errorlevel 1 (
    echo Der lokale Stand weicht von GitHub ab. Bitte die Versionen manuell abgleichen.
    goto failed
)
goto apply

:failed
echo Update abgebrochen. Siehe Meldung oben.
popd
pause
exit /b 1

:apply
rem Read the whole block before Git can update this CMD itself.
(
    git merge --ff-only FETCH_HEAD
    if errorlevel 1 (
        echo Update fehlgeschlagen. Siehe Meldung oben.
        popd
        pause
        exit /b 1
    )
    echo.
    echo Spiele aktuell in "%CD%"
    git log -1 --oneline
    echo Die HTML-Dateien direkt oeffnen oder im Browser neu laden.
    popd
    pause
    exit /b 0
)
