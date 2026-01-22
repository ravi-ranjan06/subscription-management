import { Request, Response } from 'express';
import { PaymentModel } from '../models/Payment.js';
import { SubscriptionModel } from '../models/Subscription.js';
import { CreatePaymentInput, UpdatePaymentInput } from '../types/index.js';

export class PaymentController {
  static async create(req: Request, res: Response): Promise<void> {
    try {
      const input: CreatePaymentInput = {
        subscriptionId: req.body.subscriptionId,
        amount: req.body.amount,
        currency: req.body.currency || 'USD',
        status: req.body.status || 'pending',
        paymentMethod: req.body.paymentMethod || null,
        stripePaymentIntentId: req.body.stripePaymentIntentId || null,
      };

      // Verify subscription exists
      const subscription = await SubscriptionModel.findById(input.subscriptionId);
      if (!subscription) {
        res.status(404).json({ error: 'Subscription not found' });
        return;
      }

      const payment = await PaymentModel.create(input);
      res.status(201).json(payment);
    } catch (error) {
      console.error('Error creating payment:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async getById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const payment = await PaymentModel.findById(id);
      
      if (!payment) {
        res.status(404).json({ error: 'Payment not found' });
        return;
      }
      
      res.json(payment);
    } catch (error) {
      console.error('Error fetching payment:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async getBySubscriptionId(req: Request, res: Response): Promise<void> {
    try {
      const { subscriptionId } = req.params;
      const payments = await PaymentModel.findBySubscriptionId(subscriptionId);
      res.json(payments);
    } catch (error) {
      console.error('Error fetching payments:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async update(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const input: UpdatePaymentInput = req.body;

      const payment = await PaymentModel.updateStatus(id, input.status, input.failureReason);
      if (!payment) {
        res.status(404).json({ error: 'Payment not found' });
        return;
      }

      res.json(payment);
    } catch (error) {
      console.error('Error updating payment:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}
