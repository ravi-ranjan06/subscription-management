// Type definitions for the subscription management system

export type UserRole = 'user' | 'admin';

export interface User {
  id: string;
  email: string;
  name: string;
  role?: UserRole;
  created_at: Date;
  updated_at: Date;
  deleted_at: Date | null;
}

export interface CreateUserInput {
  email: string;
  name: string;
}

export interface UpdateUserInput {
  email?: string;
  name?: string;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  description: string | null;
  amount: number;
  currency: string;
  billing_interval: 'month' | 'year';
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface CreatePlanInput {
  name: string;
  description?: string;
  amount: number;
  currency?: string;
  billingInterval?: 'month' | 'year';
}

export interface Subscription {
  id: string;
  user_id: string;
  plan_id: string;
  status: 'active' | 'paused' | 'cancelled' | 'expired';
  current_period_start: Date;
  current_period_end: Date;
  cancel_at_period_end: boolean;
  cancelled_at: Date | null;
  stripe_subscription_id: string | null;
  created_at: Date;
  updated_at: Date;
  // Joined fields from subscription_plans
  plan_name?: string;
  plan_amount?: number;
  billing_interval?: 'month' | 'year';
}

export interface CreateSubscriptionInput {
  userId: string;
  planId: string;
  stripeSubscriptionId?: string | null;
}

export interface UpdateSubscriptionInput {
  status?: 'active' | 'paused' | 'cancelled' | 'expired';
  cancelAtPeriodEnd?: boolean;
}

export interface Payment {
  id: string;
  subscription_id: string;
  amount: number;
  currency: string;
  status: 'pending' | 'succeeded' | 'failed' | 'refunded';
  payment_method: string | null;
  stripe_payment_intent_id: string | null;
  failure_reason: string | null;
  paid_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface CreatePaymentInput {
  subscriptionId: string;
  amount: number;
  currency?: string;
  status?: 'pending' | 'succeeded' | 'failed' | 'refunded';
  paymentMethod?: string | null;
  stripePaymentIntentId?: string | null;
  failureReason?: string | null;
}

export interface UpdatePaymentInput {
  status: 'pending' | 'succeeded' | 'failed' | 'refunded';
  failureReason?: string | null;
}

export interface WebhookEvent {
  id: string;
  event_type: string;
  source: string;
  payload: Record<string, any>;
  processed: boolean;
  error_message: string | null;
  created_at: Date;
}
