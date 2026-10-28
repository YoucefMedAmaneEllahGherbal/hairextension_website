import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";
import { markOrderPaid, cancelPendingOrder } from "@/lib/orders/markOrderPaid";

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
    console.warn("[STRIPE WEBHOOK] Request rejected: missing stripe-signature header.");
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

  console.log(`[STRIPE WEBHOOK] Event received: ${event.type} (id: ${event.id})`);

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
          console.warn(
            `[STRIPE WEBHOOK] [${event.type}] Result: Order not found for session ${session.id}`
          );
          return NextResponse.json({ received: true });
        }

        // Only mark as paid if payment_status is 'paid' (immediate payment)
        if (session.payment_status === "paid") {
          const paymentIntentId =
            typeof session.payment_intent === "string"
              ? session.payment_intent
              : null;

          const order = await markOrderPaid({
            orderId,
            paymentIntentId,
          });

          console.log(
            `[STRIPE WEBHOOK] [${event.type}] Result: Order ${order?.orderNumber || orderId} confirmed as PAYEE.`
          );
        } else {
          console.log(
            `[STRIPE WEBHOOK] [${event.type}] Result: Session ${session.id} payment_status is "${session.payment_status}". Order ${orderId} remains in pending state.`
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

          const order = await markOrderPaid({
            orderId,
            paymentIntentId,
          });

          console.log(
            `[STRIPE WEBHOOK] [${event.type}] Result: Async payment succeeded. Order ${order?.orderNumber || orderId} confirmed as PAYEE.`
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
          const order = await cancelPendingOrder(orderId);
          console.log(
            `[STRIPE WEBHOOK] [${event.type}] Result: Async payment failed. Order ${order?.orderNumber || orderId} marked as ANNULEE.`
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
          const order = await cancelPendingOrder(orderId);
          console.log(
            `[STRIPE WEBHOOK] [${event.type}] Result: Session expired. Order ${order?.orderNumber || orderId} marked as ANNULEE.`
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
          `[STRIPE WEBHOOK] [${event.type}] Result: Payment failed on PaymentIntent ${paymentIntent.id} (Order: ${orderId || "unknown"}): ${failureReason}. Keeping order pending retry.`
        );
        break;
      }

      default:
        console.log(`[STRIPE WEBHOOK] [${event.type}] Result: Unhandled event acknowledged.`);
        break;
    }

    return NextResponse.json({ received: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[STRIPE WEBHOOK ERROR] [${event.type}]:`, message);
    return NextResponse.json(
      { error: "Erreur interne lors du traitement du webhook" },
      { status: 500 }
    );
  }
}
