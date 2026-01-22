import express from 'express';
import { body } from 'express-validator';
import { PaymentController } from '../controllers/PaymentController.js';
import { validateRequest } from '../middleware/validation.js';
import { jsonValidation } from '../middleware/jsonValidation.js';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/authorize.js';

const router = express.Router();

// Create payment (authenticated users only)
router.post(
  '/',
  jsonValidation,
  authenticate,
  [
    body('subscriptionId').isUUID(),
    body('amount').isFloat({ min: 0 }),
    body('currency').optional().isLength({ min: 3, max: 3 }),
    body('status').optional().isIn(['pending', 'succeeded', 'failed', 'refunded']),
    body('paymentMethod').optional().isString(),
    body('stripePaymentIntentId').optional().isString(),
  ],
  validateRequest,
  PaymentController.create
);

// Get payment by ID (authenticated users only)
router.get('/:id', authenticate, PaymentController.getById);

// Get payments by subscription ID (authenticated users only)
router.get('/subscription/:subscriptionId', authenticate, PaymentController.getBySubscriptionId);

// Update payment status (admin only - sensitive operation)
router.patch(
  '/:id',
  jsonValidation,
  authenticate,
  authorize('admin'),
  [
    body('status').isIn(['pending', 'succeeded', 'failed', 'refunded']),
    body('failureReason').optional().isString(),
  ],
  validateRequest,
  PaymentController.update
);

export default router;
