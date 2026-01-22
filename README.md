# Subscription Management System

A robust subscription management system for handling monthly donations and recurring payments.

## Database Choice: PostgreSQL (Relational Database)

### Why Relational Database over NoSQL?

After careful analysis of the requirements, **PostgreSQL (relational database)** was chosen over NoSQL solutions like MongoDB for the following reasons:

#### 1. **Financial Transaction Integrity**
- **ACID Compliance**: Subscription systems handle financial transactions that require atomicity, consistency, isolation, and durability
- **Transaction Safety**: When processing payments, we need guarantees that both the payment record and subscription status update together or not at all
- **Data Integrity**: Foreign key constraints ensure referential integrity between users, subscriptions, and payments

#### 2. **Complex Relationships**
- **Structured Relationships**: Subscriptions have clear relationships:
  - Users → Subscriptions (one-to-many)
  - Subscriptions → Payments (one-to-many)
  - Subscriptions → Invoices (one-to-many)
  - Plans → Subscriptions (one-to-many)
- **Join Operations**: Relational databases excel at joining related data for reporting and queries

#### 3. **Reporting & Analytics**
- **SQL Aggregations**: Easy to calculate:
  - Monthly recurring revenue (MRR)
  - Churn rates
  - Revenue by plan
  - Payment success rates
- **Complex Queries**: SQL is ideal for financial reporting and business intelligence

#### 4. **Data Consistency**
- **Schema Enforcement**: Ensures data structure consistency across all records
- **Validation Rules**: Database-level constraints prevent invalid data
- **Audit Trails**: Timestamps and status tracking are easier to manage

#### 5. **Compliance & Audit**
- **Financial Regulations**: Relational databases provide better support for compliance requirements
- **Audit Logging**: Transaction logs and change tracking are well-supported
- **Data Retention**: Better tools for managing historical financial data

### When NoSQL Would Be Appropriate

NoSQL databases like MongoDB would be better suited if:
- Data structure is highly variable and unstructured
- Horizontal scaling at massive scale is the primary concern
- Document-based storage fits the data model better
- Schema flexibility is more important than data integrity

For subscription management, these benefits don't outweigh the critical need for transaction integrity and relationship management.

## Architecture

- **Database**: PostgreSQL 14+
- **Backend**: TypeScript with Node.js and Express
- **Architecture Pattern**: MVC (Model-View-Controller)
  - **Models**: Data access layer (TypeScript)
  - **Controllers**: Business logic layer (TypeScript)
  - **Routes**: Route definitions calling controllers (TypeScript)
- **API**: RESTful API for subscription management
- **Payment Integration**: Stripe/PayPal ready structure
- **Testing**: Jest with 100% code coverage using Faker

## Features

- ✅ User management
- ✅ Subscription plans
- ✅ Monthly recurring subscriptions
- ✅ Payment processing integration
- ✅ Invoice generation
- ✅ Subscription lifecycle management (active, paused, cancelled)
- ✅ Payment history tracking
- ✅ Webhook handling for payment events

## Setup

### Prerequisites

- PostgreSQL 14+ installed and running
- Node.js 18+
- TypeScript 5.3+

### Database Setup

```bash
# Create database
createdb subscription_management

# Run migrations
psql -d subscription_management -f migrations/001_initial_schema.sql
```

### Installation

```bash
# Install dependencies
npm install

# Build TypeScript
npm run build

# Run migrations
npm run migrate
```

### Environment Variables

Create a `.env` file in the project root:

**For Docker setup (default):**
```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/subscription_management
PORT=3000
NODE_ENV=development
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
APP_URL=http://localhost:3000
```

**For local PostgreSQL:**
```env
DATABASE_URL=postgresql://your_user:your_password@localhost:5432/subscription_management
PORT=3000
NODE_ENV=development
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
APP_URL=http://localhost:3000
```

### Running the Application

```bash
# Development mode (with hot reload)
npm run dev

# Production mode
npm start
```

### Running Tests

```bash
# Run all tests with coverage
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage threshold enforcement
npm run test:coverage
```

## API Endpoints

- `POST /api/users` - Create user
- `GET /api/users/:id` - Get user details
- `POST /api/subscriptions` - Create subscription
- `GET /api/subscriptions/:id` - Get subscription details
- `PATCH /api/subscriptions/:id` - Update subscription (pause/resume/cancel)
- `GET /api/subscriptions/user/:userId` - Get user's subscriptions
- `POST /api/payments` - Record payment
- `GET /api/payments/subscription/:subscriptionId` - Get payment history
- `POST /api/webhooks/stripe` - Handle Stripe webhooks

## Database Schema

See `migrations/001_initial_schema.sql` for the complete schema design.

Key tables:
- `users` - User accounts
- `subscription_plans` - Available subscription plans
- `subscriptions` - Active subscriptions
- `payments` - Payment records
- `invoices` - Generated invoices
- `webhook_events` - Webhook event log
