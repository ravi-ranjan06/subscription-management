import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { SubscriptionModel } from '../../models/Subscription.js';
import pool from '../../config/database.js';
import { createMockSubscription, createMockPlan } from '../helpers/testData.js';
import { mockQueryResult } from '../helpers/mockDatabase.js';

jest.mock('../../config/database.js', () => ({
  __esModule: true,
  default: {
    query: jest.fn(),
  },
}));

const mockPool = pool as jest.Mocked<typeof pool>;

describe('SubscriptionModel', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new subscription with monthly billing', async () => {
      const mockPlan = createMockPlan({ billing_interval: 'month' });
      const mockSubscription = createMockSubscription();
      mockPool.query
        .mockResolvedValueOnce(mockQueryResult([mockPlan]))
        .mockResolvedValueOnce(mockQueryResult([mockSubscription]));

      const result = await SubscriptionModel.create({
        userId: mockSubscription.user_id,
        planId: mockPlan.id,
      });

      expect(result).toEqual(mockSubscription);
      expect(mockPool.query).toHaveBeenCalledTimes(2);
    });

    it('should create a new subscription with yearly billing', async () => {
      const mockPlan = createMockPlan({ billing_interval: 'year' });
      const mockSubscription = createMockSubscription();
      mockPool.query
        .mockResolvedValueOnce(mockQueryResult([mockPlan]))
        .mockResolvedValueOnce(mockQueryResult([mockSubscription]));

      const result = await SubscriptionModel.create({
        userId: mockSubscription.user_id,
        planId: mockPlan.id,
      });

      expect(result).toEqual(mockSubscription);
    });

    it('should throw error if plan not found', async () => {
      mockPool.query.mockResolvedValueOnce(mockQueryResult([]));

      await expect(
        SubscriptionModel.create({
          userId: 'user-id',
          planId: 'non-existent-plan',
        })
      ).rejects.toThrow('Subscription plan not found');
    });

    it('should create subscription with stripe subscription id', async () => {
      const mockPlan = createMockPlan();
      const mockSubscription = createMockSubscription();
      const stripeId = 'stripe_sub_123';
      mockPool.query
        .mockResolvedValueOnce(mockQueryResult([mockPlan]))
        .mockResolvedValueOnce(mockQueryResult([mockSubscription]));

      const result = await SubscriptionModel.create({
        userId: mockSubscription.user_id,
        planId: mockPlan.id,
        stripeSubscriptionId: stripeId,
      });

      expect(result).toEqual(mockSubscription);
    });
  });

  describe('findById', () => {
    it('should find subscription by id', async () => {
      const mockSubscription = createMockSubscription();
      mockPool.query.mockResolvedValueOnce(mockQueryResult([mockSubscription]));

      const result = await SubscriptionModel.findById(mockSubscription.id);

      expect(result).toEqual(mockSubscription);
    });

    it('should return undefined if subscription not found', async () => {
      mockPool.query.mockResolvedValueOnce(mockQueryResult([]));

      const result = await SubscriptionModel.findById('non-existent-id');

      expect(result).toBeUndefined();
    });
  });

  describe('findByUserId', () => {
    it('should find all subscriptions for a user', async () => {
      const mockSubscriptions = [createMockSubscription(), createMockSubscription()];
      mockPool.query.mockResolvedValueOnce(mockQueryResult(mockSubscriptions));

      const result = await SubscriptionModel.findByUserId('user-id');

      expect(result).toEqual(mockSubscriptions);
    });
  });

  describe('updateStatus', () => {
    it('should update subscription status', async () => {
      const mockSubscription = createMockSubscription();
      mockPool.query.mockResolvedValueOnce(
        mockQueryResult([{ ...mockSubscription, status: 'paused' }])
      );

      const result = await SubscriptionModel.updateStatus(mockSubscription.id, 'paused');

      expect(result?.status).toBe('paused');
    });

    it('should update status to cancelled with cancelled_at', async () => {
      const mockSubscription = createMockSubscription();
      mockPool.query.mockResolvedValueOnce(
        mockQueryResult([{ ...mockSubscription, status: 'cancelled', cancelled_at: new Date() }])
      );

      const result = await SubscriptionModel.updateStatus(mockSubscription.id, 'cancelled');

      expect(result?.status).toBe('cancelled');
    });

    it('should update cancel_at_period_end', async () => {
      const mockSubscription = createMockSubscription();
      mockPool.query.mockResolvedValueOnce(
        mockQueryResult([{ ...mockSubscription, cancel_at_period_end: true }])
      );

      const result = await SubscriptionModel.updateStatus(
        mockSubscription.id,
        undefined,
        true
      );

      expect(result?.cancel_at_period_end).toBe(true);
    });

    it('should return subscription if no updates provided', async () => {
      const mockSubscription = createMockSubscription();
      mockPool.query.mockResolvedValueOnce(mockQueryResult([mockSubscription]));

      const result = await SubscriptionModel.updateStatus(mockSubscription.id);

      expect(result).toEqual(mockSubscription);
    });
  });

  describe('renew', () => {
    it('should renew monthly subscription', async () => {
      const mockSubscription = createMockSubscription({ billing_interval: 'month' });
      const renewedSubscription = { ...mockSubscription, status: 'active' };
      mockPool.query
        .mockResolvedValueOnce(mockQueryResult([mockSubscription]))
        .mockResolvedValueOnce(mockQueryResult([renewedSubscription]));

      const result = await SubscriptionModel.renew(mockSubscription.id);

      expect(result.status).toBe('active');
    });

    it('should renew yearly subscription', async () => {
      const mockSubscription = createMockSubscription({ billing_interval: 'year' });
      const renewedSubscription = { ...mockSubscription, status: 'active' };
      mockPool.query
        .mockResolvedValueOnce(mockQueryResult([mockSubscription]))
        .mockResolvedValueOnce(mockQueryResult([renewedSubscription]));

      const result = await SubscriptionModel.renew(mockSubscription.id);

      expect(result.status).toBe('active');
    });

    it('should throw error if subscription not found', async () => {
      mockPool.query.mockResolvedValueOnce(mockQueryResult([]));

      await expect(SubscriptionModel.renew('non-existent-id')).rejects.toThrow(
        'Subscription not found'
      );
    });
  });

  describe('findByStripeId', () => {
    it('should find subscription by stripe id', async () => {
      const mockSubscription = createMockSubscription();
      mockPool.query.mockResolvedValueOnce(mockQueryResult([mockSubscription]));

      const result = await SubscriptionModel.findByStripeId(mockSubscription.stripe_subscription_id!);

      expect(result).toEqual(mockSubscription);
    });
  });
});
