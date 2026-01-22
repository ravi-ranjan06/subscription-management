import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { Request, Response, NextFunction } from 'express';
import { authorize, authorizeSelfOrAdmin } from '../../middleware/authorize.js';

describe('Authorization Middleware', () => {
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
    };
    mockNext = jest.fn();
    jest.clearAllMocks();
  });

  describe('authorize', () => {
    it('should reject request without authenticated user', () => {
      mockRequest = {
        user: undefined,
      };

      const middleware = authorize('user');
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(401);
      expect(jsonMock).toHaveBeenCalledWith({
        error: 'Authentication required',
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should allow access when no roles specified', () => {
      mockRequest = {
        user: {
          id: 'user-id',
          email: 'test@example.com',
          name: 'Test User',
        },
      };

      const middleware = authorize();
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalled();
      expect(statusMock).not.toHaveBeenCalled();
    });

    it('should allow access for user role', () => {
      mockRequest = {
        user: {
          id: 'user-id',
          email: 'test@example.com',
          name: 'Test User',
        },
      };
      (mockRequest.user as any).role = 'user';

      const middleware = authorize('user');
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalled();
      expect(statusMock).not.toHaveBeenCalled();
    });

    it('should allow access for admin role', () => {
      mockRequest = {
        user: {
          id: 'user-id',
          email: 'test@example.com',
          name: 'Test User',
        },
      };
      (mockRequest.user as any).role = 'admin';

      const middleware = authorize('admin');
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalled();
      expect(statusMock).not.toHaveBeenCalled();
    });

    it('should allow access when user has one of multiple allowed roles', () => {
      mockRequest = {
        user: {
          id: 'user-id',
          email: 'test@example.com',
          name: 'Test User',
        },
      };
      (mockRequest.user as any).role = 'user';

      const middleware = authorize('user', 'admin');
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalled();
      expect(statusMock).not.toHaveBeenCalled();
    });

    it('should reject access when user role is not in allowed roles', () => {
      mockRequest = {
        user: {
          id: 'user-id',
          email: 'test@example.com',
          name: 'Test User',
        },
      };
      (mockRequest.user as any).role = 'user';

      const middleware = authorize('admin');
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(403);
      expect(jsonMock).toHaveBeenCalledWith({
        error: 'Insufficient permissions',
        required: ['admin'],
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should default to user role when role is not specified', () => {
      mockRequest = {
        user: {
          id: 'user-id',
          email: 'test@example.com',
          name: 'Test User',
        },
      };

      const middleware = authorize('user');
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalled();
    });
  });

  describe('authorizeSelfOrAdmin', () => {
    it('should reject request without authenticated user', () => {
      mockRequest = {
        user: undefined,
        params: { id: 'user-id' },
      };

      const middleware = authorizeSelfOrAdmin();
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(401);
      expect(jsonMock).toHaveBeenCalledWith({
        error: 'Authentication required',
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should allow access when user accesses their own resource via params', () => {
      const userId = 'user-id';
      mockRequest = {
        user: {
          id: userId,
          email: 'test@example.com',
          name: 'Test User',
        },
        params: { id: userId },
      };

      const middleware = authorizeSelfOrAdmin();
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalled();
      expect(statusMock).not.toHaveBeenCalled();
    });

    it('should allow access when user accesses their own resource via body', () => {
      const userId = 'user-id';
      mockRequest = {
        user: {
          id: userId,
          email: 'test@example.com',
          name: 'Test User',
        },
        body: { userId },
      };

      const middleware = authorizeSelfOrAdmin();
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalled();
      expect(statusMock).not.toHaveBeenCalled();
    });

    it('should allow access when admin accesses any resource', () => {
      mockRequest = {
        user: {
          id: 'admin-id',
          email: 'admin@example.com',
          name: 'Admin User',
        },
        params: { id: 'other-user-id' },
      };
      (mockRequest.user as any).role = 'admin';

      const middleware = authorizeSelfOrAdmin();
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalled();
      expect(statusMock).not.toHaveBeenCalled();
    });

    it('should reject access when user tries to access another user resource', () => {
      mockRequest = {
        user: {
          id: 'user-id',
          email: 'test@example.com',
          name: 'Test User',
        },
        params: { id: 'other-user-id' },
      };
      (mockRequest.user as any).role = 'user';

      const middleware = authorizeSelfOrAdmin();
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(403);
      expect(jsonMock).toHaveBeenCalledWith({
        error: 'You can only access your own resources',
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should use custom userId parameter name', () => {
      const userId = 'user-id';
      mockRequest = {
        user: {
          id: userId,
          email: 'test@example.com',
          name: 'Test User',
        },
        params: { userId },
      };

      const middleware = authorizeSelfOrAdmin('userId');
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalled();
      expect(statusMock).not.toHaveBeenCalled();
    });
  });
});
