#!/bin/bash

# Docker PostgreSQL Setup Script for Subscription Management

set -e

echo "🐳 Setting up PostgreSQL with Docker..."

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "Docker is not installed. Please install Docker first."
    echo "   Visit: https://www.docker.com/get-started"
    exit 1
fi

echo "Docker $(docker --version) detected"

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
    echo "Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

echo "Docker Compose detected"

# Check if container is already running
if docker ps | grep -q subscription-management-db; then
    echo "PostgreSQL container is already running"
    read -p "Do you want to restart it? (y/n): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        echo "Stopping existing container..."
        docker-compose down
    else
        echo "Using existing container"
        exit 0
    fi
fi

# Start PostgreSQL container
echo "Starting PostgreSQL container..."
docker-compose up -d

# Wait for PostgreSQL to be ready
echo "⏳ Waiting for PostgreSQL to be ready..."
max_attempts=30
attempt=0

while [ $attempt -lt $max_attempts ]; do
    if docker exec subscription-management-db pg_isready -U postgres > /dev/null 2>&1; then
        echo "PostgreSQL is ready!"
        break
    fi
    attempt=$((attempt + 1))
    echo "   Attempt $attempt/$max_attempts..."
    sleep 2
done

if [ $attempt -eq $max_attempts ]; then
    echo "PostgreSQL failed to start within expected time"
    exit 1
fi

# Check if migrations were applied
echo "📊 Checking database schema..."
sleep 2

# Test connection
if docker exec subscription-management-db psql -U postgres -d subscription_management -c "\dt" > /dev/null 2>&1; then
    echo "Database schema initialized successfully"
else
    echo "Database exists but schema may not be initialized"
    echo "Run migrations manually: psql -h localhost -U postgres -d subscription_management -f migrations/001_initial_schema.sql"
fi

echo ""
echo "PostgreSQL is ready!"
echo ""
echo "Connection details:"
echo "  Host: localhost"
echo "  Port: 5432"
echo "  Database: subscription_management"
echo "  Username: postgres"
echo "  Password: postgres"
echo ""
echo "DATABASE_URL=postgresql://postgres:postgres@localhost:5432/subscription_management"
echo ""
echo "To stop the container: docker-compose down"
echo "To view logs: docker-compose logs -f postgres"
