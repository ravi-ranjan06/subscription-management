import { Request, Response } from 'express';
import Stripe from 'stripe';
import pool from '../config/database.js';
import { SubscriptionModel } from '../models/Subscription.js';
import { PaymentModel } from '../models/Payment.js';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2023-10-16',
});

export class WebhookController {
  static async handleStripe(req: Request, res: Response): Promise<void> {
    const sig = req.headers['stripe-signature'] as string;
    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(
        req.body,
        sig,
        process.env.STRIPE_WEBHOOK_SECRET || ''
      );
    } catch (err) {
      const error = err as Error;
      console.error('Webhook signature verification failed:', error.message);
      res.status(400).send(`Webhook Error: ${error.message}`);
      return;
    }

    // Log webhook event
    await pool.query(
      'INSERT INTO webhook_events (event_type, source, payload) VALUES ($1, $2, $3)',
      ['stripe', 'stripe', JSON.stringify(event)]
    );

    try {
      // Handle the event
      switch (event.type) {
        case 'payment_intent.succeeded':
          await WebhookController.handlePaymentSucceeded(event.data.object as Stripe.PaymentIntent);
          break;

        case 'payment_intent.payment_failed':
          await WebhookController.handlePaymentFailed(event.data.object as Stripe.PaymentIntent);
          break;

        case 'customer.subscription.created':
        case 'customer.subscription.updated':
          await WebhookController.handleSubscriptionUpdated(event.data.object as Stripe.Subscription);
          break;

        case 'customer.subscription.deleted':
          await WebhookController.handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
          break;

        case 'invoice.payment_succeeded':
          await WebhookController.handleInvoicePaymentSucceeded(event.data.object as Stripe.Invoice);
          break;

        case 'invoice.payment_failed':
          await WebhookController.handleInvoicePaymentFailed(event.data.object as Stripe.Invoice);
          break;

        default:
          console.log(`Unhandled event type: ${event.type}`);
      }

      // Mark webhook as processed
      await pool.query(
        'UPDATE webhook_events SET processed = true WHERE id = (SELECT id FROM webhook_events ORDER BY created_at DESC LIMIT 1)'
      );

      res.json({ received: true });
    } catch (error) {
      console.error('Error processing webhook:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      
      // Mark webhook as failed
      await pool.query(
        `UPDATE webhook_events 
         SET processed = true, error_message = $1 
         WHERE id = (SELECT id FROM webhook_events ORDER BY created_at DESC LIMIT 1)`,
        [errorMessage]
      );

      res.status(500).json({ error: 'Webhook processing failed' });
    }
  }

  private static async handlePaymentSucceeded(paymentIntent: Stripe.PaymentIntent): Promise<void> {
    const payment = await PaymentModel.findByStripeId(paymentIntent.id);
    if (payment) {
      await PaymentModel.updateStatus(payment.id, 'succeeded');
    }
  }

  private static async handlePaymentFailed(paymentIntent: Stripe.PaymentIntent): Promise<void> {
    const payment = await PaymentModel.findByStripeId(paymentIntent.id);
    if (payment) {
      await PaymentModel.updateStatus(
        payment.id,
        'failed',
        paymentIntent.last_payment_error?.message || 'Payment failed'
      );
    }
  }

  private static async handleSubscriptionUpdated(stripeSubscription: Stripe.Subscription): Promise<void> {
    const subscription = await SubscriptionModel.findByStripeId(stripeSubscription.id);
    if (subscription) {
      let status: 'active' | 'paused' | 'cancelled' | 'expired' = 'active';
      if (stripeSubscription.status === 'canceled') {
        status = 'cancelled';
      } else if (stripeSubscription.status === 'past_due') {
        status = 'paused';
      }

      await SubscriptionModel.updateStatus(
        subscription.id,
        status,
        stripeSubscription.cancel_at_period_end
      );
    }
  }

  private static async handleSubscriptionDeleted(stripeSubscription: Stripe.Subscription): Promise<void> {
    const subscription = await SubscriptionModel.findByStripeId(stripeSubscription.id);
    if (subscription) {
      await SubscriptionModel.updateStatus(subscription.id, 'cancelled');
    }
  }

  private static async handleInvoicePaymentSucceeded(invoice: Stripe.Invoice): Promise<void> {
    if (invoice.subscription && typeof invoice.subscription === 'string') {
      const subscription = await SubscriptionModel.findByStripeId(invoice.subscription);
      if (subscription) {
        // Create payment record
        await PaymentModel.create({
          subscriptionId: subscription.id,
          amount: (invoice.amount_paid || 0) / 100, // Convert from cents
          currency: invoice.currency || 'usd',
          status: 'succeeded',
          stripePaymentIntentId: typeof invoice.payment_intent === 'string' ? invoice.payment_intent : null,
        });

        // Renew subscription period
        await SubscriptionModel.renew(subscription.id);
      }
    }
  }

  private static async handleInvoicePaymentFailed(invoice: Stripe.Invoice): Promise<void> {
    if (invoice.subscription && typeof invoice.subscription === 'string') {
      const subscription = await SubscriptionModel.findByStripeId(invoice.subscription);
      if (subscription) {
        // Create failed payment record
        const failureReason = (invoice as any).last_payment_error?.message || 'Payment failed';
        await PaymentModel.create({
          subscriptionId: subscription.id,
          amount: (invoice.amount_due || 0) / 100, // Convert from cents
          currency: invoice.currency || 'usd',
          status: 'failed',
          stripePaymentIntentId: typeof invoice.payment_intent === 'string' ? invoice.payment_intent : null,
          failureReason,
        });

        // Optionally pause subscription
        await SubscriptionModel.updateStatus(subscription.id, 'paused');
      }
    }
  }
}
