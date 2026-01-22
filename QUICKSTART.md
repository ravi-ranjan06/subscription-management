# Quick Start Guide

## Prerequisites

- PostgreSQL 14+ installed and running
- Node.js 18+ installed
- npm or yarn package manager

## Installation

### Option 1: Automated Setup (Recommended)

```bash
./scripts/setup.sh
```

This script will:
- Check prerequisites
- Create the database
- Run migrations
- Install dependencies
- Create `.env` file

### Option 2: Manual Setup

1. **Create PostgreSQL database:**
```bash
createdb subscription_management
```

2. **Run migrations:**
```bash
psql -d subscription_management -f migrations/001_initial_schema.sql
```

3. **Install dependencies:**
```bash
npm install
```

4. **Create `.env` file:**
```bash
cp .env.example .env
# Edit .env with your database credentials and Stripe keys
```

## Configuration

Edit `.env` file with your settings:

```env
DATABASE_URL=postgresql://user:password@localhost:5432/subscription_management
PORT=3000
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

## Running the Server

```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:3000`

## Testing the API

### Health Check
```bash
curl http://localhost:3000/health
```

### Create a User
```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "name": "John Doe"
  }'
```

### Get Subscription Plans
```bash
curl http://localhost:3000/api/plans
```

### Create a Subscription
```bash
curl -X POST http://localhost:3000/api/subscriptions \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user-uuid-here",
    "planId": "plan-uuid-here"
  }'
```

## Database Schema Overview

- **users** - User accounts
- **subscription_plans** - Available plans (Basic, Standard, Premium, Supporter)
- **subscriptions** - Active subscriptions
- **payments** - Payment records
- **invoices** - Generated invoices
- **webhook_events** - Webhook audit log

## API Endpoints

### Users
- `POST /api/users` - Create user
- `GET /api/users/:id` - Get user
- `PATCH /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user (soft delete)

### Subscription Plans
- `GET /api/plans` - List all plans
- `GET /api/plans/:id` - Get plan details

### Subscriptions
- `POST /api/subscriptions` - Create subscription
- `GET /api/subscriptions/:id` - Get subscription
- `GET /api/subscriptions/user/:userId` - Get user's subscriptions
- `PATCH /api/subscriptions/:id` - Update subscription (pause/resume/cancel)
- `POST /api/subscriptions/:id/renew` - Renew subscription period

### Payments
- `POST /api/payments` - Create payment record
- `GET /api/payments/:id` - Get payment
- `GET /api/payments/subscription/:subscriptionId` - Get payment history
- `PATCH /api/payments/:id` - Update payment status

### Webhooks
- `POST /api/webhooks/stripe` - Stripe webhook handler

## Database Views

The schema includes helpful views:

- **subscription_summary** - Subscription details with user and payment info
- **revenue_analytics** - Monthly revenue breakdown by plan

Query examples:
```sql
-- View subscription summary
SELECT * FROM subscription_summary WHERE user_id = '...';

-- View revenue analytics
SELECT * FROM revenue_analytics ORDER BY month DESC;
```

## Next Steps

1. **Integrate Payment Gateway**: Connect Stripe or PayPal
2. **Add Authentication**: Implement JWT or OAuth
3. **Add Email Notifications**: Send invoices and payment confirmations
4. **Add Admin Dashboard**: Build UI for managing subscriptions
5. **Add Testing**: Write unit and integration tests

## Troubleshooting

### Database Connection Error
- Verify PostgreSQL is running: `pg_isready`
- Check DATABASE_URL in `.env`
- Verify database exists: `psql -l`

### Migration Errors
- Ensure database is empty or use a fresh database
- Check PostgreSQL version: `psql --version`

### Port Already in Use
- Change PORT in `.env`
- Or kill the process using port 3000
