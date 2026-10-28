import { NextRequest } from "next/server";
import { renderCustomerEmailHtml, renderOwnerEmailHtml, OrderEmailPayload } from "@/lib/emails";
import { generateReceiptPdf } from "@/lib/pdf/receipt";

const sampleOrder: OrderEmailPayload = {
  orderId: "ord_test_sample_01",
  orderNumber: "HE-1042",
  paidAt: new Date(),
  firstName: "Sophie",
  lastName: "Martin",
  email: "sophie.martin@example.fr",
  phone: "06 12 34 56 78",
  address: "24 Avenue des Champs-Élysées",
  addressLine2: "Appartement 4B, Bâtiment C",
  postalCode: "75008",
  city: "Paris",
  country: "France",
  subtotalInCents: 24900,
  shippingInCents: 0,
  totalInCents: 24900,
  note: "Merci de bien protéger le colis, c'est pour un événement samedi !",
  needsAttention: false,
  items: [
    {
      productName: "Extensions Naturelles Clip-in 50cm",
      variantLabel: "Brun Chocolat (#4) / 160g",
      quantity: 1,
      priceInCents: 18900,
    },
    {
      productName: "Brosse Démêlante Spéciale Extensions",
      variantLabel: "Bois d'érable / Poils de sanglier",
      quantity: 1,
      priceInCents: 6000,
    },
  ],
};

export async function GET(request: NextRequest) {
  // Never expose dev helpers in production
  if (process.env.NODE_ENV === "production") {
    return new Response("Not Found", { status: 404 });
  }

  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");

  if (type === "customer") {
    const html = renderCustomerEmailHtml(sampleOrder);
    return new Response(html, {
      status: 200,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  }

  if (type === "owner") {
    const attention = searchParams.get("attention") === "true";
    const html = renderOwnerEmailHtml({
      ...sampleOrder,
      needsAttention: attention,
    });
    return new Response(html, {
      status: 200,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  }

  if (type === "pdf") {
    const pdfBuffer = await generateReceiptPdf(sampleOrder);
    return new Response(pdfBuffer as unknown as BodyInit, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'inline; filename="Recu-HE-1042.pdf"',
      },
    });
  }

  // Preview index dashboard
  const indexHtml = `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <title>Prévisualisation des emails & factures PDF</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; margin: 0; background: #1C1917; color: #FDFBF7; display: flex; flex-direction: column; height: 100vh; }
    header { background: #2C2623; border-bottom: 1px solid #44403C; padding: 12px 24px; display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
    h1 { font-size: 16px; margin: 0; color: #C5A265; font-weight: 600; }
    .nav { display: flex; gap: 10px; }
    .btn { background: #3C3530; color: #FDFBF7; text-decoration: none; padding: 8px 14px; border-radius: 6px; font-size: 13px; font-weight: 500; transition: background 0.15s; }
    .btn:hover { background: #574F49; }
    .btn.active { background: #C5A265; color: #2C2623; font-weight: 600; }
    .btn-pdf { background: #2563EB; color: white; }
    .btn-pdf:hover { background: #1D4ED8; }
    iframe { flex: 1; border: none; background: #FDFBF7; }
  </style>
</head>
<body>
  <header>
    <h1>Outils Dev &bull; Prévisualisation Phase 4 (Emails & PDF)</h1>
    <div class="nav">
      <a href="?type=customer" target="preview-frame" class="btn active" onclick="setActive(this)">Client : Confirmation</a>
      <a href="?type=owner" target="preview-frame" class="btn" onclick="setActive(this)">Boutique : Nouvelle commande</a>
      <a href="?type=owner&attention=true" target="preview-frame" class="btn" onclick="setActive(this)">Boutique : Alerte stock (Attention)</a>
      <a href="?type=pdf" target="_blank" class="btn btn-pdf">T&eacute;l&eacute;charger / Ouvrir PDF</a>
    </div>
  </header>
  <iframe name="preview-frame" src="/api/dev/email-preview?type=customer"></iframe>
  <script>
    function setActive(element) {
      document.querySelectorAll('.btn').forEach(b => b.classList.remove('active'));
      element.classList.add('active');
    }
  </script>
</body>
</html>
`;

  return new Response(indexHtml, {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
