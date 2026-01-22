import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { Request, Response, NextFunction } from 'express';
import { jsonValidation } from '../../middleware/jsonValidation.js';

describe('jsonValidation Middleware', () => {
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
      get: jest.fn(),
    };
    mockNext = jest.fn();
    jest.clearAllMocks();
  });

  describe('GET requests', () => {
    it('should skip validation for GET requests', () => {
      mockRequest = {
        method: 'GET',
        body: undefined,
        get: jest.fn(),
      };

      jsonValidation(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalled();
      expect(statusMock).not.toHaveBeenCalled();
    });
  });

  describe('HEAD requests', () => {
    it('should skip validation for HEAD requests', () => {
      mockRequest = {
        method: 'HEAD',
        body: undefined,
        get: jest.fn(),
      };

      jsonValidation(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalled();
      expect(statusMock).not.toHaveBeenCalled();
    });
  });

  describe('DELETE requests', () => {
    it('should skip validation for DELETE requests', () => {
      mockRequest = {
        method: 'DELETE',
        body: undefined,
        get: jest.fn(),
      };

      jsonValidation(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalled();
      expect(statusMock).not.toHaveBeenCalled();
    });
  });

  describe('POST requests', () => {
    it('should reject request without Content-Type header', () => {
      mockRequest = {
        method: 'POST',
        body: { test: 'data' },
        get: jest.fn().mockReturnValue(undefined),
      };

      jsonValidation(mockRequest as Request, mockResponse as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith({
        error: 'Content-Type must be application/json',
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should reject request with wrong Content-Type', () => {
      mockRequest = {
        method: 'POST',
        body: { test: 'data' },
        get: jest.fn().mockReturnValue('text/plain'),
      };

      jsonValidation(mockRequest as Request, mockResponse as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith({
        error: 'Content-Type must be application/json',
      });
    });

    it('should accept request with application/json Content-Type', () => {
      mockRequest = {
        method: 'POST',
        body: { test: 'data' },
        get: jest.fn().mockReturnValue('application/json'),
      };

      jsonValidation(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalled();
      expect(statusMock).not.toHaveBeenCalled();
    });

    it('should accept request with application/json; charset=utf-8', () => {
      mockRequest = {
        method: 'POST',
        body: { test: 'data' },
        get: jest.fn().mockReturnValue('application/json; charset=utf-8'),
      };

      jsonValidation(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalled();
    });

    it('should reject request with null body', () => {
      mockRequest = {
        method: 'POST',
        body: null,
        get: jest.fn().mockReturnValue('application/json'),
      };

      jsonValidation(mockRequest as Request, mockResponse as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith({
        error: 'Request body is required',
      });
    });

    it('should reject request with undefined body', () => {
      mockRequest = {
        method: 'POST',
        body: undefined,
        get: jest.fn().mockReturnValue('application/json'),
      };

      jsonValidation(mockRequest as Request, mockResponse as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith({
        error: 'Request body is required',
      });
    });

    it('should reject request with array body', () => {
      mockRequest = {
        method: 'POST',
        body: [{ test: 'data' }],
        get: jest.fn().mockReturnValue('application/json'),
      };

      jsonValidation(mockRequest as Request, mockResponse as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith({
        error: 'Request body must be a valid JSON object',
      });
    });

    it('should reject request with string body', () => {
      mockRequest = {
        method: 'POST',
        body: 'string body' as any,
        get: jest.fn().mockReturnValue('application/json'),
      };

      jsonValidation(mockRequest as Request, mockResponse as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith({
        error: 'Request body must be a valid JSON object',
      });
    });

    it('should reject request with number body', () => {
      mockRequest = {
        method: 'POST',
        body: 123 as any,
        get: jest.fn().mockReturnValue('application/json'),
      };

      jsonValidation(mockRequest as Request, mockResponse as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith({
        error: 'Request body must be a valid JSON object',
      });
    });

    it('should accept valid JSON object', () => {
      mockRequest = {
        method: 'POST',
        body: { email: 'test@example.com', name: 'Test User' },
        get: jest.fn().mockReturnValue('application/json'),
      };

      jsonValidation(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalled();
      expect(statusMock).not.toHaveBeenCalled();
    });
  });

  describe('PATCH requests', () => {
    it('should validate PATCH requests', () => {
      mockRequest = {
        method: 'PATCH',
        body: { name: 'Updated Name' },
        get: jest.fn().mockReturnValue('application/json'),
      };

      jsonValidation(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalled();
    });
  });

  describe('PUT requests', () => {
    it('should validate PUT requests', () => {
      mockRequest = {
        method: 'PUT',
        body: { email: 'new@example.com' },
        get: jest.fn().mockReturnValue('application/json'),
      };

      jsonValidation(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalled();
    });
  });
});
