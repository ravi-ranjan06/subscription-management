import { faker } from '@faker-js/faker';
import { User, SubscriptionPlan, Subscription, Payment } from '../../types/index.js';

export const createMockUser = (overrides?: Partial<User>): User => ({
  id: faker.string.uuid(),
  email: faker.internet.email(),
  name: faker.person.fullName(),
  created_at: faker.date.past(),
  updated_at: faker.date.recent(),
  deleted_at: null,
  ...overrides,
});

export const createMockPlan = (overrides?: Partial<SubscriptionPlan>): SubscriptionPlan => ({
  id: faker.string.uuid(),
  name: faker.commerce.productName(),
  description: faker.lorem.sentence(),
  amount: parseFloat(faker.commerce.price({ min: 5, max: 200 })),
  currency: 'USD',
  billing_interval: faker.helpers.arrayElement(['month', 'year']),
  is_active: true,
  created_at: faker.date.past(),
  updated_at: faker.date.recent(),
  ...overrides,
});

export const createMockSubscription = (overrides?: Partial<Subscription>): Subscription => {
  const startDate = faker.date.recent();
  const endDate = new Date(startDate);
  endDate.setMonth(endDate.getMonth() + 1);

  return {
    id: faker.string.uuid(),
    user_id: faker.string.uuid(),
    plan_id: faker.string.uuid(),
    status: faker.helpers.arrayElement(['active', 'paused', 'cancelled', 'expired']),
    current_period_start: startDate,
    current_period_end: endDate,
    cancel_at_period_end: false,
    cancelled_at: null,
    stripe_subscription_id: faker.string.alphanumeric(20),
    created_at: faker.date.past(),
    updated_at: faker.date.recent(),
    plan_name: faker.commerce.productName(),
    plan_amount: parseFloat(faker.commerce.price({ min: 5, max: 200 })),
    billing_interval: 'month',
    ...overrides,
  };
};

export const createMockPayment = (overrides?: Partial<Payment>): Payment => ({
  id: faker.string.uuid(),
  subscription_id: faker.string.uuid(),
  amount: parseFloat(faker.commerce.price({ min: 5, max: 200 })),
  currency: 'USD',
  status: faker.helpers.arrayElement(['pending', 'succeeded', 'failed', 'refunded']),
  payment_method: faker.helpers.arrayElement(['card', 'paypal', 'bank_transfer']),
  stripe_payment_intent_id: faker.string.alphanumeric(20),
  failure_reason: null,
  paid_at: faker.date.recent(),
  created_at: faker.date.past(),
  updated_at: faker.date.recent(),
  ...overrides,
});
