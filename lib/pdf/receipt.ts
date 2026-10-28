import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import { shopConfig, getVatNotice } from "../shop-config";
import { formatPrice, formatDate } from "../utils";

export interface ReceiptOrderData {
  orderNumber: string;
  paidAt: Date | string | null;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  addressLine2?: string | null;
  postalCode: string;
  city: string;
  country: string;
  subtotalInCents: number;
  shippingInCents: number;
  totalInCents: number;
  items: Array<{
    productName: string;
    variantLabel: string;
    quantity: number;
    priceInCents: number;
  }>;
}

// Clean text to avoid WinAnsiEncoding exceptions in standard Helvetica
export function sanitizeForPdf(text: string): string {
  if (!text) return "";
  return text
    // Replace narrow no-break space (U+202F) and thin spaces from Intl.NumberFormat('fr-FR')
    .replace(/[\u202F\u2009]/g, " ")
    // Remove zero-width spaces that cause encoding failures
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .replace(/œ/g, "oe")
    .replace(/Œ/g, "Oe")
    .replace(/€/g, "EUR")
    .replace(/’/g, "'")
    .replace(/–|—/g, "-");
}

export async function generateReceiptPdf(
  order: ReceiptOrderData
): Promise<Buffer> {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595.28, 841.89]); // A4 in points
  const { width, height } = page.getSize();

  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontOblique = await pdfDoc.embedFont(StandardFonts.HelveticaOblique);

  // Palette colors
  const colorDark = rgb(0.12, 0.1, 0.09); // #1E1A17
  const colorGold = rgb(0.72, 0.58, 0.38); // #B89461
  const colorMuted = rgb(0.48, 0.45, 0.43); // #7A726D
  const colorBorder = rgb(0.9, 0.88, 0.85); // #E5E0D8
  const colorBgHeader = rgb(0.98, 0.97, 0.95); // #FAF7F2

  let y = height - 50;

  // 1. Header (Shop branding)
  page.drawText(sanitizeForPdf(shopConfig.name.toUpperCase()), {
    x: 50,
    y,
    size: 16,
    font: fontBold,
    color: colorDark,
  });

  page.drawText(sanitizeForPdf("REÇU DE COMMANDE"), {
    x: width - 210,
    y,
    size: 14,
    font: fontBold,
    color: colorGold,
  });

  y -= 18;
  page.drawText(sanitizeForPdf(shopConfig.tagline), {
    x: 50,
    y,
    size: 8,
    font: fontRegular,
    color: colorMuted,
  });

  page.drawText(sanitizeForPdf(`Réf : ${order.orderNumber}`), {
    x: width - 210,
    y,
    size: 10,
    font: fontBold,
    color: colorDark,
  });

  y -= 14;
  const paymentDate = order.paidAt ? formatDate(order.paidAt) : formatDate(new Date());
  page.drawText(sanitizeForPdf(`Date : ${paymentDate}`), {
    x: width - 210,
    y,
    size: 9,
    font: fontRegular,
    color: colorMuted,
  });

  y -= 25;
  // Header divider
  page.drawLine({
    start: { x: 50, y },
    end: { x: width - 50, y },
    thickness: 1,
    color: colorGold,
  });

  y -= 30;

  // 2. Sender and Customer information (2 columns)
  // Left: Shop legal info
  page.drawText(sanitizeForPdf("Émetteur :"), {
    x: 50,
    y,
    size: 9,
    font: fontBold,
    color: colorGold,
  });
  page.drawText(sanitizeForPdf("Adresse de livraison :"), {
    x: 310,
    y,
    size: 9,
    font: fontBold,
    color: colorGold,
  });

  y -= 14;
  page.drawText(sanitizeForPdf(shopConfig.name), {
    x: 50,
    y,
    size: 9,
    font: fontBold,
    color: colorDark,
  });
  page.drawText(sanitizeForPdf(`${order.firstName} ${order.lastName}`), {
    x: 310,
    y,
    size: 9,
    font: fontBold,
    color: colorDark,
  });

  y -= 13;
  page.drawText(sanitizeForPdf(shopConfig.address.street), {
    x: 50,
    y,
    size: 9,
    font: fontRegular,
    color: colorDark,
  });
  page.drawText(sanitizeForPdf(order.address), {
    x: 310,
    y,
    size: 9,
    font: fontRegular,
    color: colorDark,
  });

  y -= 13;
  if (order.addressLine2) {
    page.drawText(sanitizeForPdf(order.addressLine2), {
      x: 310,
      y,
      size: 9,
      font: fontRegular,
      color: colorDark,
    });
    y -= 13;
  }

  page.drawText(
    sanitizeForPdf(`${shopConfig.address.postalCode} ${shopConfig.address.city}`),
    { x: 50, y, size: 9, font: fontRegular, color: colorDark }
  );
  page.drawText(sanitizeForPdf(`${order.postalCode} ${order.city}`), {
    x: 310,
    y,
    size: 9,
    font: fontRegular,
    color: colorDark,
  });

  y -= 13;
  page.drawText(sanitizeForPdf(`SIRET : ${shopConfig.siret}`), {
    x: 50,
    y,
    size: 8,
    font: fontRegular,
    color: colorMuted,
  });
  page.drawText(sanitizeForPdf(`Email : ${order.email}`), {
    x: 310,
    y,
    size: 9,
    font: fontRegular,
    color: colorDark,
  });

  y -= 13;
  page.drawText(sanitizeForPdf(`Email : ${shopConfig.contactEmail}`), {
    x: 50,
    y,
    size: 8,
    font: fontRegular,
    color: colorMuted,
  });
  page.drawText(sanitizeForPdf(`Tél : ${order.phone}`), {
    x: 310,
    y,
    size: 8,
    font: fontRegular,
    color: colorMuted,
  });

  y -= 35;

  // 3. Items Table Header
  const tableTop = y;
  const tableWidth = width - 100;

  page.drawRectangle({
    x: 50,
    y: tableTop - 4,
    width: tableWidth,
    height: 22,
    color: colorBgHeader,
    borderColor: colorBorder,
    borderWidth: 1,
  });

  page.drawText(sanitizeForPdf("ARTICLE & DÉSIGNATION"), {
    x: 60,
    y: tableTop + 3,
    size: 8,
    font: fontBold,
    color: colorDark,
  });
  page.drawText(sanitizeForPdf("QTÉ"), {
    x: 350,
    y: tableTop + 3,
    size: 8,
    font: fontBold,
    color: colorDark,
  });
  page.drawText(sanitizeForPdf("PRIX UNIT."), {
    x: 410,
    y: tableTop + 3,
    size: 8,
    font: fontBold,
    color: colorDark,
  });
  page.drawText(sanitizeForPdf("TOTAL"), {
    x: 490,
    y: tableTop + 3,
    size: 8,
    font: fontBold,
    color: colorDark,
  });

  y = tableTop - 24;

  // 4. Items Table Rows
  for (const item of order.items) {
    const lineTotalInCents = item.priceInCents * item.quantity;

    page.drawText(sanitizeForPdf(item.productName), {
      x: 60,
      y,
      size: 9,
      font: fontBold,
      color: colorDark,
    });

    page.drawText(sanitizeForPdf(String(item.quantity)), {
      x: 355,
      y,
      size: 9,
      font: fontRegular,
      color: colorDark,
    });

    page.drawText(sanitizeForPdf(formatPrice(item.priceInCents)), {
      x: 410,
      y,
      size: 9,
      font: fontRegular,
      color: colorDark,
    });

    page.drawText(sanitizeForPdf(formatPrice(lineTotalInCents)), {
      x: 490,
      y,
      size: 9,
      font: fontBold,
      color: colorDark,
    });

    y -= 12;
    page.drawText(sanitizeForPdf(item.variantLabel || "Standard"), {
      x: 60,
      y,
      size: 8,
      font: fontRegular,
      color: colorMuted,
    });

    y -= 14;
    page.drawLine({
      start: { x: 50, y: y + 4 },
      end: { x: width - 50, y: y + 4 },
      thickness: 0.5,
      color: colorBorder,
    });
    y -= 6;
  }

  y -= 15;

  // 5. Financial Summary Block
  const summaryX = 350;
  const summaryValX = 490;

  // Subtotal
  page.drawText(sanitizeForPdf("Sous-total articles :"), {
    x: summaryX,
    y,
    size: 9,
    font: fontRegular,
    color: colorDark,
  });
  page.drawText(sanitizeForPdf(formatPrice(order.subtotalInCents)), {
    x: summaryValX,
    y,
    size: 9,
    font: fontRegular,
    color: colorDark,
  });

  y -= 15;
  // Shipping
  page.drawText(sanitizeForPdf("Frais de livraison :"), {
    x: summaryX,
    y,
    size: 9,
    font: fontRegular,
    color: colorDark,
  });
  page.drawText(
    sanitizeForPdf(
      order.shippingInCents === 0
        ? "Offerte"
        : formatPrice(order.shippingInCents)
    ),
    { x: summaryValX, y, size: 9, font: fontRegular, color: colorDark }
  );

  y -= 15;
  // VAT line from shopConfig
  const vat = getVatNotice(order.subtotalInCents, order.shippingInCents);
  page.drawText(sanitizeForPdf(vat.notice), {
    x: summaryX,
    y,
    size: 8,
    font: fontOblique,
    color: colorMuted,
  });
  if (vat.vatAmountInCents > 0) {
    page.drawText(sanitizeForPdf(formatPrice(vat.vatAmountInCents)), {
      x: summaryValX,
      y,
      size: 8,
      font: fontRegular,
      color: colorMuted,
    });
  }

  y -= 8;
  page.drawLine({
    start: { x: summaryX, y },
    end: { x: width - 50, y },
    thickness: 1,
    color: colorDark,
  });

  y -= 16;
  // Total TTC
  page.drawText(sanitizeForPdf("TOTAL RÉGLÉ TTC :"), {
    x: summaryX,
    y,
    size: 11,
    font: fontBold,
    color: colorDark,
  });
  page.drawText(sanitizeForPdf(formatPrice(order.totalInCents)), {
    x: summaryValX - 5,
    y,
    size: 12,
    font: fontBold,
    color: colorGold,
  });

  y -= 20;
  // Payment Method
  page.drawText(
    sanitizeForPdf("Mode de règlement : Carte bancaire (Stripe)"),
    {
      x: summaryX,
      y,
      size: 8,
      font: fontRegular,
      color: colorMuted,
    }
  );

  // 6. Footer / Legal & Thank you
  const footerY = 70;
  page.drawLine({
    start: { x: 50, y: footerY + 25 },
    end: { x: width - 50, y: footerY + 25 },
    thickness: 0.5,
    color: colorBorder,
  });

  page.drawText(
    sanitizeForPdf("Merci pour votre confiance. Nous préparons votre commande avec le plus grand soin."),
    {
      x: 50,
      y: footerY + 10,
      size: 8.5,
      font: fontOblique,
      color: colorDark,
    }
  );

  page.drawText(
    sanitizeForPdf(
      `${shopConfig.name} - ${shopConfig.legalForm} - ${shopConfig.rcs} - SIRET : ${shopConfig.siret}`
    ),
    {
      x: 50,
      y: footerY - 5,
      size: 7,
      font: fontRegular,
      color: colorMuted,
    }
  );

  page.drawText(
    sanitizeForPdf(
      `Pour toute question, contactez notre service client : ${shopConfig.contactEmail}`
    ),
    {
      x: 50,
      y: footerY - 18,
      size: 7,
      font: fontRegular,
      color: colorMuted,
    }
  );

  const pdfBytes = await pdfDoc.save();
  return Buffer.from(pdfBytes);
}
