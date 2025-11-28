# Local Development Setup for FIT AAJ

## Prerequisites
- Java 21
- Maven 3.9+
- Node.js 18+
- MySQL 8.0

## Quick Start (Local Development)

### 1. Start MySQL
```bash
# Windows (if MySQL is installed as service)
net start mysql

# Or start MySQL Workbench and connect to localhost:3306
```

### 2. Create Database
```sql
CREATE DATABASE fitaaj;
```

### 3. Start Backend
```bash
cd fit-aaj-backend
mvn spring-boot:run
```
Backend will start on: http://localhost:8082

### 4. Start Frontend
```bash
cd fit-aaj-frontend
npm install
npm run dev
```
Frontend will start on: http://localhost:5173

## Alternative: Docker Compose (Recommended)
```bash
# In project root
docker-compose up -d
```
This starts everything together with proper networking.

## API Endpoints
- Backend: http://localhost:8082
- Frontend: http://localhost:5173
- Health Check: http://localhost:8082/actuator/health

## Database Configuration
- Host: localhost:3306
- Database: fitaaj
- Username: root
- Password: Marvel@3000

## Troubleshooting
- If "Network Error": Check if backend is running on port 8082
- If "Database Error": Ensure MySQL is running and database exists
- If "CORS Error": Backend allows localhost:5173 by default

## Testing
1. Open http://localhost:5173
2. Register a new user
3. Login with the same credentials
4. Access the dashboard
