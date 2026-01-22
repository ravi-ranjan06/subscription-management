import express from 'express';
import { WebhookController } from '../controllers/WebhookController.js';

const router = express.Router();

// Stripe webhook handler
router.post('/stripe', express.raw({ type: 'application/json' }), WebhookController.handleStripe);

export default router;
