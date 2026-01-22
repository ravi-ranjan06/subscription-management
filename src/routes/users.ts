import express from 'express';
import { body } from 'express-validator';
import { UserController } from '../controllers/UserController.js';
import { validateRequest } from '../middleware/validation.js';
import { jsonValidation } from '../middleware/jsonValidation.js';
import { authenticate } from '../middleware/auth.js';
import { authorizeSelfOrAdmin } from '../middleware/authorize.js';

const router = express.Router();

// Create user (public - no auth required)
router.post(
  '/',
  jsonValidation,
  [
    body('email').isEmail().normalizeEmail(),
    body('name').trim().isLength({ min: 1, max: 255 }),
  ],
  validateRequest,
  UserController.create
);

// Get user by ID (authenticated users only)
router.get('/:id', authenticate, UserController.getById);

// Update user (must be self or admin)
router.patch(
  '/:id',
  jsonValidation,
  authenticate,
  authorizeSelfOrAdmin('id'),
  [
    body('email').optional().isEmail().normalizeEmail(),
    body('name').optional().trim().isLength({ min: 1, max: 255 }),
  ],
  validateRequest,
  UserController.update
);

// Delete user (must be self or admin)
router.delete('/:id', authenticate, authorizeSelfOrAdmin('id'), UserController.delete);

export default router;
