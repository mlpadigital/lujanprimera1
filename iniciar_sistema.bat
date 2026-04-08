@echo off
title Sistema Policial Lujan Primera - RED GLOBAL
color 0B

echo Cerrando procesos anteriores para evitar errores...
taskkill /F /IM node.exe /T 2>nul
taskkill /F /IM ssh.exe /T 2>nul
timeout /t 2 >nul
cls

echo =========================================================================
echo       SISTEMA DE BASE DE DATOS DE DETENIDOS - CONEXION GLOBAL
echo =========================================================================
echo.
echo ENCENDIENDO MOTOR DE BASE DE DATOS LOCAL...
start "Servidor Secreto" /MIN "C:\Program Files\nodejs\node.exe" server.js

timeout /t 3 >nul

echo CREANDO PUENTE DE INTERNET INQUEBRANTABLE...
echo Por favor, MANTENGA ESTA VENTANA ABIERTA todo el dia de trabajo.
echo.
echo =========================================================================
echo !! CREDENCIALES DE SEGURIDAD REQUERIDAS PARA INGRESAR.
echo    Usuario: comisaria
echo    Clave: lujan123
echo =========================================================================
echo.
echo Busque mas abajo el texto que dice "https://.....lhr.life" 
echo y escribalo tal cual en el celular!
echo.

ssh -o StrictHostKeyChecking=no -R 80:localhost:3000 nokey@localhost.run
pause
