import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";
import { checkoutPayloadSchema } from "@/lib/validations/checkout";
import { calculateShippingInCents } from "@/lib/shipping";
import { getNextOrderNumber } from "@/lib/order-number";
import { checkRateLimit } from "@/lib/rate-limit";
import { Order, OrderStatus } from "@prisma/client";

export async function POST(req: NextRequest) {
  try {
    // 1. IP Rate Limiting
    const forwarded = req.headers.get("x-forwarded-for");
    const ip = forwarded ? forwarded.split(",")[0].trim() : "127.0.0.1";

    const rateLimit = await checkRateLimit(ip, 5, 60_000, "checkout");
    if (!rateLimit.success) {
      return NextResponse.json(
        {
          error:
            "Trop de tentatives de commande. Veuillez patienter une minute avant de réessayer.",
        },
        { status: 429 }
      );
    }

    // 2. Validate input with Zod
    const body = await req.json();
    const parseResult = checkoutPayloadSchema.safeParse(body);

    if (!parseResult.success) {
      const firstError = parseResult.error.issues[0]?.message || "Données invalides";
      return NextResponse.json({ error: firstError }, { status: 400 });
    }

    const data = parseResult.data;

    // 3. Security: Fetch all variants from DB to verify stock, price, and existence
    const variantIds = data.items.map((i) => i.variantId);
    const dbVariants = await prisma.productVariant.findMany({
      where: { id: { in: variantIds } },
      include: {
        product: {
          include: {
            images: {
              take: 1,
              orderBy: { position: "asc" },
            },
          },
        },
      },
    });

    const variantMap = new Map(dbVariants.map((v) => [v.id, v]));

    // Verify all requested variants exist
    for (const item of data.items) {
      const variant = variantMap.get(item.variantId);
      if (!variant) {
        return NextResponse.json(
          {
            error:
              "Un ou plusieurs articles de votre panier ne sont plus disponibles.",
          },
          { status: 400 }
        );
      }

      // Verify stock
      if (variant.stock < item.quantity) {
        const label = [variant.length, variant.color].filter(Boolean).join(" – ");
        return NextResponse.json(
          {
            error: `Le produit "${variant.product.name}" ${
              label ? `(${label})` : ""
            } n'a plus assez de stock disponible (${variant.stock} restant${
              variant.stock > 1 ? "s" : ""
            }).`,
          },
          { status: 400 }
        );
      }
    }

    // 4. Compute totals server-side
    let subtotalInCents = 0;
    const itemsWithDetails = data.items.map((item) => {
      const variant = variantMap.get(item.variantId)!;
      const linePrice = variant.priceInCents * item.quantity;
      subtotalInCents += linePrice;

      const variantLabel =
        [variant.length, variant.color].filter(Boolean).join(" – ") || "Standard";

      return {
        variant,
        quantity: item.quantity,
        variantLabel,
        unitPriceInCents: variant.priceInCents,
      };
    });

    const shippingInCents = calculateShippingInCents(subtotalInCents);
    const totalInCents = subtotalInCents + shippingInCents;

    // 5. Create Order and OrderItems with race-safe order number & retry on collision
    let order: Order | null = null;
    let attempts = 0;
    const maxOrderAttempts = 3;

    while (!order && attempts < maxOrderAttempts) {
      attempts++;
      const orderNumber = await getNextOrderNumber();

      try {
        order = await prisma.$transaction(async (tx) => {
          return tx.order.create({
            data: {
              orderNumber,
              status: OrderStatus.EN_ATTENTE_PAIEMENT,
              firstName: data.firstName,
              lastName: data.lastName,
              email: data.email,
              phone: data.phone,
              address: data.address,
              addressLine2: data.addressLine2 || null,
              postalCode: data.postalCode,
              city: data.city,
              country: data.country || "France",
              note: data.note || null,
              subtotalInCents,
              shippingInCents,
              totalInCents,
              items: {
                create: itemsWithDetails.map((item) => ({
                  variantId: item.variant.id,
                  productName: item.variant.product.name,
                  variantLabel: item.variantLabel,
                  priceInCents: item.unitPriceInCents,
                  quantity: item.quantity,
                })),
              },
            },
          });
        });
      } catch (createErr: unknown) {
        const prismaErr = createErr as { code?: string };
        if (prismaErr.code === "P2002" && attempts < maxOrderAttempts) {
          console.warn(`[CHECKOUT] Order number collision on ${orderNumber}, retrying... (attempt ${attempts})`);
          continue;
        }
        throw createErr;
      }
    }

    if (!order) {
      throw new Error("Impossible de générer un numéro de commande unique.");
    }

    // 7. Create Stripe Checkout Session
    const rawSiteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    const siteUrl = rawSiteUrl.replace(/\/+$/, "");

    // Line items for products
    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] =
      itemsWithDetails.map((item) => {
        const imageUrl = item.variant.product.images[0]?.url;
        const fullImageUrl =
          imageUrl && imageUrl.startsWith("http")
            ? imageUrl
            : imageUrl
            ? `${siteUrl}${imageUrl}`
            : undefined;

        return {
          price_data: {
            currency: "eur",
            product_data: {
              name: item.variant.product.name,
              description: item.variantLabel,
              images: fullImageUrl ? [fullImageUrl] : undefined,
            },
            unit_amount: item.unitPriceInCents,
          },
          quantity: item.quantity,
        };
      });

    // Add shipping as line item if not free
    if (shippingInCents > 0) {
      lineItems.push({
        price_data: {
          currency: "eur",
          product_data: {
            name: "Frais de livraison (Colissimo suivi)",
            description: "Livraison standard à domicile en France métropolitaine",
          },
          unit_amount: shippingInCents,
        },
        quantity: 1,
      });
    }

    // 30 minutes expiration (Unix timestamp in seconds)
    const expiresAt = Math.floor(Date.now() / 1000) + 30 * 60;

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: data.email,
      locale: "fr",
      line_items: lineItems,
      expires_at: expiresAt,
      metadata: {
        orderId: order.id,
        orderNumber: order.orderNumber,
      },
      payment_intent_data: {
        metadata: {
          orderId: order.id,
          orderNumber: order.orderNumber,
        },
      },
      success_url: `${siteUrl}/commande/succes?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/commande/annulee?session_id={CHECKOUT_SESSION_ID}`,
    });

    // Save stripeSessionId on the order
    await prisma.order.update({
      where: { id: order.id },
      data: {
        stripeSessionId: session.id,
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[CHECKOUT ERROR]", message);
    return NextResponse.json(
      {
        error:
          "Une erreur est survenue lors de l'initialisation du paiement. Veuillez réessayer.",
      },
      { status: 500 }
    );
  }
}
