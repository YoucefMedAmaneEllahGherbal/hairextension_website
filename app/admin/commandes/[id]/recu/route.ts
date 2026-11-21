import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth/admin";
import { generateReceiptPdf, ReceiptOrderData } from "@/lib/pdf/receipt";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  // Session protection
  const session = await getAdminSession();
  if (!session) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true },
  });

  if (!order) {
    return new NextResponse("Order not found", { status: 404 });
  }

  const receiptData: ReceiptOrderData = {
    orderNumber: order.orderNumber,
    paidAt: order.paidAt,
    firstName: order.firstName,
    lastName: order.lastName,
    email: order.email,
    phone: order.phone,
    address: order.address,
    addressLine2: order.addressLine2,
    postalCode: order.postalCode,
    city: order.city,
    country: order.country,
    subtotalInCents: order.subtotalInCents,
    shippingInCents: order.shippingInCents,
    totalInCents: order.totalInCents,
    items: order.items.map((i) => ({
      productName: i.productName,
      variantLabel: i.variantLabel,
      quantity: i.quantity,
      priceInCents: i.priceInCents,
    })),
  };

  const pdfBuffer = await generateReceiptPdf(receiptData);

  return new Response(pdfBuffer as unknown as BodyInit, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="Recu-${order.orderNumber}.pdf"`,
    },
  });
}
