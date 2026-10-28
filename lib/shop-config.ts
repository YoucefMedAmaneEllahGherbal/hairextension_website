/**
 * Single source of truth for shop identity, legal information, and VAT settings.
 * Used in transactional emails, PDF receipts, Stripe metadata, footer, and legal pages.
 */

export interface ShopConfig {
  name: string;
  tagline: string;
  contactEmail: string;
  supportPhone: string;
  address: {
    street: string;
    postalCode: string;
    city: string;
    country: string;
  };
  siret: string;
  legalForm: string;
  rcs: string;
  vatMode: "INCLUDED" | "EXEMPT"; // INCLUDED = 20% TVA, EXEMPT = Art. 293 B du CGI
  vatRatePercent: number;
  url: string;
}

export const shopConfig: ShopConfig = {
  name: process.env.SHOP_NAME || "Luxe Hair Paris",
  tagline: "Extensions de cheveux 100 % naturels & perruques d'exception",
  contactEmail: process.env.SHOP_CONTACT_EMAIL || "contact@luxe-hair.fr",
  supportPhone: "+33 1 42 68 55 00",
  address: {
    street: "15 rue du Faubourg Saint-Honoré",
    postalCode: "75008",
    city: "Paris",
    country: "France",
  },
  siret: "912 345 678 00014",
  legalForm: "SASU au capital de 10 000 €",
  rcs: "RCS Paris B 912 345 678",
  vatMode: "INCLUDED",
  vatRatePercent: 20,
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
};

/**
 * Returns formatted VAT description line for invoices and PDF receipts
 */
export function getVatNotice(subtotalInCents: number, shippingInCents: number): {
  notice: string;
  vatAmountInCents: number;
} {
  const totalInCents = subtotalInCents + shippingInCents;
  if (shopConfig.vatMode === "EXEMPT") {
    return {
      notice: "TVA non applicable, art. 293 B du CGI",
      vatAmountInCents: 0,
    };
  }

  // Standard French VAT 20% included in total: VAT = Total - (Total / 1.20)
  const vatAmountInCents = Math.round(totalInCents - totalInCents / (1 + shopConfig.vatRatePercent / 100));
  return {
    notice: `TVA incluse (${shopConfig.vatRatePercent} %)`,
    vatAmountInCents,
  };
}
