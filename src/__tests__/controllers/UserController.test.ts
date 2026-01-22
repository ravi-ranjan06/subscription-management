import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { Request, Response } from 'express';
import { UserController } from '../../controllers/UserController.js';
import { UserModel } from '../../models/User.js';
import { createMockUser } from '../helpers/testData.js';

jest.mock('../../models/User.js');

const mockUserModel = UserModel as jest.Mocked<typeof UserModel>;

describe('UserController', () => {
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
    it('should create a new user successfully', async () => {
      const mockUser = createMockUser();
      mockRequest = {
        body: { email: mockUser.email, name: mockUser.name },
      };
      mockUserModel.findByEmail.mockResolvedValueOnce(undefined);
      mockUserModel.create.mockResolvedValueOnce(mockUser);

      await UserController.create(mockRequest as Request, mockResponse as Response);

      expect(mockUserModel.findByEmail).toHaveBeenCalledWith(mockUser.email);
      expect(mockUserModel.create).toHaveBeenCalledWith({
        email: mockUser.email,
        name: mockUser.name,
      });
      expect(statusMock).toHaveBeenCalledWith(201);
      expect(jsonMock).toHaveBeenCalledWith(mockUser);
    });

    it('should return 409 if user already exists', async () => {
      const mockUser = createMockUser();
      mockRequest = {
        body: { email: mockUser.email, name: mockUser.name },
      };
      mockUserModel.findByEmail.mockResolvedValueOnce(mockUser);

      await UserController.create(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(409);
      expect(jsonMock).toHaveBeenCalledWith({ error: 'User with this email already exists' });
    });

    it('should handle errors', async () => {
      mockRequest = {
        body: { email: 'test@example.com', name: 'Test User' },
      };
      mockUserModel.findByEmail.mockRejectedValueOnce(new Error('Database error'));

      await UserController.create(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(500);
      expect(jsonMock).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });

  describe('getById', () => {
    it('should return user by id', async () => {
      const mockUser = createMockUser();
      mockRequest = { params: { id: mockUser.id } };
      mockUserModel.findById.mockResolvedValueOnce(mockUser);

      await UserController.getById(mockRequest as Request, mockResponse as Response);

      expect(mockUserModel.findById).toHaveBeenCalledWith(mockUser.id);
      expect(jsonMock).toHaveBeenCalledWith(mockUser);
    });

    it('should return 404 if user not found', async () => {
      mockRequest = { params: { id: 'non-existent-id' } };
      mockUserModel.findById.mockResolvedValueOnce(undefined);

      await UserController.getById(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(404);
      expect(jsonMock).toHaveBeenCalledWith({ error: 'User not found' });
    });

    it('should handle errors', async () => {
      mockRequest = { params: { id: 'some-id' } };
      mockUserModel.findById.mockRejectedValueOnce(new Error('Database error'));

      await UserController.getById(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(500);
    });
  });

  describe('update', () => {
    it('should update user successfully', async () => {
      const mockUser = createMockUser();
      const updatedUser = { ...mockUser, name: 'Updated Name' };
      mockRequest = {
        params: { id: mockUser.id },
        body: { name: 'Updated Name' },
      };
      mockUserModel.update.mockResolvedValueOnce(updatedUser);

      await UserController.update(mockRequest as Request, mockResponse as Response);

      expect(mockUserModel.update).toHaveBeenCalledWith(mockUser.id, { name: 'Updated Name' });
      expect(jsonMock).toHaveBeenCalledWith(updatedUser);
    });

    it('should return 404 if user not found', async () => {
      mockRequest = {
        params: { id: 'non-existent-id' },
        body: { name: 'Updated Name' },
      };
      mockUserModel.update.mockResolvedValueOnce(undefined);

      await UserController.update(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(404);
    });

    it('should handle errors', async () => {
      mockRequest = {
        params: { id: 'some-id' },
        body: { name: 'Updated Name' },
      };
      mockUserModel.update.mockRejectedValueOnce(new Error('Database error'));

      await UserController.update(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(500);
    });
  });

  describe('delete', () => {
    it('should delete user successfully', async () => {
      const mockUser = createMockUser();
      mockRequest = { params: { id: mockUser.id } };
      mockUserModel.delete.mockResolvedValueOnce(mockUser);

      await UserController.delete(mockRequest as Request, mockResponse as Response);

      expect(mockUserModel.delete).toHaveBeenCalledWith(mockUser.id);
      expect(jsonMock).toHaveBeenCalledWith({ message: 'User deleted successfully' });
    });

    it('should return 404 if user not found', async () => {
      mockRequest = { params: { id: 'non-existent-id' } };
      mockUserModel.delete.mockResolvedValueOnce(undefined);

      await UserController.delete(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(404);
    });

    it('should handle errors', async () => {
      mockRequest = { params: { id: 'some-id' } };
      mockUserModel.delete.mockRejectedValueOnce(new Error('Database error'));

      await UserController.delete(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(500);
    });
  });
});
