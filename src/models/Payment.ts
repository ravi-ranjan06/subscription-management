import pool from '../config/database.js';
import { Payment, CreatePaymentInput } from '../types/index.js';

export class PaymentModel {
  static async create(input: CreatePaymentInput): Promise<Payment> {
    const result = await pool.query<Payment>(
      `INSERT INTO payments 
       (subscription_id, amount, currency, status, payment_method, stripe_payment_intent_id)
       VALUES ($1, $2, $3, $4, $5, $6) 
       RETURNING *`,
      [
        input.subscriptionId,
        input.amount,
        input.currency || 'USD',
        input.status || 'pending',
        input.paymentMethod || null,
        input.stripePaymentIntentId || null,
      ]
    );
    return result.rows[0];
  }

  static async findById(id: string): Promise<Payment | undefined> {
    const result = await pool.query<Payment>(
      'SELECT * FROM payments WHERE id = $1',
      [id]
    );
    return result.rows[0];
  }

  static async findBySubscriptionId(subscriptionId: string): Promise<Payment[]> {
    const result = await pool.query<Payment>(
      'SELECT * FROM payments WHERE subscription_id = $1 ORDER BY created_at DESC',
      [subscriptionId]
    );
    return result.rows;
  }

  static async updateStatus(
    id: string,
    status: 'pending' | 'succeeded' | 'failed' | 'refunded',
    failureReason?: string | null
  ): Promise<Payment | undefined> {
    const updates: string[] = ['status = $1'];
    const values: (string | null)[] = [status];
    
    if (status === 'succeeded') {
      updates.push('paid_at = CURRENT_TIMESTAMP');
    }
    
    if (failureReason !== undefined) {
      const paramIndex = values.length + 1;
      updates.push(`failure_reason = $${paramIndex}`);
      values.push(failureReason);
    }
    
    values.push(id);
    const paramCount = values.length;
    
    const result = await pool.query<Payment>(
      `UPDATE payments SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING *`,
      values
    );
    return result.rows[0];
  }

  static async findByStripeId(stripePaymentIntentId: string): Promise<Payment | undefined> {
    const result = await pool.query<Payment>(
      'SELECT * FROM payments WHERE stripe_payment_intent_id = $1',
      [stripePaymentIntentId]
    );
    return result.rows[0];
  }
}
