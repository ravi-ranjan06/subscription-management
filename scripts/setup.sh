#!/bin/bash

# Subscription Management System Setup Script

set -e

echo "Setting up Subscription Management System..."

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    echo "PostgreSQL is not installed. Please install PostgreSQL 14+ first."
    echo "   Visit: https://www.postgresql.org/download/"
    exit 1
fi

# Check PostgreSQL version
PG_VERSION=$(psql --version | awk '{print $3}' | cut -d. -f1)
if [ "$PG_VERSION" -lt 14 ]; then
    echo "PostgreSQL 14+ is required. Current version: $(psql --version)"
    exit 1
fi

echo "PostgreSQL $(psql --version) detected"

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "Node.js is not installed. Please install Node.js 18+ first."
    echo "   Visit: https://nodejs.org/"
    exit 1
fi

NODE_VERSION=$(node --version | cut -d'v' -f2 | cut -d. -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "Node.js 18+ is required. Current version: $(node --version)"
    exit 1
fi

echo "Node.js $(node --version) detected"

# Read database configuration
read -p "Enter PostgreSQL database name [subscription_management]: " DB_NAME
DB_NAME=${DB_NAME:-subscription_management}

read -p "Enter PostgreSQL username [postgres]: " DB_USER
DB_USER=${DB_USER:-postgres}

read -p "Enter PostgreSQL password: " -s DB_PASSWORD
echo ""

read -p "Enter PostgreSQL host [localhost]: " DB_HOST
DB_HOST=${DB_HOST:-localhost}

read -p "Enter PostgreSQL port [5432]: " DB_PORT
DB_PORT=${DB_PORT:-5432}

# Create database
echo "📦 Creating database..."
export PGPASSWORD=$DB_PASSWORD
psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d postgres -c "CREATE DATABASE $DB_NAME;" 2>/dev/null || echo "Database may already exist, continuing..."

# Run migrations
echo "📊 Running database migrations..."
psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -f migrations/001_initial_schema.sql

echo "✅ Database setup complete!"

# Install Node.js dependencies
echo "📦 Installing Node.js dependencies..."
npm install

# Create .env file
echo "⚙️  Creating .env file..."
cat > .env << EOF
# Database Configuration
DATABASE_URL=postgresql://$DB_USER:$DB_PASSWORD@$DB_HOST:$DB_PORT/$DB_NAME

# Server Configuration
PORT=3000
NODE_ENV=development

# Stripe Configuration (update with your keys)
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key

# Application Configuration
APP_URL=http://localhost:3000
EOF

echo ".env file created. Please update Stripe keys in .env file."

echo ""
echo "🎉 Setup complete!"
echo ""
echo "Next steps:"
echo "1. Update Stripe API keys in .env file"
echo "2. Run 'npm start' to start the server"
echo "3. Visit http://localhost:3000/health to verify"
