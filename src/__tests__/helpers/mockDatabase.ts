// Mock database pool for testing
export const mockPool = {
  query: jest.fn(),
  connect: jest.fn(),
  end: jest.fn(),
  on: jest.fn(),
};

export const mockQueryResult = <T>(rows: T[] = []) => ({
  rows,
  rowCount: rows.length,
});

export const resetMocks = () => {
  mockPool.query.mockReset();
  mockPool.connect.mockReset();
  mockPool.end.mockReset();
  mockPool.on.mockReset();
};
