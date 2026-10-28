import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";
import { confirmOrderPayment, cancelPendingOrder } from "@/lib/order-service";

export async function POST(req: NextRequest) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    console.error("[STRIPE WEBHOOK ERROR] STRIPE_WEBHOOK_SECRET is not configured.");
    return NextResponse.json(
      { error: "Webhook secret non configuré" },
      { status: 500 }
    );
  }

  const rawBody = await req.text();
  const headerList = await headers();
  const signature = headerList.get("stripe-signature");

  if (!signature) {
    return NextResponse.json(
      { error: "Signature Stripe manquante" },
      { status: 400 }
    );
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[STRIPE WEBHOOK] Verification failed: ${message}`);
    return NextResponse.json(
      { error: `Webhook Signature Invalide: ${message}` },
      { status: 400 }
    );
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const orderId =
          session.metadata?.orderId ||
          (
            await prisma.order.findUnique({
              where: { stripeSessionId: session.id },
              select: { id: true },
            })
          )?.id;

        if (!orderId) {
          console.warn(`[STRIPE WEBHOOK] Order not found for session ${session.id}`);
          return NextResponse.json({ received: true });
        }

        // Only mark as paid if payment_status is 'paid' (immediate payment)
        if (session.payment_status === "paid") {
          const paymentIntentId =
            typeof session.payment_intent === "string"
              ? session.payment_intent
              : null;

          await confirmOrderPayment({
            orderId,
            paymentIntentId,
          });
        } else {
          console.log(
            `[STRIPE WEBHOOK] Checkout session ${session.id} completed with payment_status "${session.payment_status}". Pending final settlement.`
          );
        }
        break;
      }

      case "checkout.session.async_payment_succeeded": {
        const session = event.data.object as Stripe.Checkout.Session;
        const orderId =
          session.metadata?.orderId ||
          (
            await prisma.order.findUnique({
              where: { stripeSessionId: session.id },
              select: { id: true },
            })
          )?.id;

        if (orderId) {
          const paymentIntentId =
            typeof session.payment_intent === "string"
              ? session.payment_intent
              : null;

          await confirmOrderPayment({
            orderId,
            paymentIntentId,
          });
          console.log(
            `[STRIPE WEBHOOK] Async payment succeeded for order ${orderId}`
          );
        }
        break;
      }

      case "checkout.session.async_payment_failed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const orderId =
          session.metadata?.orderId ||
          (
            await prisma.order.findUnique({
              where: { stripeSessionId: session.id },
              select: { id: true },
            })
          )?.id;

        if (orderId) {
          await cancelPendingOrder(orderId);
          console.log(
            `[STRIPE WEBHOOK] Async payment failed for order ${orderId}. Marked as ANNULEE.`
          );
        }
        break;
      }

      case "checkout.session.expired": {
        const session = event.data.object as Stripe.Checkout.Session;
        const orderId =
          session.metadata?.orderId ||
          (
            await prisma.order.findUnique({
              where: { stripeSessionId: session.id },
              select: { id: true },
            })
          )?.id;

        if (orderId) {
          await cancelPendingOrder(orderId);
          console.log(
            `[STRIPE WEBHOOK] Session expired. Order ${orderId} marked as ANNULEE.`
          );
        }
        break;
      }

      case "payment_intent.payment_failed": {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        const orderId = paymentIntent.metadata?.orderId;
        const failureReason =
          paymentIntent.last_payment_error?.message || "Paiement échoué";

        console.log(
          `[STRIPE WEBHOOK] Payment failed for PaymentIntent ${paymentIntent.id}: ${failureReason}`
        );

        if (orderId) {
          // If the order has not been paid via another attempt, we log/keep pending or track
          const order = await prisma.order.findUnique({
            where: { id: orderId },
            select: { status: true },
          });

          if (order && order.status === "EN_ATTENTE_PAIEMENT") {
            console.log(
              `[STRIPE WEBHOOK] Order ${orderId} remains pending retry or cancellation.`
            );
          }
        }
        break;
      }

      default:
        // Quickly return 200 for other events
        break;
    }

    return NextResponse.json({ received: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[STRIPE WEBHOOK ERROR]", message);
    return NextResponse.json(
      { error: "Erreur interne lors du traitement du webhook" },
      { status: 500 }
    );
  }
}
