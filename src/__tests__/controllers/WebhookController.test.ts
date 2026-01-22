import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { Request, Response } from 'express';
import Stripe from 'stripe';
import { WebhookController } from '../../controllers/WebhookController.js';
import { SubscriptionModel } from '../../models/Subscription.js';
import { PaymentModel } from '../../models/Payment.js';
import pool from '../../config/database.js';
import { createMockSubscription, createMockPayment } from '../helpers/testData.js';

jest.mock('../../models/Subscription.js');
jest.mock('../../models/Payment.js');
jest.mock('../../config/database.js', () => ({
  __esModule: true,
  default: {
    query: jest.fn(),
  },
}));

jest.mock('stripe', () => {
  return jest.fn().mockImplementation(() => ({
    webhooks: {
      constructEvent: jest.fn(),
    },
  }));
});

const mockSubscriptionModel = SubscriptionModel as jest.Mocked<typeof SubscriptionModel>;
const mockPaymentModel = PaymentModel as jest.Mocked<typeof PaymentModel>;
const mockPool = pool as jest.Mocked<typeof pool>;

describe('WebhookController', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let jsonMock: jest.Mock;
  let statusMock: jest.Mock;
  let sendMock: jest.Mock;
  let mockStripe: jest.Mocked<Stripe>;

  beforeEach(() => {
    jsonMock = jest.fn();
    sendMock = jest.fn();
    statusMock = jest.fn().mockReturnValue({ json: jsonMock, send: sendMock });
    mockResponse = {
      status: statusMock as any,
      json: jsonMock,
      send: sendMock,
    };
    mockStripe = new Stripe('test-key') as jest.Mocked<Stripe>;
    process.env.STRIPE_SECRET_KEY = 'sk_test_key';
    process.env.STRIPE_WEBHOOK_SECRET = 'whsec_test_secret';
    jest.clearAllMocks();
  });

  describe('handleStripe', () => {
    it('should handle payment_intent.succeeded event', async () => {
      const mockPayment = createMockPayment();
      const mockEvent: Partial<Stripe.Event> = {
        type: 'payment_intent.succeeded',
        data: {
          object: {
            id: mockPayment.stripe_payment_intent_id!,
          } as Stripe.PaymentIntent,
        },
      };

      mockRequest = {
        headers: { 'stripe-signature': 'test-signature' },
        body: Buffer.from(JSON.stringify(mockEvent)),
      };

      (mockStripe.webhooks.constructEvent as jest.Mock).mockReturnValue(mockEvent);
      mockPool.query.mockResolvedValue({ rows: [] });
      mockPaymentModel.findByStripeId.mockResolvedValueOnce(mockPayment);
      mockPaymentModel.updateStatus.mockResolvedValueOnce(mockPayment);

      // Mock the Stripe constructor
      jest.spyOn(Stripe.prototype as any, 'webhooks').mockReturnValue({
        constructEvent: jest.fn().mockReturnValue(mockEvent),
      });

      await WebhookController.handleStripe(mockRequest as Request, mockResponse as Response);

      expect(jsonMock).toHaveBeenCalledWith({ received: true });
    });

    it('should handle payment_intent.payment_failed event', async () => {
      const mockPayment = createMockPayment();
      const mockEvent: Partial<Stripe.Event> = {
        type: 'payment_intent.payment_failed',
        data: {
          object: {
            id: mockPayment.stripe_payment_intent_id!,
            last_payment_error: { message: 'Card declined' },
          } as Stripe.PaymentIntent,
        },
      };

      mockRequest = {
        headers: { 'stripe-signature': 'test-signature' },
        body: Buffer.from(JSON.stringify(mockEvent)),
      };

      jest.spyOn(Stripe.prototype as any, 'webhooks').mockReturnValue({
        constructEvent: jest.fn().mockReturnValue(mockEvent),
      });

      mockPool.query.mockResolvedValue({ rows: [] });
      mockPaymentModel.findByStripeId.mockResolvedValueOnce(mockPayment);
      mockPaymentModel.updateStatus.mockResolvedValueOnce(mockPayment);

      await WebhookController.handleStripe(mockRequest as Request, mockResponse as Response);

      expect(jsonMock).toHaveBeenCalledWith({ received: true });
    });

    it('should handle customer.subscription.updated event', async () => {
      const mockSubscription = createMockSubscription();
      const mockEvent: Partial<Stripe.Event> = {
        type: 'customer.subscription.updated',
        data: {
          object: {
            id: mockSubscription.stripe_subscription_id!,
            status: 'active',
            cancel_at_period_end: false,
          } as Stripe.Subscription,
        },
      };

      mockRequest = {
        headers: { 'stripe-signature': 'test-signature' },
        body: Buffer.from(JSON.stringify(mockEvent)),
      };

      jest.spyOn(Stripe.prototype as any, 'webhooks').mockReturnValue({
        constructEvent: jest.fn().mockReturnValue(mockEvent),
      });

      mockPool.query.mockResolvedValue({ rows: [] });
      mockSubscriptionModel.findByStripeId.mockResolvedValueOnce(mockSubscription);
      mockSubscriptionModel.updateStatus.mockResolvedValueOnce(mockSubscription);

      await WebhookController.handleStripe(mockRequest as Request, mockResponse as Response);

      expect(jsonMock).toHaveBeenCalledWith({ received: true });
    });

    it('should handle customer.subscription.deleted event', async () => {
      const mockSubscription = createMockSubscription();
      const mockEvent: Partial<Stripe.Event> = {
        type: 'customer.subscription.deleted',
        data: {
          object: {
            id: mockSubscription.stripe_subscription_id!,
          } as Stripe.Subscription,
        },
      };

      mockRequest = {
        headers: { 'stripe-signature': 'test-signature' },
        body: Buffer.from(JSON.stringify(mockEvent)),
      };

      jest.spyOn(Stripe.prototype as any, 'webhooks').mockReturnValue({
        constructEvent: jest.fn().mockReturnValue(mockEvent),
      });

      mockPool.query.mockResolvedValue({ rows: [] });
      mockSubscriptionModel.findByStripeId.mockResolvedValueOnce(mockSubscription);
      mockSubscriptionModel.updateStatus.mockResolvedValueOnce(mockSubscription);

      await WebhookController.handleStripe(mockRequest as Request, mockResponse as Response);

      expect(jsonMock).toHaveBeenCalledWith({ received: true });
    });

    it('should handle invoice.payment_succeeded event', async () => {
      const mockSubscription = createMockSubscription();
      const mockEvent: Partial<Stripe.Event> = {
        type: 'invoice.payment_succeeded',
        data: {
          object: {
            subscription: mockSubscription.stripe_subscription_id!,
            amount_paid: 10000,
            currency: 'usd',
            payment_intent: 'pi_test_123',
          } as Stripe.Invoice,
        },
      };

      mockRequest = {
        headers: { 'stripe-signature': 'test-signature' },
        body: Buffer.from(JSON.stringify(mockEvent)),
      };

      jest.spyOn(Stripe.prototype as any, 'webhooks').mockReturnValue({
        constructEvent: jest.fn().mockReturnValue(mockEvent),
      });

      mockPool.query.mockResolvedValue({ rows: [] });
      mockSubscriptionModel.findByStripeId.mockResolvedValueOnce(mockSubscription);
      mockPaymentModel.create.mockResolvedValueOnce(createMockPayment());
      mockSubscriptionModel.renew.mockResolvedValueOnce(mockSubscription);

      await WebhookController.handleStripe(mockRequest as Request, mockResponse as Response);

      expect(jsonMock).toHaveBeenCalledWith({ received: true });
    });

    it('should handle invoice.payment_failed event', async () => {
      const mockSubscription = createMockSubscription();
      const mockEvent: Partial<Stripe.Event> = {
        type: 'invoice.payment_failed',
        data: {
          object: {
            subscription: mockSubscription.stripe_subscription_id!,
            amount_due: 10000,
            currency: 'usd',
            payment_intent: 'pi_test_123',
            last_payment_error: { message: 'Payment failed' },
          } as Stripe.Invoice,
        },
      };

      mockRequest = {
        headers: { 'stripe-signature': 'test-signature' },
        body: Buffer.from(JSON.stringify(mockEvent)),
      };

      jest.spyOn(Stripe.prototype as any, 'webhooks').mockReturnValue({
        constructEvent: jest.fn().mockReturnValue(mockEvent),
      });

      mockPool.query.mockResolvedValue({ rows: [] });
      mockSubscriptionModel.findByStripeId.mockResolvedValueOnce(mockSubscription);
      mockPaymentModel.create.mockResolvedValueOnce(createMockPayment());
      mockSubscriptionModel.updateStatus.mockResolvedValueOnce(mockSubscription);

      await WebhookController.handleStripe(mockRequest as Request, mockResponse as Response);

      expect(jsonMock).toHaveBeenCalledWith({ received: true });
    });

    it('should return 400 if webhook signature verification fails', async () => {
      mockRequest = {
        headers: { 'stripe-signature': 'invalid-signature' },
        body: Buffer.from('{}'),
      };

      jest.spyOn(Stripe.prototype as any, 'webhooks').mockReturnValue({
        constructEvent: jest.fn().mockImplementation(() => {
          throw new Error('Invalid signature');
        }),
      });

      await WebhookController.handleStripe(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(400);
      expect(sendMock).toHaveBeenCalled();
    });

    it('should handle unhandled event types', async () => {
      const mockEvent: Partial<Stripe.Event> = {
        type: 'unknown.event',
        data: { object: {} },
      };

      mockRequest = {
        headers: { 'stripe-signature': 'test-signature' },
        body: Buffer.from(JSON.stringify(mockEvent)),
      };

      jest.spyOn(Stripe.prototype as any, 'webhooks').mockReturnValue({
        constructEvent: jest.fn().mockReturnValue(mockEvent),
      });

      mockPool.query.mockResolvedValue({ rows: [] });

      await WebhookController.handleStripe(mockRequest as Request, mockResponse as Response);

      expect(jsonMock).toHaveBeenCalledWith({ received: true });
    });

    it('should handle errors during webhook processing', async () => {
      const mockEvent: Partial<Stripe.Event> = {
        type: 'payment_intent.succeeded',
        data: { object: { id: 'pi_test' } as Stripe.PaymentIntent },
      };

      mockRequest = {
        headers: { 'stripe-signature': 'test-signature' },
        body: Buffer.from(JSON.stringify(mockEvent)),
      };

      jest.spyOn(Stripe.prototype as any, 'webhooks').mockReturnValue({
        constructEvent: jest.fn().mockReturnValue(mockEvent),
      });

      mockPool.query
        .mockResolvedValueOnce({ rows: [] }) // Log event
        .mockRejectedValueOnce(new Error('Processing error')); // Process event

      await WebhookController.handleStripe(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(500);
    });
  });
});
