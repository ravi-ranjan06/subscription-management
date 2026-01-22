# Docker Setup Guide

This guide explains how to set up and use PostgreSQL with Docker for the subscription management system.

## Quick Start

### Using the Setup Script (Recommended)

```bash
./scripts/docker-setup.sh
```

This script will:
1. Check if Docker is installed
2. Start the PostgreSQL container
3. Wait for the database to be ready
4. Verify the schema is initialized
5. Display connection details

### Manual Setup

```bash
# Start PostgreSQL container
docker-compose up -d

# Check if container is running
docker ps | grep subscription-management-db

# View logs
docker-compose logs -f postgres
```

## Docker Configuration

The `docker-compose.yml` file configures:

- **Image**: PostgreSQL 14 Alpine (lightweight)
- **Container Name**: `subscription-management-db`
- **Port**: 5432 (mapped to host)
- **Database**: `subscription_management`
- **Username**: `postgres`
- **Password**: `postgres`
- **Volume**: Persistent data storage
- **Auto-migration**: Initial schema runs automatically

## Connection Details

Once the container is running, use these connection details:

```
Host: localhost
Port: 5432
Database: subscription_management
Username: postgres
Password: postgres
```

**Connection String:**
```
postgresql://postgres:postgres@localhost:5432/subscription_management
```

## Managing the Container

### Start Container
```bash
docker-compose up -d
```

### Stop Container
```bash
docker-compose down
```

### Stop and Remove Data
```bash
docker-compose down -v
```

### View Logs
```bash
docker-compose logs -f postgres
```

### Access PostgreSQL CLI
```bash
docker exec -it subscription-management-db psql -U postgres -d subscription_management
```

### Run SQL Commands
```bash
docker exec -i subscription-management-db psql -U postgres -d subscription_management < migrations/001_initial_schema.sql
```

## Health Check

The container includes a health check. Verify it's healthy:

```bash
docker ps
# Look for "healthy" status
```

Or check directly:
```bash
docker exec subscription-management-db pg_isready -U postgres
```

## Troubleshooting

### Container Won't Start

1. Check if port 5432 is already in use:
   ```bash
   lsof -i :5432
   ```

2. View container logs:
   ```bash
   docker-compose logs postgres
   ```

3. Check Docker status:
   ```bash
   docker ps -a
   ```

### Database Connection Issues

1. Verify container is running:
   ```bash
   docker ps | grep subscription-management-db
   ```

2. Test connection:
   ```bash
   docker exec subscription-management-db pg_isready -U postgres
   ```

3. Check environment variables in `.env` file match Docker settings

### Reset Database

To completely reset the database:

```bash
# Stop and remove container with volumes
docker-compose down -v

# Start fresh
docker-compose up -d
```

### Migration Issues

If migrations didn't run automatically:

```bash
# Connect to database
docker exec -it subscription-management-db psql -U postgres -d subscription_management

# Or run migration file
docker exec -i subscription-management-db psql -U postgres -d subscription_management < migrations/001_initial_schema.sql
```

## Production Considerations

For production, you should:

1. **Change default credentials** - Update `POSTGRES_PASSWORD` in `docker-compose.yml`
2. **Use secrets management** - Don't hardcode passwords
3. **Enable SSL** - Configure SSL connections
4. **Backup strategy** - Set up regular database backups
5. **Resource limits** - Add CPU and memory limits
6. **Network security** - Use Docker networks instead of exposing ports

Example production `docker-compose.yml`:

```yaml
services:
  postgres:
    image: postgres:14-alpine
    environment:
      POSTGRES_PASSWORD_FILE: /run/secrets/postgres_password
    secrets:
      - postgres_password
    networks:
      - internal
    # Don't expose port publicly
    # ports:
    #   - "5432:5432"

secrets:
  postgres_password:
    external: true

networks:
  internal:
    driver: bridge
```

## Data Persistence

Data is stored in a Docker volume named `postgres_data`. This persists even if the container is removed.

To backup data:
```bash
docker exec subscription-management-db pg_dump -U postgres subscription_management > backup.sql
```

To restore data:
```bash
docker exec -i subscription-management-db psql -U postgres subscription_management < backup.sql
```
