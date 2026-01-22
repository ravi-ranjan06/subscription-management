import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { SubscriptionPlanModel } from '../../models/SubscriptionPlan.js';
import pool from '../../config/database.js';
import { createMockPlan } from '../helpers/testData.js';
import { mockQueryResult } from '../helpers/mockDatabase.js';

jest.mock('../../config/database.js', () => ({
  __esModule: true,
  default: {
    query: jest.fn(),
  },
}));

const mockPool = pool as jest.Mocked<typeof pool>;

describe('SubscriptionPlanModel', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('findAll', () => {
    it('should find all active plans by default', async () => {
      const mockPlans = [createMockPlan(), createMockPlan()];
      mockPool.query.mockResolvedValueOnce(mockQueryResult(mockPlans));

      const result = await SubscriptionPlanModel.findAll();

      expect(result).toEqual(mockPlans);
      expect(mockPool.query).toHaveBeenCalledWith(
        'SELECT * FROM subscription_plans WHERE is_active = $1 ORDER BY amount ASC',
        [true]
      );
    });

    it('should find all plans when activeOnly is false', async () => {
      const mockPlans = [createMockPlan(), createMockPlan({ is_active: false })];
      mockPool.query.mockResolvedValueOnce(mockQueryResult(mockPlans));

      const result = await SubscriptionPlanModel.findAll(false);

      expect(result).toEqual(mockPlans);
      expect(mockPool.query).toHaveBeenCalledWith(
        'SELECT * FROM subscription_plans ORDER BY amount ASC',
        []
      );
    });
  });

  describe('findById', () => {
    it('should find plan by id', async () => {
      const mockPlan = createMockPlan();
      mockPool.query.mockResolvedValueOnce(mockQueryResult([mockPlan]));

      const result = await SubscriptionPlanModel.findById(mockPlan.id);

      expect(result).toEqual(mockPlan);
      expect(mockPool.query).toHaveBeenCalledWith(
        'SELECT * FROM subscription_plans WHERE id = $1',
        [mockPlan.id]
      );
    });

    it('should return undefined if plan not found', async () => {
      mockPool.query.mockResolvedValueOnce(mockQueryResult([]));

      const result = await SubscriptionPlanModel.findById('non-existent-id');

      expect(result).toBeUndefined();
    });
  });

  describe('create', () => {
    it('should create a new plan with all fields', async () => {
      const mockPlan = createMockPlan();
      mockPool.query.mockResolvedValueOnce(mockQueryResult([mockPlan]));

      const result = await SubscriptionPlanModel.create({
        name: mockPlan.name,
        description: mockPlan.description || undefined,
        amount: mockPlan.amount,
        currency: mockPlan.currency,
        billingInterval: mockPlan.billing_interval,
      });

      expect(result).toEqual(mockPlan);
      expect(mockPool.query).toHaveBeenCalledWith(
        'INSERT INTO subscription_plans (name, description, amount, currency, billing_interval)\n       VALUES ($1, $2, $3, $4, $5) \n       RETURNING *',
        [
          mockPlan.name,
          mockPlan.description,
          mockPlan.amount,
          mockPlan.currency,
          mockPlan.billing_interval,
        ]
      );
    });

    it('should create a new plan with defaults', async () => {
      const mockPlan = createMockPlan();
      mockPool.query.mockResolvedValueOnce(mockQueryResult([mockPlan]));

      const result = await SubscriptionPlanModel.create({
        name: mockPlan.name,
        amount: mockPlan.amount,
      });

      expect(result).toEqual(mockPlan);
      expect(mockPool.query).toHaveBeenCalledWith(
        'INSERT INTO subscription_plans (name, description, amount, currency, billing_interval)\n       VALUES ($1, $2, $3, $4, $5) \n       RETURNING *',
        [mockPlan.name, null, mockPlan.amount, 'USD', 'month']
      );
    });
  });
});
