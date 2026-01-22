import { Request, Response, NextFunction } from 'express';

/**
 * Middleware to validate JSON request body
 * Ensures Content-Type is application/json and body is valid JSON
 */
export const jsonValidation = (req: Request, res: Response, next: NextFunction): void => {
  // Skip validation for GET, HEAD, DELETE, OPTIONS requests without body
  if (['GET', 'HEAD', 'DELETE', 'OPTIONS'].includes(req.method)) {
    return next();
  }

  // Check Content-Type header
  const contentType = req.get('Content-Type');
  if (!contentType || !contentType.includes('application/json')) {
    res.status(400).json({
      error: 'Content-Type must be application/json',
    });
    return;
  }

  // Check if body exists and is an object (Express.json() should have parsed it)
  if (req.body === undefined || req.body === null) {
    res.status(400).json({
      error: 'Request body is required',
    });
    return;
  }

  // Check if body is an object (not array, string, number, etc.)
  if (typeof req.body !== 'object' || Array.isArray(req.body)) {
    res.status(400).json({
      error: 'Request body must be a valid JSON object',
    });
    return;
  }

  next();
};
