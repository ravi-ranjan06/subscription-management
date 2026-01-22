import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import jwt from 'jsonwebtoken';
import { generateToken, verifyToken } from '../../utils/jwt.js';
import { createMockUser } from '../helpers/testData.js';

jest.mock('jsonwebtoken');

const mockJwt = jwt as jest.Mocked<typeof jwt>;

describe('JWT Utils', () => {
  beforeEach(() => {
    process.env.JWT_SECRET = 'test-secret-key';
    process.env.JWT_EXPIRES_IN = '7d';
    jest.clearAllMocks();
  });

  describe('generateToken', () => {
    it('should generate token for user', () => {
      const mockUser = createMockUser();
      const expectedToken = 'generated-token';

      mockJwt.sign.mockReturnValue(expectedToken as any);

      const token = generateToken(mockUser);

      expect(token).toBe(expectedToken);
      expect(mockJwt.sign).toHaveBeenCalledWith(
        {
          userId: mockUser.id,
          email: mockUser.email,
          role: mockUser.role,
        },
        'test-secret-key',
        {
          expiresIn: '7d',
        }
      );
    });

    it('should use default expiresIn when not configured', () => {
      delete process.env.JWT_EXPIRES_IN;
      const mockUser = createMockUser();
      const expectedToken = 'generated-token';

      mockJwt.sign.mockReturnValue(expectedToken as any);

      generateToken(mockUser);

      expect(mockJwt.sign).toHaveBeenCalledWith(
        expect.any(Object),
        'test-secret-key',
        {
          expiresIn: '7d',
        }
      );
      process.env.JWT_EXPIRES_IN = '7d';
    });

    it('should throw error when JWT_SECRET is not configured', () => {
      delete process.env.JWT_SECRET;
      const mockUser = createMockUser();

      expect(() => generateToken(mockUser)).toThrow('JWT_SECRET is not configured');
      process.env.JWT_SECRET = 'test-secret-key';
    });

    it('should include user role in token payload', () => {
      const mockUser = createMockUser();
      mockUser.role = 'admin';

      mockJwt.sign.mockReturnValue('token' as any);

      generateToken(mockUser);

      expect(mockJwt.sign).toHaveBeenCalledWith(
        expect.objectContaining({
          role: 'admin',
        }),
        expect.any(String),
        expect.any(Object)
      );
    });
  });

  describe('verifyToken', () => {
    it('should verify valid token', () => {
      const token = 'valid-token';
      const decoded = {
        userId: 'user-id',
        email: 'test@example.com',
        role: 'user',
      };

      mockJwt.verify.mockReturnValue(decoded as any);

      const result = verifyToken(token);

      expect(result).toEqual(decoded);
      expect(mockJwt.verify).toHaveBeenCalledWith(token, 'test-secret-key');
    });

    it('should throw error when JWT_SECRET is not configured', () => {
      delete process.env.JWT_SECRET;
      const token = 'valid-token';

      expect(() => verifyToken(token)).toThrow('JWT_SECRET is not configured');
      process.env.JWT_SECRET = 'test-secret-key';
    });

    it('should throw error for invalid token', () => {
      const token = 'invalid-token';

      mockJwt.verify.mockImplementation(() => {
        throw new jwt.JsonWebTokenError('Invalid token');
      });

      expect(() => verifyToken(token)).toThrow();
    });
  });
});
