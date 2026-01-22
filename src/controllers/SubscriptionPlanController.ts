import { Request, Response } from 'express';
import { SubscriptionPlanModel } from '../models/SubscriptionPlan.js';

export class SubscriptionPlanController {
  static async getAll(req: Request, res: Response): Promise<void> {
    try {
      const activeOnly = req.query.active !== 'false';
      const plans = await SubscriptionPlanModel.findAll(activeOnly);
      res.json(plans);
    } catch (error) {
      console.error('Error fetching plans:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async getById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const plan = await SubscriptionPlanModel.findById(id);
      
      if (!plan) {
        res.status(404).json({ error: 'Plan not found' });
        return;
      }
      
      res.json(plan);
    } catch (error) {
      console.error('Error fetching plan:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}
