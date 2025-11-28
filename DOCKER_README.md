# FIT AAJ - Docker Setup

This project includes Docker configuration for both development and production environments.

## Project Structure

```
├── docker-compose.yml              # Main compose file
├── docker-compose.override.yml     # Development overrides
├── nginx/
│   └── nginx.conf                  # Production nginx config
├── fit-aaj-frontend/
│   ├── Dockerfile
│   ├── nginx.conf
│   └── .dockerignore
└── fit-aaj-backend/
    ├── Dockerfile
    └── .dockerignore
```

## Services

- **mysql**: MySQL 8.0 database
- **backend**: Spring Boot API server
- **frontend**: React application with Nginx
- **nginx**: Reverse proxy (production only)

## Quick Start

### Development Mode

```bash
# Start all services in development mode
docker-compose up

# Start in background
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Production Mode

```bash
# Start with production nginx proxy
docker-compose --profile production up -d

# Scale services if needed
docker-compose up -d --scale backend=2
```

## Service URLs

### Development
- Frontend: http://localhost:3000
- Backend API: http://localhost:8080
- Database: localhost:3306

### Production
- Application: http://localhost
- Backend API: http://localhost/api
- Database: localhost:3306

## Database Configuration

The MySQL database is configured with:
- Database: `fitaaj`
- Username: `fitaaj_user`
- Password: `fitaaj_password`
- Root Password: `Marvel@3000`

## Environment Variables

### Backend
- `DB_URL`: Database connection string
- `DB_USERNAME`: Database username
- `DB_PASSWORD`: Database password
- `CORS_ORIGIN`: Allowed CORS origin
- `PORT`: Server port (default: 8080)

### Frontend
- `REACT_APP_API_URL`: Backend API URL

## Useful Commands

```bash
# Rebuild specific service
docker-compose build backend

# Execute commands in running container
docker-compose exec backend bash
docker-compose exec frontend sh

# View service status
docker-compose ps

# View resource usage
docker-compose top

# Clean up everything
docker-compose down -v --remove-orphans
docker system prune -a
```

## Health Checks

All services include health checks:
- Backend: `/actuator/health`
- Frontend: `/health`
- MySQL: `mysqladmin ping`

## Troubleshooting

### Common Issues

1. **Port conflicts**: Change ports in docker-compose.yml
2. **Database connection**: Ensure MySQL is healthy before starting backend
3. **CORS errors**: Check CORS_ORIGIN environment variable
4. **Build failures**: Clear Docker cache with `docker system prune -a`

### Logs

```bash
# View all logs
docker-compose logs

# View specific service logs
docker-compose logs backend
docker-compose logs frontend
docker-compose logs mysql

# Follow logs in real-time
docker-compose logs -f backend
```

### Database Access

```bash
# Connect to MySQL
docker-compose exec mysql mysql -u fitaaj_user -p fitaaj

# Backup database
docker-compose exec mysql mysqldump -u fitaaj_user -p fitaaj > backup.sql

# Restore database
docker-compose exec -T mysql mysql -u fitaaj_user -p fitaaj < backup.sql
```

## Security Notes

- Change default passwords in production
- Use environment files for sensitive data
- Enable SSL/TLS in production
- Regularly update base images
- Use secrets management for production

## Performance Tuning

- Adjust worker connections in nginx.conf
- Configure JVM memory settings for backend
- Use multi-stage builds to reduce image size
- Enable gzip compression
- Set appropriate cache headers
