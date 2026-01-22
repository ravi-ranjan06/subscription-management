# Testing Documentation

## Overview

This project has **100% code coverage** with comprehensive unit tests using Jest and Faker for generating test data.

## Test Structure

The test suite follows the same structure as the source code:

```
src/
├── __tests__/
│   ├── models/          # Model tests
│   ├── controllers/     # Controller tests
│   ├── middleware/      # Middleware tests
│   ├── config/          # Configuration tests
│   └── helpers/         # Test utilities and mocks
```

## Test Coverage

All code paths are tested to achieve 100% coverage:

- ✅ **Models**: All CRUD operations, edge cases, and error handling
- ✅ **Controllers**: All business logic, validation, and error responses
- ✅ **Middleware**: Request validation logic
- ✅ **Configuration**: Database setup and configuration

## Running Tests

```bash
# Run all tests with coverage report
npm test

# Run tests in watch mode (for development)
npm run test:watch

# Run tests with strict coverage threshold (100%)
npm run test:coverage
```

## Coverage Threshold

The project enforces **100% code coverage** across:
- Branches: 100%
- Functions: 100%
- Lines: 100%
- Statements: 100%

If coverage drops below 100%, the test suite will fail.

## Test Data Generation

All test data is generated using **@faker-js/faker** to ensure:
- Realistic test scenarios
- No hardcoded test data
- Variety in test cases
- Easy maintenance

### Example Test Data Helpers

```typescript
import { createMockUser, createMockSubscription, createMockPayment } from '../helpers/testData.js';

const mockUser = createMockUser({
  email: 'custom@example.com',
  name: 'Custom Name'
});
```

## Mocking Strategy

### Database Mocks
- All database queries are mocked using Jest
- Models are tested in isolation
- No actual database connections during tests

### External Services
- Stripe API is fully mocked
- Webhook events are simulated
- No external API calls during tests

## Writing New Tests

### Model Tests
```typescript
describe('ModelName', () => {
  it('should perform action', async () => {
    const mockData = createMockData();
    mockPool.query.mockResolvedValueOnce(mockQueryResult([mockData]));
    
    const result = await ModelName.method();
    
    expect(result).toEqual(mockData);
  });
});
```

### Controller Tests
```typescript
describe('ControllerName', () => {
  it('should handle request', async () => {
    mockRequest = { body: { ... } };
    mockModel.method.mockResolvedValueOnce(mockData);
    
    await Controller.method(mockRequest, mockResponse);
    
    expect(mockResponse.json).toHaveBeenCalledWith(mockData);
  });
});
```

## Test Files

- `models/User.test.ts` - User model tests
- `models/Subscription.test.ts` - Subscription model tests
- `models/Payment.test.ts` - Payment model tests
- `models/SubscriptionPlan.test.ts` - Plan model tests
- `controllers/UserController.test.ts` - User controller tests
- `controllers/SubscriptionController.test.ts` - Subscription controller tests
- `controllers/PaymentController.test.ts` - Payment controller tests
- `controllers/SubscriptionPlanController.test.ts` - Plan controller tests
- `controllers/WebhookController.test.ts` - Webhook handler tests
- `middleware/validation.test.ts` - Validation middleware tests
- `config/database.test.ts` - Database config tests

## Continuous Integration

Tests should be run in CI/CD pipelines:

```yaml
# Example GitHub Actions
- name: Run tests
  run: npm test
```

## Best Practices

1. **Always use Faker** for generating test data
2. **Mock external dependencies** (database, APIs)
3. **Test all code paths** including error cases
4. **Keep tests isolated** - no shared state
5. **Use descriptive test names** that explain what is being tested
6. **Maintain 100% coverage** - add tests for new code immediately
