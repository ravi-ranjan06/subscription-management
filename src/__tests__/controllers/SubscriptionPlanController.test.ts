import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { Request, Response } from 'express';
import { SubscriptionPlanController } from '../../controllers/SubscriptionPlanController.js';
import { SubscriptionPlanModel } from '../../models/SubscriptionPlan.js';
import { createMockPlan } from '../helpers/testData.js';

jest.mock('../../models/SubscriptionPlan.js');

const mockPlanModel = SubscriptionPlanModel as jest.Mocked<typeof SubscriptionPlanModel>;

describe('SubscriptionPlanController', () => {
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

  describe('getAll', () => {
    it('should return all active plans by default', async () => {
      const mockPlans = [createMockPlan(), createMockPlan()];
      mockRequest = { query: {} };
      mockPlanModel.findAll.mockResolvedValueOnce(mockPlans);

      await SubscriptionPlanController.getAll(mockRequest as Request, mockResponse as Response);

      expect(mockPlanModel.findAll).toHaveBeenCalledWith(true);
      expect(jsonMock).toHaveBeenCalledWith(mockPlans);
    });

    it('should return all plans when active is false', async () => {
      const mockPlans = [createMockPlan(), createMockPlan({ is_active: false })];
      mockRequest = { query: { active: 'false' } };
      mockPlanModel.findAll.mockResolvedValueOnce(mockPlans);

      await SubscriptionPlanController.getAll(mockRequest as Request, mockResponse as Response);

      expect(mockPlanModel.findAll).toHaveBeenCalledWith(false);
      expect(jsonMock).toHaveBeenCalledWith(mockPlans);
    });
  });

  describe('getById', () => {
    it('should return plan by id', async () => {
      const mockPlan = createMockPlan();
      mockRequest = { params: { id: mockPlan.id } };
      mockPlanModel.findById.mockResolvedValueOnce(mockPlan);

      await SubscriptionPlanController.getById(mockRequest as Request, mockResponse as Response);

      expect(jsonMock).toHaveBeenCalledWith(mockPlan);
    });

    it('should return 404 if plan not found', async () => {
      mockRequest = { params: { id: 'non-existent-id' } };
      mockPlanModel.findById.mockResolvedValueOnce(undefined);

      await SubscriptionPlanController.getById(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(404);
    });
  });
});
