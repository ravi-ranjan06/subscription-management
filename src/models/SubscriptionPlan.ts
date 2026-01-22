import pool from '../config/database.js';
import { SubscriptionPlan, CreatePlanInput } from '../types/index.js';

export class SubscriptionPlanModel {
  static async findAll(activeOnly: boolean = true): Promise<SubscriptionPlan[]> {
    let query = 'SELECT * FROM subscription_plans';
    const values: boolean[] = [];
    
    if (activeOnly) {
      query += ' WHERE is_active = $1';
      values.push(true);
    }
    
    query += ' ORDER BY amount ASC';
    
    const result = await pool.query<SubscriptionPlan>(query, values);
    return result.rows;
  }

  static async findById(id: string): Promise<SubscriptionPlan | undefined> {
    const result = await pool.query<SubscriptionPlan>(
      'SELECT * FROM subscription_plans WHERE id = $1',
      [id]
    );
    return result.rows[0];
  }

  static async create(input: CreatePlanInput): Promise<SubscriptionPlan> {
    const result = await pool.query<SubscriptionPlan>(
      `INSERT INTO subscription_plans (name, description, amount, currency, billing_interval)
       VALUES ($1, $2, $3, $4, $5) 
       RETURNING *`,
      [
        input.name,
        input.description || null,
        input.amount,
        input.currency || 'USD',
        input.billingInterval || 'month',
      ]
    );
    return result.rows[0];
  }
}
