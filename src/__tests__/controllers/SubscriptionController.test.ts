import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { Request, Response } from 'express';
import { SubscriptionController } from '../../controllers/SubscriptionController.js';
import { SubscriptionModel } from '../../models/Subscription.js';
import { UserModel } from '../../models/User.js';
import { createMockSubscription, createMockUser } from '../helpers/testData.js';

jest.mock('../../models/Subscription.js');
jest.mock('../../models/User.js');

const mockSubscriptionModel = SubscriptionModel as jest.Mocked<typeof SubscriptionModel>;
const mockUserModel = UserModel as jest.Mocked<typeof UserModel>;

describe('SubscriptionController', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let jsonMock: jest.Mock;
  let statusMock: jest.Mock;

  beforeEach(() => {
    jsonMock = jest.fn();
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
    it('should create a new subscription successfully', async () => {
      const mockUser = createMockUser();
      const mockSubscription = createMockSubscription();
      mockRequest = {
        body: {
          userId: mockUser.id,
          planId: 'plan-id',
        },
      };
      mockUserModel.findById.mockResolvedValueOnce(mockUser);
      mockSubscriptionModel.create.mockResolvedValueOnce(mockSubscription);

      await SubscriptionController.create(mockRequest as Request, mockResponse as Response);

      expect(mockUserModel.findById).toHaveBeenCalledWith(mockUser.id);
      expect(mockSubscriptionModel.create).toHaveBeenCalled();
      expect(statusMock).toHaveBeenCalledWith(201);
      expect(jsonMock).toHaveBeenCalledWith(mockSubscription);
    });

    it('should return 404 if user not found', async () => {
      mockRequest = {
        body: {
          userId: 'non-existent-user',
          planId: 'plan-id',
        },
      };
      mockUserModel.findById.mockResolvedValueOnce(undefined);

      await SubscriptionController.create(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(404);
      expect(jsonMock).toHaveBeenCalledWith({ error: 'User not found' });
    });

    it('should handle errors', async () => {
      const mockUser = createMockUser();
      mockRequest = {
        body: {
          userId: mockUser.id,
          planId: 'plan-id',
        },
      };
      mockUserModel.findById.mockResolvedValueOnce(mockUser);
      mockSubscriptionModel.create.mockRejectedValueOnce(new Error('Plan not found'));

      await SubscriptionController.create(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(500);
      expect(jsonMock).toHaveBeenCalledWith({ error: 'Plan not found' });
    });
  });

  describe('getById', () => {
    it('should return subscription by id', async () => {
      const mockSubscription = createMockSubscription();
      mockRequest = { params: { id: mockSubscription.id } };
      mockSubscriptionModel.findById.mockResolvedValueOnce(mockSubscription);

      await SubscriptionController.getById(mockRequest as Request, mockResponse as Response);

      expect(jsonMock).toHaveBeenCalledWith(mockSubscription);
    });

    it('should return 404 if subscription not found', async () => {
      mockRequest = { params: { id: 'non-existent-id' } };
      mockSubscriptionModel.findById.mockResolvedValueOnce(undefined);

      await SubscriptionController.getById(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(404);
    });
  });

  describe('getByUserId', () => {
    it('should return all subscriptions for a user', async () => {
      const mockSubscriptions = [createMockSubscription(), createMockSubscription()];
      mockRequest = { params: { userId: 'user-id' } };
      mockSubscriptionModel.findByUserId.mockResolvedValueOnce(mockSubscriptions);

      await SubscriptionController.getByUserId(mockRequest as Request, mockResponse as Response);

      expect(jsonMock).toHaveBeenCalledWith(mockSubscriptions);
    });
  });

  describe('update', () => {
    it('should update subscription status', async () => {
      const mockSubscription = createMockSubscription();
      mockRequest = {
        params: { id: mockSubscription.id },
        body: { status: 'paused' },
      };
      mockSubscriptionModel.updateStatus.mockResolvedValueOnce({
        ...mockSubscription,
        status: 'paused',
      });

      await SubscriptionController.update(mockRequest as Request, mockResponse as Response);

      expect(mockSubscriptionModel.updateStatus).toHaveBeenCalledWith(
        mockSubscription.id,
        'paused',
        undefined
      );
    });

    it('should return 400 if no valid fields to update', async () => {
      mockRequest = {
        params: { id: 'subscription-id' },
        body: {},
      };

      await SubscriptionController.update(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(400);
    });

    it('should return 404 if subscription not found', async () => {
      mockRequest = {
        params: { id: 'non-existent-id' },
        body: { status: 'paused' },
      };
      mockSubscriptionModel.updateStatus.mockResolvedValueOnce(undefined);

      await SubscriptionController.update(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(404);
    });
  });

  describe('renew', () => {
    it('should renew subscription successfully', async () => {
      const mockSubscription = createMockSubscription();
      mockRequest = { params: { id: mockSubscription.id } };
      mockSubscriptionModel.renew.mockResolvedValueOnce(mockSubscription);

      await SubscriptionController.renew(mockRequest as Request, mockResponse as Response);

      expect(jsonMock).toHaveBeenCalledWith(mockSubscription);
    });

    it('should handle errors', async () => {
      mockRequest = { params: { id: 'non-existent-id' } };
      mockSubscriptionModel.renew.mockRejectedValueOnce(new Error('Subscription not found'));

      await SubscriptionController.renew(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(500);
      expect(jsonMock).toHaveBeenCalledWith({ error: 'Subscription not found' });
    });
  });
});
