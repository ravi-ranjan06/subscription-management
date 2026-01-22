import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import { validateRequest } from '../../middleware/validation.js';

jest.mock('express-validator', () => ({
  validationResult: jest.fn(),
}));

describe('validateRequest', () => {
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
    mockRequest = {};
    jest.clearAllMocks();
  });

  it('should call next if validation passes', () => {
    (validationResult as jest.Mock).mockReturnValueOnce({ isEmpty: () => true });

    validateRequest(mockRequest as Request, mockResponse as Response, mockNext);

    expect(mockNext).toHaveBeenCalled();
    expect(statusMock).not.toHaveBeenCalled();
  });

  it('should return 400 if validation fails', () => {
    const errors = [{ msg: 'Invalid email', param: 'email' }];
    (validationResult as jest.Mock).mockReturnValueOnce({
      isEmpty: () => false,
      array: () => errors,
    });

    validateRequest(mockRequest as Request, mockResponse as Response, mockNext);

    expect(statusMock).toHaveBeenCalledWith(400);
    expect(jsonMock).toHaveBeenCalledWith({ errors });
    expect(mockNext).not.toHaveBeenCalled();
  });
});
