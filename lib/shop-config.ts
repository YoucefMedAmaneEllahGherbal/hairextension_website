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
  publicationDirector: string;
  host: {
    name: string;
    address: string;
    website: string;
    phone: string;
  };
  mediator: {
    name: string;
    website: string;
    address: string;
    email: string;
  };
  dpo: {
    name: string;
    email: string;
  };
  returnAddress: {
    recipient: string;
    street: string;
    postalCode: string;
    city: string;
    country: string;
  };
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
  publicationDirector: "[À COMPLÉTER - Directeur de publication : Nom et Prénom]",
  host: {
    name: "Vercel Inc.",
    address: "440 N Barranca Ave #4133, Covina, CA 91723, États-Unis",
    website: "https://vercel.com",
    phone: "+1 (951) 383-6898",
  },
  mediator: {
    name: "[À COMPLÉTER - Médiateur de la consommation, ex: CM2C (Centre de la Médiation de la Consommation de Conciliateurs de Justice)]",
    website: "https://www.cm2c.net",
    address: "14 rue Saint-Jean, 75017 Paris",
    email: "cm2c@cm2c.net",
  },
  dpo: {
    name: "[À COMPLÉTER - Responsable de la protection des données : Nom et Prénom]",
    email: "privacy@luxe-hair.fr",
  },
  returnAddress: {
    recipient: "Luxe Hair Paris – Service Retours & Qualité",
    street: "15 rue du Faubourg Saint-Honoré",
    postalCode: "75008",
    city: "Paris",
    country: "France",
  },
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
