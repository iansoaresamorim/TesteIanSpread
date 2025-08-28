@echo off

echo Starting PostgreSQL with Docker...

docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo Docker is not running. Please start Docker Desktop first.
    pause
    exit /b 1
)

echo Stopping existing containers...
docker-compose down

echo Starting containers...
docker-compose up -d

echo Waiting for PostgreSQL to be ready...
timeout /t 10 /nobreak >nul

docker ps | findstr "bookstore-postgres" >nul
if %errorlevel% equ 0 (
    echo PostgreSQL is running!
    echo Connection info:
    echo    Host: localhost
    echo    Port: 5432
    echo    Database: BookstoreDB_Dev (Development) / BookstoreDB (Production)
    echo    Username: postgres
    echo    Password: postgres123
    echo.
    echo PgAdmin available at: http://localhost:8080
    echo    Email: admin@bookstore.com
    echo    Password: admin123
    echo.
    echo To view logs: docker-compose logs -f
    echo To stop: docker-compose down
) else (
    echo Error starting PostgreSQL!
    docker-compose logs
)

pause