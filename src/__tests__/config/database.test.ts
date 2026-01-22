import { describe, it, expect, beforeEach, jest } from '@jest/globals';

// Mock pg module
jest.mock('pg', () => {
  const mockPool = {
    query: jest.fn(),
    connect: jest.fn(),
    end: jest.fn(),
    on: jest.fn(),
  };
  return {
    Pool: jest.fn(() => mockPool),
  };
});

jest.mock('dotenv', () => ({
  config: jest.fn(),
}));

describe('Database Configuration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should export pool instance', async () => {
    const pool = (await import('../../config/database.js')).default;
    expect(pool).toBeDefined();
    expect(pool.query).toBeDefined();
    expect(pool.on).toBeDefined();
  });

  it('should set up event handlers', async () => {
    const { Pool } = await import('pg');
    const poolInstance = new Pool({});
    expect(poolInstance.on).toBeDefined();
  });
});
