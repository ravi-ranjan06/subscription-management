import { Request, Response } from 'express';
import { SubscriptionModel } from '../models/Subscription.js';
import { UserModel } from '../models/User.js';
import { CreateSubscriptionInput, UpdateSubscriptionInput } from '../types/index.js';

export class SubscriptionController {
  static async create(req: Request, res: Response): Promise<void> {
    try {
      const input: CreateSubscriptionInput = req.body;

      // Verify user exists
      const user = await UserModel.findById(input.userId);
      if (!user) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      const subscription = await SubscriptionModel.create(input);
      res.status(201).json(subscription);
    } catch (error) {
      console.error('Error creating subscription:', error);
      const errorMessage = error instanceof Error ? error.message : 'Internal server error';
      res.status(500).json({ error: errorMessage });
    }
  }

  static async getById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const subscription = await SubscriptionModel.findById(id);
      
      if (!subscription) {
        res.status(404).json({ error: 'Subscription not found' });
        return;
      }
      
      res.json(subscription);
    } catch (error) {
      console.error('Error fetching subscription:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async getByUserId(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      const subscriptions = await SubscriptionModel.findByUserId(userId);
      res.json(subscriptions);
    } catch (error) {
      console.error('Error fetching subscriptions:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async update(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const input: UpdateSubscriptionInput = req.body;

      if (!input.status && input.cancelAtPeriodEnd === undefined) {
        res.status(400).json({ error: 'No valid fields to update' });
        return;
      }

      const subscription = await SubscriptionModel.updateStatus(
        id,
        input.status,
        input.cancelAtPeriodEnd
      );

      if (!subscription) {
        res.status(404).json({ error: 'Subscription not found' });
        return;
      }

      res.json(subscription);
    } catch (error) {
      console.error('Error updating subscription:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async renew(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const subscription = await SubscriptionModel.renew(id);
      res.json(subscription);
    } catch (error) {
      console.error('Error renewing subscription:', error);
      const errorMessage = error instanceof Error ? error.message : 'Internal server error';
      res.status(500).json({ error: errorMessage });
    }
  }
}
