import express from 'express';
import { SubscriptionPlanController } from '../controllers/SubscriptionPlanController.js';

const router = express.Router();

// Get all subscription plans
router.get('/', SubscriptionPlanController.getAll);

// Get plan by ID
router.get('/:id', SubscriptionPlanController.getById);

export default router;
