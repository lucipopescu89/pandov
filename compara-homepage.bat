@echo off
title Pandov - homepage-ul nou (terenul) si cel vechi (usile), unul langa altul
cd /d "%~dp0"
rem Deschide in doua taburi, ca sa compari (2026-11-29):
rem   http://localhost:3000/                 = homepage-ul de acum: pandantivele ies din pamant
rem   http://localhost:3000/homepage-vechi   = homepage-ul vechi, cu manerele, pastrat intreg
rem Daca site-ul nu e pornit, il porneste (porneste-site.bat) si asteapta.
curl -s -o nul http://localhost:3000 || (echo Pornesc site-ul... & start "Pandov - localhost:3000" "%~dp0porneste-site.bat")
:astept
curl -s -o nul http://localhost:3000 || (timeout /t 2 >NUL & goto astept)
start "" http://localhost:3000/
start "" http://localhost:3000/homepage-vechi
