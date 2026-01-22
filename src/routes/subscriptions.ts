import express from 'express';
import { body } from 'express-validator';
import { SubscriptionController } from '../controllers/SubscriptionController.js';
import { validateRequest } from '../middleware/validation.js';
import { jsonValidation } from '../middleware/jsonValidation.js';
import { authenticate } from '../middleware/auth.js';
import { authorizeSelfOrAdmin } from '../middleware/authorize.js';

const router = express.Router();

// Create subscription (authenticated users only)
router.post(
  '/',
  jsonValidation,
  authenticate,
  [
    body('userId').isUUID(),
    body('planId').isUUID(),
    body('stripeSubscriptionId').optional().isString(),
  ],
  validateRequest,
  SubscriptionController.create
);

// Get subscription by ID (authenticated users only)
router.get('/:id', authenticate, SubscriptionController.getById);

// Get subscriptions by user ID (must be self or admin)
router.get('/user/:userId', authenticate, authorizeSelfOrAdmin('userId'), SubscriptionController.getByUserId);

// Update subscription status (authenticated users only)
router.patch(
  '/:id',
  jsonValidation,
  authenticate,
  [
    body('status').optional().isIn(['active', 'paused', 'cancelled', 'expired']),
    body('cancelAtPeriodEnd').optional().isBoolean(),
  ],
  validateRequest,
  SubscriptionController.update
);

// Renew subscription (extend period) - authenticated users only
router.post('/:id/renew', authenticate, SubscriptionController.renew);

export default router;
