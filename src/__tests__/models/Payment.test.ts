import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { PaymentModel } from '../../models/Payment.js';
import pool from '../../config/database.js';
import { createMockPayment } from '../helpers/testData.js';
import { mockQueryResult } from '../helpers/mockDatabase.js';

jest.mock('../../config/database.js', () => ({
  __esModule: true,
  default: {
    query: jest.fn(),
  },
}));

const mockPool = pool as jest.Mocked<typeof pool>;

describe('PaymentModel', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new payment with all fields', async () => {
      const mockPayment = createMockPayment();
      mockPool.query.mockResolvedValueOnce(mockQueryResult([mockPayment]));

      const result = await PaymentModel.create({
        subscriptionId: mockPayment.subscription_id,
        amount: mockPayment.amount,
        currency: mockPayment.currency,
        status: mockPayment.status,
        paymentMethod: mockPayment.payment_method || undefined,
        stripePaymentIntentId: mockPayment.stripe_payment_intent_id || undefined,
      });

      expect(result).toEqual(mockPayment);
    });

    it('should create payment with defaults', async () => {
      const mockPayment = createMockPayment();
      mockPool.query.mockResolvedValueOnce(mockQueryResult([mockPayment]));

      const result = await PaymentModel.create({
        subscriptionId: mockPayment.subscription_id,
        amount: mockPayment.amount,
      });

      expect(result).toEqual(mockPayment);
      expect(mockPool.query).toHaveBeenCalledWith(
        expect.any(String),
        [
          mockPayment.subscription_id,
          mockPayment.amount,
          'USD',
          'pending',
          null,
          null,
        ]
      );
    });
  });

  describe('findById', () => {
    it('should find payment by id', async () => {
      const mockPayment = createMockPayment();
      mockPool.query.mockResolvedValueOnce(mockQueryResult([mockPayment]));

      const result = await PaymentModel.findById(mockPayment.id);

      expect(result).toEqual(mockPayment);
    });

    it('should return undefined if payment not found', async () => {
      mockPool.query.mockResolvedValueOnce(mockQueryResult([]));

      const result = await PaymentModel.findById('non-existent-id');

      expect(result).toBeUndefined();
    });
  });

  describe('findBySubscriptionId', () => {
    it('should find all payments for a subscription', async () => {
      const mockPayments = [createMockPayment(), createMockPayment()];
      mockPool.query.mockResolvedValueOnce(mockQueryResult(mockPayments));

      const result = await PaymentModel.findBySubscriptionId('subscription-id');

      expect(result).toEqual(mockPayments);
    });
  });

  describe('updateStatus', () => {
    it('should update payment status to succeeded', async () => {
      const mockPayment = createMockPayment();
      const updatedPayment = { ...mockPayment, status: 'succeeded' as const, paid_at: new Date() };
      mockPool.query.mockResolvedValueOnce(mockQueryResult([updatedPayment]));

      const result = await PaymentModel.updateStatus(mockPayment.id, 'succeeded');

      expect(result?.status).toBe('succeeded');
      expect(result?.paid_at).toBeDefined();
    });

    it('should update payment status to failed with reason', async () => {
      const mockPayment = createMockPayment();
      const failureReason = 'Insufficient funds';
      const updatedPayment = { ...mockPayment, status: 'failed' as const, failure_reason: failureReason };
      mockPool.query.mockResolvedValueOnce(mockQueryResult([updatedPayment]));

      const result = await PaymentModel.updateStatus(mockPayment.id, 'failed', failureReason);

      expect(result?.status).toBe('failed');
      expect(result?.failure_reason).toBe(failureReason);
    });

    it('should update payment status without failure reason', async () => {
      const mockPayment = createMockPayment();
      const updatedPayment = { ...mockPayment, status: 'refunded' as const };
      mockPool.query.mockResolvedValueOnce(mockQueryResult([updatedPayment]));

      const result = await PaymentModel.updateStatus(mockPayment.id, 'refunded');

      expect(result?.status).toBe('refunded');
    });
  });

  describe('findByStripeId', () => {
    it('should find payment by stripe payment intent id', async () => {
      const mockPayment = createMockPayment();
      mockPool.query.mockResolvedValueOnce(mockQueryResult([mockPayment]));

      const result = await PaymentModel.findByStripeId(mockPayment.stripe_payment_intent_id!);

      expect(result).toEqual(mockPayment);
    });
  });
});
