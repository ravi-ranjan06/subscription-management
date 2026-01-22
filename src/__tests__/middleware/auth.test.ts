import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { authenticate, optionalAuthenticate } from '../../middleware/auth.js';
import { UserModel } from '../../models/User.js';
import { createMockUser } from '../helpers/testData.js';

jest.mock('../../models/User.js');
jest.mock('jsonwebtoken');

const mockUserModel = UserModel as jest.Mocked<typeof UserModel>;
const mockJwt = jwt as jest.Mocked<typeof jwt>;

describe('Authentication Middleware', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;
  let jsonMock: jest.Mock;
  let statusMock: jest.Mock;

  beforeEach(() => {
    jsonMock = jest.fn();
    statusMock = jest.fn().mockReturnValue({ json: jsonMock });
    mockResponse = {
      status: statusMock,
      json: jsonMock,
      headers: {},
    };
    mockRequest = {
      headers: {},
    };
    mockNext = jest.fn();
    process.env.JWT_SECRET = 'test-secret-key';
    jest.clearAllMocks();
  });

  describe('authenticate', () => {
    it('should reject request without Authorization header', async () => {
      mockRequest.headers = {};

      await authenticate(mockRequest as Request, mockResponse as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(401);
      expect(jsonMock).toHaveBeenCalledWith({
        error: 'Authorization header is required',
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should reject request without Bearer prefix', async () => {
      mockRequest.headers = {
        authorization: 'InvalidToken',
      };

      await authenticate(mockRequest as Request, mockResponse as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(401);
      expect(jsonMock).toHaveBeenCalledWith({
        error: 'Authorization header must start with "Bearer "',
      });
    });

    it('should reject request with empty token', async () => {
      mockRequest.headers = {
        authorization: 'Bearer ',
      };

      await authenticate(mockRequest as Request, mockResponse as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(401);
      expect(jsonMock).toHaveBeenCalledWith({
        error: 'Token is required',
      });
    });

    it('should reject request when JWT_SECRET is not configured', async () => {
      delete process.env.JWT_SECRET;
      mockRequest.headers = {
        authorization: 'Bearer valid-token',
      };

      await authenticate(mockRequest as Request, mockResponse as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(500);
      expect(jsonMock).toHaveBeenCalledWith({
        error: 'Server configuration error',
      });
      process.env.JWT_SECRET = 'test-secret-key';
    });

    it('should reject request with expired token', async () => {
      const mockUser = createMockUser();
      mockRequest.headers = {
        authorization: 'Bearer expired-token',
      };

      const expiredError = new jwt.TokenExpiredError('Token expired', new Date());
      mockJwt.verify.mockImplementation(() => {
        throw expiredError;
      });

      await authenticate(mockRequest as Request, mockResponse as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(401);
      expect(jsonMock).toHaveBeenCalledWith({
        error: 'Token has expired',
      });
    });

    it('should reject request with invalid token', async () => {
      mockRequest.headers = {
        authorization: 'Bearer invalid-token',
      };

      const invalidError = new jwt.JsonWebTokenError('Invalid token');
      mockJwt.verify.mockImplementation(() => {
        throw invalidError;
      });

      await authenticate(mockRequest as Request, mockResponse as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(401);
      expect(jsonMock).toHaveBeenCalledWith({
        error: 'Invalid token',
      });
    });

    it('should reject request with token missing userId', async () => {
      mockRequest.headers = {
        authorization: 'Bearer valid-token',
      };

      mockJwt.verify.mockReturnValue({
        email: 'test@example.com',
      } as any);

      await authenticate(mockRequest as Request, mockResponse as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(401);
      expect(jsonMock).toHaveBeenCalledWith({
        error: 'Invalid token payload',
      });
    });

    it('should reject request when user not found', async () => {
      const mockUser = createMockUser();
      mockRequest.headers = {
        authorization: 'Bearer valid-token',
      };

      mockJwt.verify.mockReturnValue({
        userId: mockUser.id,
        email: mockUser.email,
      } as any);

      mockUserModel.findById.mockResolvedValueOnce(undefined);

      await authenticate(mockRequest as Request, mockResponse as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(401);
      expect(jsonMock).toHaveBeenCalledWith({
        error: 'User not found',
      });
    });

    it('should reject request when user is deleted', async () => {
      const mockUser = createMockUser({ deleted_at: new Date() });
      mockRequest.headers = {
        authorization: 'Bearer valid-token',
      };

      mockJwt.verify.mockReturnValue({
        userId: mockUser.id,
        email: mockUser.email,
      } as any);

      mockUserModel.findById.mockResolvedValueOnce(mockUser);

      await authenticate(mockRequest as Request, mockResponse as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(401);
      expect(jsonMock).toHaveBeenCalledWith({
        error: 'User account is deleted',
      });
    });

    it('should authenticate valid token and attach user to request', async () => {
      const mockUser = createMockUser();
      mockRequest.headers = {
        authorization: 'Bearer valid-token',
      };

      mockJwt.verify.mockReturnValue({
        userId: mockUser.id,
        email: mockUser.email,
      } as any);

      mockUserModel.findById.mockResolvedValueOnce(mockUser);

      await authenticate(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockUserModel.findById).toHaveBeenCalledWith(mockUser.id);
      expect(mockRequest.user).toEqual({
        id: mockUser.id,
        email: mockUser.email,
        name: mockUser.name,
      });
      expect(mockNext).toHaveBeenCalled();
      expect(statusMock).not.toHaveBeenCalled();
    });

    it('should handle errors during authentication', async () => {
      mockRequest.headers = {
        authorization: 'Bearer valid-token',
      };

      mockJwt.verify.mockImplementation(() => {
        throw new Error('Unexpected error');
      });

      await authenticate(mockRequest as Request, mockResponse as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(500);
      expect(jsonMock).toHaveBeenCalledWith({
        error: 'Internal server error during authentication',
      });
    });
  });

  describe('optionalAuthenticate', () => {
    it('should proceed without token', async () => {
      mockRequest.headers = {};

      await optionalAuthenticate(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalled();
      expect(statusMock).not.toHaveBeenCalled();
      expect(mockRequest.user).toBeUndefined();
    });

    it('should proceed with invalid token format', async () => {
      mockRequest.headers = {
        authorization: 'InvalidFormat',
      };

      await optionalAuthenticate(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalled();
      expect(statusMock).not.toHaveBeenCalled();
    });

    it('should proceed with empty token', async () => {
      mockRequest.headers = {
        authorization: 'Bearer ',
      };

      await optionalAuthenticate(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalled();
      expect(statusMock).not.toHaveBeenCalled();
    });

    it('should authenticate valid token', async () => {
      const mockUser = createMockUser();
      mockRequest.headers = {
        authorization: 'Bearer valid-token',
      };

      mockJwt.verify.mockReturnValue({
        userId: mockUser.id,
        email: mockUser.email,
      } as any);

      mockUserModel.findById.mockResolvedValueOnce(mockUser);

      await optionalAuthenticate(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockRequest.user).toEqual({
        id: mockUser.id,
        email: mockUser.email,
        name: mockUser.name,
      });
      expect(mockNext).toHaveBeenCalled();
    });

    it('should silently fail on invalid token', async () => {
      mockRequest.headers = {
        authorization: 'Bearer invalid-token',
      };

      mockJwt.verify.mockImplementation(() => {
        throw new jwt.JsonWebTokenError('Invalid token');
      });

      await optionalAuthenticate(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalled();
      expect(statusMock).not.toHaveBeenCalled();
    });

    it('should silently fail when user not found', async () => {
      const mockUser = createMockUser();
      mockRequest.headers = {
        authorization: 'Bearer valid-token',
      };

      mockJwt.verify.mockReturnValue({
        userId: mockUser.id,
        email: mockUser.email,
      } as any);

      mockUserModel.findById.mockResolvedValueOnce(undefined);

      await optionalAuthenticate(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalled();
      expect(statusMock).not.toHaveBeenCalled();
      expect(mockRequest.user).toBeUndefined();
    });
  });
});
