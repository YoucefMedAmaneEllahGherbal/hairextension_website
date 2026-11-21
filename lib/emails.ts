import { Resend } from "resend";
import { shopConfig } from "./shop-config";
import { formatPrice, formatDate } from "./utils";
import type { ReceiptOrderData } from "./pdf/receipt";

const resendApiKey = process.env.RESEND_API_KEY;
export const resend = resendApiKey ? new Resend(resendApiKey) : null;

export interface OrderEmailPayload extends ReceiptOrderData {
  orderId: string;
  note?: string | null;
  needsAttention?: boolean;
}

/**
 * Escapes user-supplied strings to prevent HTML injection in emails.
 */
export function escapeHtml(text: string | null | undefined): string {
  if (!text) return "";
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/**
 * Customer confirmation email HTML generator
 */
export function renderCustomerEmailHtml(order: OrderEmailPayload): string {
  const itemsHtml = order.items
    .map(
      (item) => `
        <tr style="border-bottom: 1px solid #ECE7DE;">
          <td style="padding: 12px 0;">
            <strong style="color: #2C2623; font-size: 14px;">${escapeHtml(item.productName)}</strong><br />
            <span style="color: #7A726D; font-size: 12px;">${escapeHtml(item.variantLabel)}</span>
          </td>
          <td style="padding: 12px 8px; text-align: center; color: #2C2623; font-size: 14px;">
            ${item.quantity}
          </td>
          <td style="padding: 12px 0; text-align: right; color: #2C2623; font-weight: 600; font-size: 14px;">
            ${formatPrice(item.priceInCents * item.quantity)}
          </td>
        </tr>
      `
    )
    .join("");

  return `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <title>Confirmation de commande ${escapeHtml(order.orderNumber)}</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #FDFBF7; margin: 0; padding: 24px; color: #2C2623; line-height: 1.6;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 600px; margin: 0 auto; background-color: #FFFFFF; border-radius: 12px; overflow: hidden; border: 1px solid #ECE7DE;">
    <!-- Header -->
    <tr>
      <td style="background-color: #2C2623; padding: 32px 24px; text-align: center;">
        <h1 style="color: #C6A87D; margin: 0; font-size: 24px; letter-spacing: 2px; text-transform: uppercase;">
          ${escapeHtml(shopConfig.name)}
        </h1>
        <p style="color: #ECE7DE; font-size: 12px; margin: 6px 0 0 0; opacity: 0.85;">
          ${escapeHtml(shopConfig.tagline)}
        </p>
      </td>
    </tr>

    <!-- Body Content -->
    <tr>
      <td style="padding: 32px 24px;">
        <h2 style="color: #2C2623; font-size: 20px; margin-top: 0; margin-bottom: 12px;">
          Bonjour ${escapeHtml(order.firstName)},
        </h2>
        <p style="font-size: 14px; color: #4A443F; margin-bottom: 20px;">
          Nous vous remercions chaleureusement pour votre commande sur notre boutique <strong>${escapeHtml(shopConfig.name)}</strong>.
          Votre règlement par carte bancaire a été validé avec succès.
        </p>

        <!-- Order Badge -->
        <table width="100%" style="background-color: #FAF7F2; border-radius: 8px; border: 1px solid #ECE7DE; margin-bottom: 24px;">
          <tr>
            <td style="padding: 16px;">
              <span style="font-size: 12px; color: #7A726D; text-transform: uppercase; font-weight: 600;">Commande N°</span><br />
              <strong style="font-size: 18px; color: #B38F5B; font-family: monospace;">${escapeHtml(order.orderNumber)}</strong>
            </td>
            <td style="padding: 16px; text-align: right;">
              <span style="font-size: 12px; color: #7A726D; text-transform: uppercase; font-weight: 600;">Date</span><br />
              <span style="font-size: 13px; color: #2C2623;">${formatDate(order.paidAt || new Date())}</span>
            </td>
          </tr>
        </table>

        <!-- Items Table -->
        <h3 style="font-size: 15px; color: #2C2623; border-bottom: 2px solid #C6A87D; padding-bottom: 6px; margin-bottom: 12px;">
          Récapitulatif de vos articles
        </h3>
        <table width="100%" cellspacing="0" cellpadding="0" style="margin-bottom: 20px;">
          <thead>
            <tr style="border-bottom: 1px solid #ECE7DE; font-size: 11px; color: #7A726D; text-transform: uppercase;">
              <th align="left" style="padding-bottom: 8px;">Désignation</th>
              <th align="center" style="padding-bottom: 8px;">Qté</th>
              <th align="right" style="padding-bottom: 8px;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
        </table>

        <!-- Totals -->
        <table width="100%" style="font-size: 13px; color: #4A443F; margin-bottom: 24px;">
          <tr>
            <td style="padding: 4px 0;">Sous-total articles :</td>
            <td align="right" style="font-weight: 600;">${formatPrice(order.subtotalInCents)}</td>
          </tr>
          <tr>
            <td style="padding: 4px 0;">Frais de livraison (Colissimo) :</td>
            <td align="right" style="font-weight: 600;">
              ${order.shippingInCents === 0 ? '<span style="color: #2E7D32;">Offerte</span>' : formatPrice(order.shippingInCents)}
            </td>
          </tr>
          <tr style="border-top: 1px solid #2C2623; font-size: 16px;">
            <td style="padding: 10px 0; font-weight: bold; color: #2C2623;">Total réglé TTC :</td>
            <td align="right" style="font-weight: bold; color: #B38F5B;">${formatPrice(order.totalInCents)}</td>
          </tr>
        </table>

        <!-- Shipping Address -->
        <div style="background-color: #FAF7F2; padding: 16px; border-radius: 8px; border: 1px solid #ECE7DE; margin-bottom: 24px;">
          <h4 style="margin: 0 0 8px 0; font-size: 13px; color: #B38F5B; text-transform: uppercase;">Adresse de livraison</h4>
          <p style="margin: 0; font-size: 13px; color: #2C2623;">
            ${escapeHtml(order.firstName)} ${escapeHtml(order.lastName)}<br />
            ${escapeHtml(order.address)}<br />
            ${order.addressLine2 ? `${escapeHtml(order.addressLine2)}<br />` : ""}
            ${escapeHtml(order.postalCode)} ${escapeHtml(order.city)}, ${escapeHtml(order.country)}<br />
            Tél : ${escapeHtml(order.phone)}
          </p>
        </div>

        <!-- Next Steps & PDF Notice -->
        <div style="padding: 14px; background-color: #F4EFEB; border-left: 4px solid #C6A87D; border-radius: 4px; margin-bottom: 24px;">
          <p style="margin: 0; font-size: 13px; color: #4A443F;">
            📎 <strong>Votre reçu de commande officiel est disponible en pièce jointe (PDF).</strong>
          </p>
          <p style="margin: 8px 0 0 0; font-size: 13px; color: #4A443F;">
            Votre colis sera préparé avec le plus grand soin et expédié sous 24 à 48 heures ouvrées.
            Vous recevrez un nouvel email avec votre numéro de suivi dès son expédition.
          </p>
        </div>

        <p style="font-size: 13px; color: #7A726D; margin-bottom: 20px;">
          Pour toute question, n'hésitez pas à nous écrire à
          <a href="mailto:${escapeHtml(shopConfig.contactEmail)}" style="color: #B38F5B; text-decoration: underline;">${escapeHtml(shopConfig.contactEmail)}</a>.
        </p>

        <p style="font-size: 14px; color: #2C2623; margin: 24px 0 0 0;">
          Cordialement,<br />
          <strong>L'équipe ${escapeHtml(shopConfig.name)}</strong>
        </p>
      </td>
    </tr>

    <!-- Footer -->
    <tr>
      <td style="background-color: #FAF7F2; padding: 20px; text-align: center; border-top: 1px solid #ECE7DE; font-size: 11px; color: #7A726D;">
        ${escapeHtml(shopConfig.name)} &bull; ${escapeHtml(shopConfig.legalForm)} &bull; SIRET : ${escapeHtml(shopConfig.siret)}<br />
        ${escapeHtml(shopConfig.address.street)}, ${escapeHtml(shopConfig.address.postalCode)} ${escapeHtml(shopConfig.address.city)}
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
}

/**
 * Customer confirmation email plain-text fallback
 */
export function renderCustomerEmailText(order: OrderEmailPayload): string {
  const itemsText = order.items
    .map(
      (item) =>
        `- ${item.productName} (${item.variantLabel || "Standard"}) x${item.quantity} : ${formatPrice(item.priceInCents * item.quantity)}`
    )
    .join("\n");

  return `
Bonjour ${order.firstName},

Nous vous remercions chaleureusement pour votre commande sur ${shopConfig.name}.
Votre paiement a bien été validé.

Commande N° : ${order.orderNumber}
Date : ${formatDate(order.paidAt || new Date())}

Articles commandés :
${itemsText}

Sous-total : ${formatPrice(order.subtotalInCents)}
Livraison : ${order.shippingInCents === 0 ? "Offerte" : formatPrice(order.shippingInCents)}
Total réglé TTC : ${formatPrice(order.totalInCents)}

Adresse de livraison :
${order.firstName} ${order.lastName}
${order.address}
${order.addressLine2 ? `${order.addressLine2}\n` : ""}${order.postalCode} ${order.city}, ${order.country}
Tél : ${order.phone}

Vous trouverez votre reçu de commande officiel en pièce jointe au format PDF.

Votre colis sera préparé sous 24 à 48 heures ouvrées.
Pour toute question, contactez-nous à ${shopConfig.contactEmail}.

Cordialement,
L'équipe ${shopConfig.name}
  `.trim();
}

/**
 * Shop owner notification email HTML generator
 */
export function renderOwnerEmailHtml(order: OrderEmailPayload): string {
  const itemsHtml = order.items
    .map(
      (item) => `
        <tr style="border-bottom: 1px solid #ECE7DE;">
          <td style="padding: 10px 0; font-size: 13px; color: #2C2623;">
            <strong>${escapeHtml(item.productName)}</strong><br />
            <span style="color: #7A726D; font-size: 12px;">${escapeHtml(item.variantLabel)}</span>
          </td>
          <td style="padding: 10px 8px; text-align: center; font-size: 13px; color: #2C2623;">
            ${item.quantity}
          </td>
          <td style="padding: 10px 0; text-align: right; font-size: 13px; color: #2C2623; font-weight: 600;">
            ${formatPrice(item.priceInCents * item.quantity)}
          </td>
        </tr>
      `
    )
    .join("");

  return `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <title>Nouvelle commande ${escapeHtml(order.orderNumber)}</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F4F1EA; margin: 0; padding: 24px; color: #2C2623;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 650px; margin: 0 auto; background-color: #FFFFFF; border-radius: 10px; overflow: hidden; border: 1px solid #ECE7DE;">
    <!-- Banner -->
    <tr>
      <td style="background-color: #2C2623; padding: 20px 24px; color: #FFFFFF;">
        <span style="color: #C6A87D; font-size: 11px; text-transform: uppercase; font-weight: bold; letter-spacing: 1px;">Administration Boutique</span>
        <h1 style="margin: 4px 0 0 0; font-size: 20px; color: #FFFFFF;">
          🎉 Nouvelle commande ${escapeHtml(order.orderNumber)} – ${formatPrice(order.totalInCents)}
        </h1>
      </td>
    </tr>

    <!-- Warning banner if inventory attention needed -->
    ${
      order.needsAttention
        ? `
    <tr>
      <td style="background-color: #FFEBEE; border-bottom: 2px solid #E53935; padding: 14px 24px;">
        <strong style="color: #C62828; font-size: 14px;">⚠️ ALERTE STOCK : VÉRIFICATION REQUISE</strong>
        <p style="margin: 4px 0 0 0; font-size: 12px; color: #B71C1C;">
          Un ou plusieurs articles commandés avaient un stock insuffisant au moment de la finalisation du paiement.
          Veuillez contrôler votre inventaire, contacter le client ou procéder à un réassort immédiat.
        </p>
      </td>
    </tr>
    `
        : ""
    }

    <!-- Content -->
    <tr>
      <td style="padding: 24px;">
        <!-- Customer details table -->
        <table width="100%" style="background-color: #FAF7F2; border-radius: 8px; border: 1px solid #ECE7DE; margin-bottom: 20px;">
          <tr>
            <td style="padding: 16px;">
              <h3 style="margin: 0 0 10px 0; font-size: 14px; color: #B38F5B; text-transform: uppercase;">
                Coordonnées du client
              </h3>
              <p style="margin: 0; font-size: 13px; color: #2C2623; line-height: 1.5;">
                <strong>Client :</strong> ${escapeHtml(order.firstName)} ${escapeHtml(order.lastName)}<br />
                <strong>Email :</strong> <a href="mailto:${escapeHtml(order.email)}" style="color: #B38F5B;">${escapeHtml(order.email)}</a><br />
                <strong>Téléphone :</strong> <a href="tel:${escapeHtml(order.phone)}" style="color: #2C2623;">${escapeHtml(order.phone)}</a>
              </p>
            </td>
            <td style="padding: 16px; vertical-align: top;">
              <h3 style="margin: 0 0 10px 0; font-size: 14px; color: #B38F5B; text-transform: uppercase;">
                Adresse d'expédition
              </h3>
              <p style="margin: 0; font-size: 13px; color: #2C2623; line-height: 1.5;">
                ${escapeHtml(order.address)}<br />
                ${order.addressLine2 ? `${escapeHtml(order.addressLine2)}<br />` : ""}
                ${escapeHtml(order.postalCode)} ${escapeHtml(order.city)}<br />
                ${escapeHtml(order.country)}
              </p>
            </td>
          </tr>
          ${
            order.note
              ? `
          <tr>
            <td colspan="2" style="padding: 0 16px 16px 16px;">
              <div style="background-color: #FFFFFF; padding: 10px; border-radius: 4px; border: 1px dashed #C6A87D; font-size: 12px; color: #4A443F;">
                <strong>Instruction client :</strong> ${escapeHtml(order.note)}
              </div>
            </td>
          </tr>
          `
              : ""
          }
        </table>

        <!-- Items Table -->
        <h3 style="font-size: 14px; color: #2C2623; border-bottom: 2px solid #C6A87D; padding-bottom: 6px; margin: 24px 0 12px 0;">
          Détail des articles à préparer
        </h3>
        <table width="100%" cellspacing="0" cellpadding="0" style="margin-bottom: 20px;">
          <thead>
            <tr style="border-bottom: 1px solid #ECE7DE; font-size: 11px; color: #7A726D; text-transform: uppercase;">
              <th align="left" style="padding-bottom: 8px;">Article</th>
              <th align="center" style="padding-bottom: 8px;">Quantité</th>
              <th align="right" style="padding-bottom: 8px;">Total TTC</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
        </table>

        <!-- Totals -->
        <table width="100%" style="font-size: 13px; color: #4A443F; margin-bottom: 20px;">
          <tr>
            <td style="padding: 4px 0;">Sous-total :</td>
            <td align="right" style="font-weight: 600;">${formatPrice(order.subtotalInCents)}</td>
          </tr>
          <tr>
            <td style="padding: 4px 0;">Frais de livraison :</td>
            <td align="right" style="font-weight: 600;">
              ${order.shippingInCents === 0 ? "Offerte" : formatPrice(order.shippingInCents)}
            </td>
          </tr>
          <tr style="border-top: 1px solid #2C2623; font-size: 15px;">
            <td style="padding: 8px 0; font-weight: bold; color: #2C2623;">Total encaissé :</td>
            <td align="right" style="font-weight: bold; color: #B38F5B;">${formatPrice(order.totalInCents)}</td>
          </tr>
        </table>

        <p style="font-size: 12px; color: #7A726D; margin-top: 24px;">
          Le reçu PDF généré pour le client est joint à cet e-mail. Vous pouvez répondre directement à cet email pour contacter le client.
        </p>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
}

/**
 * Shop owner notification email plain-text fallback
 */
export function renderOwnerEmailText(order: OrderEmailPayload): string {
  const itemsText = order.items
    .map(
      (item) =>
        `- ${item.productName} (${item.variantLabel || "Standard"}) x${item.quantity} : ${formatPrice(item.priceInCents * item.quantity)}`
    )
    .join("\n");

  return `
NOUVELLE COMMANDE ${order.orderNumber} - ${formatPrice(order.totalInCents)}
${order.needsAttention ? "ATTENTION : Alerte stock sur cette commande !" : ""}

Client :
Nom : ${order.firstName} ${order.lastName}
Email : ${order.email}
Tél : ${order.phone}

Adresse de livraison :
${order.address}
${order.addressLine2 ? `${order.addressLine2}\n` : ""}${order.postalCode} ${order.city}, ${order.country}
${order.note ? `Note client : ${order.note}\n` : ""}
Articles :
${itemsText}

Sous-total : ${formatPrice(order.subtotalInCents)}
Livraison : ${order.shippingInCents === 0 ? "Offerte" : formatPrice(order.shippingInCents)}
Total TTC : ${formatPrice(order.totalInCents)}

Reçu PDF joint.
  `.trim();
}

/**
 * Sends order confirmation email to customer with attached PDF receipt.
 */
export async function sendCustomerConfirmation(
  order: OrderEmailPayload,
  pdfBuffer: Buffer
): Promise<{ success: boolean; id?: string; error?: string }> {
  if (!resend) {
    console.warn(
      `[RESEND SKIPPED] RESEND_API_KEY is not configured. Customer email not sent for order ${order.orderNumber}.`
    );
    return { success: false, error: "RESEND_API_KEY non configuré" };
  }

  const fromEmail = process.env.EMAIL_FROM || "onboarding@resend.dev";
  const subject = `Confirmation de votre commande ${order.orderNumber}`;

  try {
    const { data, error } = await resend.emails.send({
      from: `${shopConfig.name} <${fromEmail}>`,
      to: [order.email],
      subject,
      html: renderCustomerEmailHtml(order),
      text: renderCustomerEmailText(order),
      attachments: [
        {
          filename: `Recu-${order.orderNumber}.pdf`,
          content: pdfBuffer,
        },
      ],
    });

    if (error) {
      console.error(
        `[RESEND CUSTOMER ERROR] Failed to send email for order ${order.orderNumber}:`,
        error
      );
      return { success: false, error: error.message };
    }

    console.log(
      `[RESEND CUSTOMER OK] Email sent to ${order.email} (id: ${data?.id}) for order ${order.orderNumber}`
    );
    return { success: true, id: data?.id };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(
      `[RESEND CUSTOMER EXCEPTION] Error sending email for order ${order.orderNumber}:`,
      message
    );
    return { success: false, error: message };
  }
}

/**
 * Sends order notification email to shop owner with attached PDF receipt.
 */
export async function sendOwnerNotification(
  order: OrderEmailPayload,
  pdfBuffer: Buffer
): Promise<{ success: boolean; id?: string; error?: string }> {
  if (!resend) {
    console.warn(
      `[RESEND SKIPPED] RESEND_API_KEY is not configured. Owner email not sent for order ${order.orderNumber}.`
    );
    return { success: false, error: "RESEND_API_KEY non configuré" };
  }

  const fromEmail = process.env.EMAIL_FROM || "onboarding@resend.dev";
  const ownerEmail =
    process.env.SHOP_OWNER_EMAIL ||
    process.env.SHOP_CONTACT_EMAIL ||
    shopConfig.contactEmail;
  const subject = `Nouvelle commande ${order.orderNumber} – ${formatPrice(order.totalInCents)}`;

  try {
    const { data, error } = await resend.emails.send({
      from: `${shopConfig.name} <${fromEmail}>`,
      to: [ownerEmail],
      replyTo: order.email,
      subject,
      html: renderOwnerEmailHtml(order),
      text: renderOwnerEmailText(order),
      attachments: [
        {
          filename: `Recu-${order.orderNumber}.pdf`,
          content: pdfBuffer,
        },
      ],
    });

    if (error) {
      console.error(
        `[RESEND OWNER ERROR] Failed to send email for order ${order.orderNumber}:`,
        error
      );
      return { success: false, error: error.message };
    }

    console.log(
      `[RESEND OWNER OK] Notification sent to owner ${ownerEmail} (id: ${data?.id}) for order ${order.orderNumber}`
    );
    return { success: true, id: data?.id };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(
      `[RESEND OWNER EXCEPTION] Error sending email for order ${order.orderNumber}:`,
      message
    );
    return { success: false, error: message };
  }
}

export interface ShippingEmailPayload {
  orderNumber: string;
  firstName: string;
  lastName: string;
  email: string;
  carrier?: string | null;
  trackingNumber?: string | null;
  address: string;
  addressLine2?: string | null;
  postalCode: string;
  city: string;
  items: Array<{
    productName: string;
    variantLabel: string;
    quantity: number;
  }>;
}

/**
 * Renders the HTML email sent to customer when order is marked EXPEDIEE
 */
export function renderShippingEmailHtml(order: ShippingEmailPayload): string {
  const carrierName = order.carrier ? escapeHtml(order.carrier) : "Colissimo";
  const trackingNumber = order.trackingNumber ? escapeHtml(order.trackingNumber) : null;

  const itemsHtml = order.items
    .map(
      (item) => `
        <tr style="border-bottom: 1px solid #ECE7DE;">
          <td style="padding: 10px 0;">
            <strong style="color: #2C2623; font-size: 14px;">${escapeHtml(item.productName)}</strong><br />
            <span style="color: #7A726D; font-size: 12px;">${escapeHtml(item.variantLabel)}</span>
          </td>
          <td style="padding: 10px 8px; text-align: right; color: #2C2623; font-size: 14px;">
            x${item.quantity}
          </td>
        </tr>
      `
    )
    .join("");

  return `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <title>Votre commande ${escapeHtml(order.orderNumber)} a été expédiée</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #FDFBF7; margin: 0; padding: 24px; color: #2C2623; line-height: 1.6;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 600px; margin: 0 auto; background-color: #FFFFFF; border-radius: 12px; overflow: hidden; border: 1px solid #ECE7DE;">
    <!-- Header -->
    <tr>
      <td style="background-color: #2C2623; padding: 32px 24px; text-align: center;">
        <h1 style="color: #C5A265; font-size: 24px; margin: 0 0 6px 0; font-weight: 700; letter-spacing: 1px;">
          ${escapeHtml(shopConfig.name.toUpperCase())}
        </h1>
        <p style="color: #FDFBF7; margin: 0; font-size: 14px; opacity: 0.85;">
          Bonne nouvelle : votre commande est en route !
        </p>
      </td>
    </tr>

    <!-- Body content -->
    <tr>
      <td style="padding: 32px 28px;">
        <p style="font-size: 16px; margin: 0 0 16px 0;">
          Bonjour <strong>${escapeHtml(order.firstName)} ${escapeHtml(order.lastName)}</strong>,
        </p>
        <p style="margin: 0 0 24px 0; color: #574F49; font-size: 14px; line-height: 1.6;">
          Nous avons le plaisir de vous informer que votre commande <strong>${escapeHtml(order.orderNumber)}</strong> a été soigneusement emballée et remise à notre transporteur.
        </p>

        <!-- Tracking box -->
        <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #F9F7F2; border: 1px solid #E5E0D8; border-radius: 8px; margin-bottom: 24px; padding: 18px;">
          <tr>
            <td>
              <p style="margin: 0 0 6px 0; font-size: 13px; color: #7A726D; text-transform: uppercase; font-weight: 600;">
                Informations d'expédition
              </p>
              <p style="margin: 0 0 6px 0; font-size: 15px; color: #2C2623;">
                Transporteur : <strong>${carrierName}</strong>
              </p>
              ${
                trackingNumber
                  ? `<p style="margin: 0; font-size: 15px; color: #2C2623;">
                       Numéro de suivi : <strong style="color: #C5A265; font-family: monospace; font-size: 16px;">${trackingNumber}</strong>
                     </p>`
                  : `<p style="margin: 0; font-size: 13px; color: #7A726D; font-style: italic;">
                       Livraison suivie sans signature.
                     </p>`
              }
            </td>
          </tr>
        </table>

        <!-- Delivery address -->
        <div style="margin-bottom: 24px; padding-bottom: 20px; border-bottom: 1px solid #ECE7DE;">
          <h3 style="margin: 0 0 8px 0; font-size: 14px; color: #2C2623;">Adresse de livraison :</h3>
          <p style="margin: 0; font-size: 13px; color: #574F49; line-height: 1.5;">
            ${escapeHtml(order.address)}<br />
            ${order.addressLine2 ? `${escapeHtml(order.addressLine2)}<br />` : ""}
            ${escapeHtml(order.postalCode)} ${escapeHtml(order.city)}
          </p>
        </div>

        <!-- Items recap -->
        <h3 style="margin: 0 0 12px 0; font-size: 14px; color: #2C2623;">Articles expédiés :</h3>
        <table width="100%" border="0" cellspacing="0" cellpadding="0" style="margin-bottom: 24px;">
          ${itemsHtml}
        </table>

        <p style="margin: 0; font-size: 13px; color: #7A726D; line-height: 1.6;">
          Le délai d'acheminement indicatif est de 48 à 72 heures ouvrées.<br />
          Si vous avez la moindre question, n'hésitez pas à nous écrire à 
          <a href="mailto:${escapeHtml(shopConfig.contactEmail)}" style="color: #C5A265; text-decoration: none;">${escapeHtml(shopConfig.contactEmail)}</a>.
        </p>
      </td>
    </tr>

    <!-- Footer -->
    <tr>
      <td style="background-color: #FDFBF7; padding: 20px 24px; text-align: center; border-top: 1px solid #ECE7DE;">
        <p style="margin: 0; font-size: 12px; color: #7A726D;">
          ${escapeHtml(shopConfig.name)} &bull; ${escapeHtml(shopConfig.address.street)}, ${escapeHtml(shopConfig.address.postalCode)} ${escapeHtml(shopConfig.address.city)}
        </p>
      </td>
    </tr>
  </table>
</body>
</html>
  `;
}

/**
 * Plain-text fallback for shipping email
 */
export function renderShippingEmailText(order: ShippingEmailPayload): string {
  const carrierName = order.carrier || "Colissimo";
  const itemsText = order.items
    .map((i) => `- ${i.productName} (${i.variantLabel}) x${i.quantity}`)
    .join("\n");

  return `
${shopConfig.name.toUpperCase()} - VOTRE COMMANDE A ÉTÉ EXPÉDIÉE

Bonjour ${order.firstName} ${order.lastName},

Bonne nouvelle ! Votre commande ${order.orderNumber} vient d'être expédiée.

INFORMATIONS D'EXPÉDITION :
Transporteur : ${carrierName}
${order.trackingNumber ? `Numéro de suivi : ${order.trackingNumber}` : "Colis suivi."}

ADRESSE DE LIVRAISON :
${order.address}
${order.addressLine2 ? `${order.addressLine2}\n` : ""}${order.postalCode} ${order.city}

ARTICLES EXPÉDIÉS :
${itemsText}

Délai indicatif : 48 à 72 heures ouvrées.
Pour toute question : ${shopConfig.contactEmail}

Merci pour votre confiance,
L'équipe ${shopConfig.name}
  `.trim();
}

/**
 * Sends order shipping confirmation to customer via Resend
 */
export async function sendShippingConfirmation(
  order: ShippingEmailPayload
): Promise<{ success: boolean; id?: string; error?: string }> {
  if (!resend) {
    console.warn(
      `[RESEND SHIPPING SIMULATION] RESEND_API_KEY is not configured. Shipping email simulated for order ${order.orderNumber}`
    );
    return { success: true, id: "simulated-shipping-id" };
  }

  const fromEmail = process.env.EMAIL_FROM || "onboarding@resend.dev";
  const subject = `Votre commande ${order.orderNumber} a été expédiée - ${shopConfig.name}`;

  try {
    const { data, error } = await resend.emails.send({
      from: `${shopConfig.name} <${fromEmail}>`,
      to: [order.email],
      replyTo: shopConfig.contactEmail,
      subject,
      html: renderShippingEmailHtml(order),
      text: renderShippingEmailText(order),
    });

    if (error) {
      console.error(
        `[RESEND SHIPPING ERROR] Failed to send shipping email for ${order.orderNumber}:`,
        error
      );
      return { success: false, error: error.message };
    }

    console.log(
      `[RESEND SHIPPING OK] Shipping email sent to ${order.email} (id: ${data?.id}) for order ${order.orderNumber}`
    );
    return { success: true, id: data?.id };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(
      `[RESEND SHIPPING EXCEPTION] Error sending shipping email for ${order.orderNumber}:`,
      message
    );
    return { success: false, error: message };
  }
}
