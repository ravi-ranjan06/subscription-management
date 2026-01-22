import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { UserModel } from '../../models/User.js';
import pool from '../../config/database.js';
import { createMockUser } from '../helpers/testData.js';
import { mockQueryResult } from '../helpers/mockDatabase.js';

jest.mock('../../config/database.js', () => ({
  __esModule: true,
  default: {
    query: jest.fn(),
  },
}));

const mockPool = pool as jest.Mocked<typeof pool>;

describe('UserModel', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new user', async () => {
      const mockUser = createMockUser();
      mockPool.query.mockResolvedValueOnce(mockQueryResult([mockUser]));

      const result = await UserModel.create({
        email: mockUser.email,
        name: mockUser.name,
      });

      expect(result).toEqual(mockUser);
      expect(mockPool.query).toHaveBeenCalledWith(
        'INSERT INTO users (email, name) VALUES ($1, $2) RETURNING *',
        [mockUser.email, mockUser.name]
      );
    });
  });

  describe('findById', () => {
    it('should find user by id', async () => {
      const mockUser = createMockUser();
      mockPool.query.mockResolvedValueOnce(mockQueryResult([mockUser]));

      const result = await UserModel.findById(mockUser.id);

      expect(result).toEqual(mockUser);
      expect(mockPool.query).toHaveBeenCalledWith(
        'SELECT * FROM users WHERE id = $1 AND deleted_at IS NULL',
        [mockUser.id]
      );
    });

    it('should return undefined if user not found', async () => {
      mockPool.query.mockResolvedValueOnce(mockQueryResult([]));

      const result = await UserModel.findById('non-existent-id');

      expect(result).toBeUndefined();
    });
  });

  describe('findByEmail', () => {
    it('should find user by email', async () => {
      const mockUser = createMockUser();
      mockPool.query.mockResolvedValueOnce(mockQueryResult([mockUser]));

      const result = await UserModel.findByEmail(mockUser.email);

      expect(result).toEqual(mockUser);
      expect(mockPool.query).toHaveBeenCalledWith(
        'SELECT * FROM users WHERE email = $1 AND deleted_at IS NULL',
        [mockUser.email]
      );
    });

    it('should return undefined if user not found', async () => {
      mockPool.query.mockResolvedValueOnce(mockQueryResult([]));

      const result = await UserModel.findByEmail('non-existent@email.com');

      expect(result).toBeUndefined();
    });
  });

  describe('update', () => {
    it('should update user with email only', async () => {
      const mockUser = createMockUser();
      const newEmail = 'newemail@example.com';
      mockPool.query.mockResolvedValueOnce(mockQueryResult([{ ...mockUser, email: newEmail }]));

      const result = await UserModel.update(mockUser.id, { email: newEmail });

      expect(result?.email).toBe(newEmail);
      expect(mockPool.query).toHaveBeenCalledWith(
        'UPDATE users SET email = $1 WHERE id = $2 RETURNING *',
        [newEmail, mockUser.id]
      );
    });

    it('should update user with name only', async () => {
      const mockUser = createMockUser();
      const newName = 'New Name';
      mockPool.query.mockResolvedValueOnce(mockQueryResult([{ ...mockUser, name: newName }]));

      const result = await UserModel.update(mockUser.id, { name: newName });

      expect(result?.name).toBe(newName);
      expect(mockPool.query).toHaveBeenCalledWith(
        'UPDATE users SET name = $1 WHERE id = $2 RETURNING *',
        [newName, mockUser.id]
      );
    });

    it('should update user with both email and name', async () => {
      const mockUser = createMockUser();
      const newEmail = 'newemail@example.com';
      const newName = 'New Name';
      mockPool.query.mockResolvedValueOnce(
        mockQueryResult([{ ...mockUser, email: newEmail, name: newName }])
      );

      const result = await UserModel.update(mockUser.id, { email: newEmail, name: newName });

      expect(result?.email).toBe(newEmail);
      expect(result?.name).toBe(newName);
      expect(mockPool.query).toHaveBeenCalledWith(
        'UPDATE users SET email = $1, name = $2 WHERE id = $3 RETURNING *',
        [newEmail, newName, mockUser.id]
      );
    });

    it('should return user if no updates provided', async () => {
      const mockUser = createMockUser();
      mockPool.query.mockResolvedValueOnce(mockQueryResult([mockUser]));

      const result = await UserModel.update(mockUser.id, {});

      expect(result).toEqual(mockUser);
      expect(mockPool.query).toHaveBeenCalledWith(
        'SELECT * FROM users WHERE id = $1 AND deleted_at IS NULL',
        [mockUser.id]
      );
    });
  });

  describe('delete', () => {
    it('should soft delete user', async () => {
      const mockUser = createMockUser();
      const deletedUser = { ...mockUser, deleted_at: new Date() };
      mockPool.query.mockResolvedValueOnce(mockQueryResult([deletedUser]));

      const result = await UserModel.delete(mockUser.id);

      expect(result).toEqual(deletedUser);
      expect(mockPool.query).toHaveBeenCalledWith(
        'UPDATE users SET deleted_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING *',
        [mockUser.id]
      );
    });
  });
});
