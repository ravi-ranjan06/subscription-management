import pool from '../config/database.js';
import { Subscription, CreateSubscriptionInput } from '../types/index.js';

export class SubscriptionModel {
  static async create(input: CreateSubscriptionInput): Promise<Subscription> {
    // Get plan details
    const planResult = await pool.query(
      'SELECT * FROM subscription_plans WHERE id = $1',
      [input.planId]
    );
    
    if (planResult.rows.length === 0) {
      throw new Error('Subscription plan not found');
    }

    const plan = planResult.rows[0];
    
    // Calculate period dates
    const currentPeriodStart = new Date();
    const currentPeriodEnd = new Date();
    
    if (plan.billing_interval === 'month') {
      currentPeriodEnd.setMonth(currentPeriodEnd.getMonth() + 1);
    } else {
      currentPeriodEnd.setFullYear(currentPeriodEnd.getFullYear() + 1);
    }

    const result = await pool.query<Subscription>(
      `INSERT INTO subscriptions 
       (user_id, plan_id, current_period_start, current_period_end, stripe_subscription_id)
       VALUES ($1, $2, $3, $4, $5) 
       RETURNING *`,
      [input.userId, input.planId, currentPeriodStart, currentPeriodEnd, input.stripeSubscriptionId || null]
    );
    
    return result.rows[0];
  }

  static async findById(id: string): Promise<Subscription | undefined> {
    const result = await pool.query<Subscription>(
      `SELECT s.*, sp.name as plan_name, sp.amount as plan_amount, sp.currency, sp.billing_interval
       FROM subscriptions s
       JOIN subscription_plans sp ON s.plan_id = sp.id
       WHERE s.id = $1`,
      [id]
    );
    return result.rows[0];
  }

  static async findByUserId(userId: string): Promise<Subscription[]> {
    const result = await pool.query<Subscription>(
      `SELECT s.*, sp.name as plan_name, sp.amount as plan_amount, sp.currency, sp.billing_interval
       FROM subscriptions s
       JOIN subscription_plans sp ON s.plan_id = sp.id
       WHERE s.user_id = $1
       ORDER BY s.created_at DESC`,
      [userId]
    );
    return result.rows;
  }

  static async updateStatus(
    id: string,
    status?: 'active' | 'paused' | 'cancelled' | 'expired',
    cancelAtPeriodEnd?: boolean
  ): Promise<Subscription | undefined> {
    const updates: string[] = [];
    const values: (string | boolean)[] = [];
    
    if (status) {
      updates.push('status = $1');
      values.push(status);
      
      if (status === 'cancelled') {
        updates.push('cancelled_at = CURRENT_TIMESTAMP');
      }
    }
    
    if (cancelAtPeriodEnd !== undefined) {
      const paramIndex = values.length + 1;
      updates.push(`cancel_at_period_end = $${paramIndex}`);
      values.push(cancelAtPeriodEnd);
    }
    
    if (updates.length === 0) {
      return await this.findById(id);
    }
    
    values.push(id);
    const paramCount = values.length;
    
    const result = await pool.query<Subscription>(
      `UPDATE subscriptions SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING *`,
      values
    );
    return result.rows[0];
  }

  static async renew(id: string): Promise<Subscription> {
    const subscription = await this.findById(id);
    if (!subscription) {
      throw new Error('Subscription not found');
    }

    const newPeriodStart = new Date(subscription.current_period_end);
    const newPeriodEnd = new Date(newPeriodStart);
    
    if (subscription.billing_interval === 'month') {
      newPeriodEnd.setMonth(newPeriodEnd.getMonth() + 1);
    } else {
      newPeriodEnd.setFullYear(newPeriodEnd.getFullYear() + 1);
    }

    const result = await pool.query<Subscription>(
      `UPDATE subscriptions 
       SET current_period_start = $1, current_period_end = $2, status = 'active'
       WHERE id = $3 
       RETURNING *`,
      [newPeriodStart, newPeriodEnd, id]
    );
    
    if (!result.rows[0]) {
      throw new Error('Failed to renew subscription');
    }
    
    return result.rows[0];
  }

  static async findByStripeId(stripeSubscriptionId: string): Promise<Subscription | undefined> {
    const result = await pool.query<Subscription>(
      'SELECT * FROM subscriptions WHERE stripe_subscription_id = $1',
      [stripeSubscriptionId]
    );
    return result.rows[0];
  }
}
