import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { Request, Response } from 'express';
import { PaymentController } from '../../controllers/PaymentController.js';
import { PaymentModel } from '../../models/Payment.js';
import { SubscriptionModel } from '../../models/Subscription.js';
import { createMockPayment, createMockSubscription } from '../helpers/testData.js';

jest.mock('../../models/Payment.js');
jest.mock('../../models/Subscription.js');

const mockPaymentModel = PaymentModel as jest.Mocked<typeof PaymentModel>;
const mockSubscriptionModel = SubscriptionModel as jest.Mocked<typeof SubscriptionModel>;

describe('PaymentController', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let jsonMock: jest.Mock;
  let statusMock: jest.Mock;

  beforeEach(() => {
    jsonMock = jest.fn().mockReturnValue({} as Response);
    statusMock = jest.fn().mockReturnValue({
      json: jsonMock,
    } as unknown as Response);
    mockResponse = {
      status: statusMock as any,
      json: jsonMock as any,
    };
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new payment successfully', async () => {
      const mockSubscription = createMockSubscription();
      const mockPayment = createMockPayment();
      mockRequest = {
        body: {
          subscriptionId: mockSubscription.id,
          amount: 100,
          currency: 'USD',
        },
      };
      mockSubscriptionModel.findById.mockResolvedValueOnce(mockSubscription);
      mockPaymentModel.create.mockResolvedValueOnce(mockPayment);

      await PaymentController.create(mockRequest as Request, mockResponse as Response);

      expect(mockSubscriptionModel.findById).toHaveBeenCalledWith(mockSubscription.id);
      expect(mockPaymentModel.create).toHaveBeenCalled();
      expect(statusMock).toHaveBeenCalledWith(201);
      expect(jsonMock).toHaveBeenCalledWith(mockPayment);
    });

    it('should create payment with defaults', async () => {
      const mockSubscription = createMockSubscription();
      const mockPayment = createMockPayment();
      mockRequest = {
        body: {
          subscriptionId: mockSubscription.id,
          amount: 100,
        },
      };
      mockSubscriptionModel.findById.mockResolvedValueOnce(mockSubscription);
      mockPaymentModel.create.mockResolvedValueOnce(mockPayment);

      await PaymentController.create(mockRequest as Request, mockResponse as Response);

      expect(mockPaymentModel.create).toHaveBeenCalledWith(
        expect.objectContaining({
          currency: 'USD',
          status: 'pending',
        })
      );
    });

    it('should return 404 if subscription not found', async () => {
      mockRequest = {
        body: {
          subscriptionId: 'non-existent-id',
          amount: 100,
        },
      };
      mockSubscriptionModel.findById.mockResolvedValueOnce(undefined);

      await PaymentController.create(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(404);
    });
  });

  describe('getById', () => {
    it('should return payment by id', async () => {
      const mockPayment = createMockPayment();
      mockRequest = { params: { id: mockPayment.id } };
      mockPaymentModel.findById.mockResolvedValueOnce(mockPayment);

      await PaymentController.getById(mockRequest as Request, mockResponse as Response);

      expect(jsonMock).toHaveBeenCalledWith(mockPayment);
    });

    it('should return 404 if payment not found', async () => {
      mockRequest = { params: { id: 'non-existent-id' } };
      mockPaymentModel.findById.mockResolvedValueOnce(undefined);

      await PaymentController.getById(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(404);
    });
  });

  describe('getBySubscriptionId', () => {
    it('should return all payments for a subscription', async () => {
      const mockPayments = [createMockPayment(), createMockPayment()];
      mockRequest = { params: { subscriptionId: 'subscription-id' } };
      mockPaymentModel.findBySubscriptionId.mockResolvedValueOnce(mockPayments);

      await PaymentController.getBySubscriptionId(mockRequest as Request, mockResponse as Response);

      expect(jsonMock).toHaveBeenCalledWith(mockPayments);
    });
  });

  describe('update', () => {
    it('should update payment status', async () => {
      const mockPayment = createMockPayment();
      mockRequest = {
        params: { id: mockPayment.id },
        body: { status: 'succeeded' },
      };
      mockPaymentModel.updateStatus.mockResolvedValueOnce({
        ...mockPayment,
        status: 'succeeded',
      });

      await PaymentController.update(mockRequest as Request, mockResponse as Response);

      expect(mockPaymentModel.updateStatus).toHaveBeenCalledWith(
        mockPayment.id,
        'succeeded',
        undefined
      );
    });

    it('should update payment with failure reason', async () => {
      const mockPayment = createMockPayment();
      mockRequest = {
        params: { id: mockPayment.id },
        body: { status: 'failed', failureReason: 'Insufficient funds' },
      };
      mockPaymentModel.updateStatus.mockResolvedValueOnce({
        ...mockPayment,
        status: 'failed',
      });

      await PaymentController.update(mockRequest as Request, mockResponse as Response);

      expect(mockPaymentModel.updateStatus).toHaveBeenCalledWith(
        mockPayment.id,
        'failed',
        'Insufficient funds'
      );
    });

    it('should return 404 if payment not found', async () => {
      mockRequest = {
        params: { id: 'non-existent-id' },
        body: { status: 'succeeded' },
      };
      mockPaymentModel.updateStatus.mockResolvedValueOnce(undefined);

      await PaymentController.update(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(404);
    });
  });
});
