import { Request, Response, NextFunction } from 'express';
import { UserRole } from '../types/index.js';

/**
 * Authorization Middleware
 * Checks if authenticated user has required role(s)
 * Must be used after authenticate middleware
 */
export const authorize = (...allowedRoles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    // Check if user is authenticated (should be set by authenticate middleware)
    if (!req.user) {
      res.status(401).json({
        error: 'Authentication required',
      });
      return;
    }

    // For now, we'll check if user exists and allow access
    // In a full implementation, we'd check user.role from database
    // Since we don't have role in the current User model, we'll allow all authenticated users
    // This can be enhanced when role field is added to the database
    
    // If roles are specified, check them
    if (allowedRoles.length > 0) {
      // For now, default to 'user' role if not specified
      // In production, fetch user role from database
      const userRole: UserRole = (req.user as any).role || 'user';
      
      if (!allowedRoles.includes(userRole)) {
        res.status(403).json({
          error: 'Insufficient permissions',
          required: allowedRoles,
        });
        return;
      }
    }

    next();
  };
};

/**
 * Self or Admin Authorization
 * Allows access if user is accessing their own resource or is an admin
 */
export const authorizeSelfOrAdmin = (userIdParam: string = 'id') => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        error: 'Authentication required',
      });
      return;
    }

    const requestedUserId = req.params[userIdParam] || req.body.userId;
    const userRole: UserRole = (req.user as any).role || 'user';

    // Allow if user is accessing their own resource or is admin
    if (req.user.id === requestedUserId || userRole === 'admin') {
      return next();
    }

    res.status(403).json({
      error: 'You can only access your own resources',
    });
  };
};
