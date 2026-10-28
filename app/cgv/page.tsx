import type { Metadata } from "next";
import Link from "next/link";
import { shopConfig } from "@/lib/shop-config";

export const metadata: Metadata = {
  title: `Conditions Générales de Vente (CGV) | ${shopConfig.name}`,
  description: `Consultez les conditions générales de vente de ${shopConfig.name}.`,
};

export default function CGVPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16">
      <nav aria-label="Fil d'Ariane" className="mb-6 text-xs text-muted">
        <ol className="flex items-center gap-2">
          <li>
            <Link href="/" className="hover:text-gold transition-colors">
              Accueil
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="text-charcoal font-medium" aria-current="page">
            Conditions Générales de Vente
          </li>
        </ol>
      </nav>

      <div className="card bg-surface p-8 sm:p-12 space-y-8">
        <div className="pb-6 border-b border-border">
          <span className="text-xs font-semibold tracking-widest uppercase text-gold">
            Informations légales
          </span>
          <h1 className="font-heading text-3xl font-bold text-brown mt-1">
            Conditions Générales de Vente (CGV)
          </h1>
          <p className="text-xs text-muted mt-2">Dernière mise à jour : 28 octobre 2026</p>
        </div>

        <section className="space-y-3 text-sm text-charcoal leading-relaxed">
          <h2 className="font-heading text-lg font-bold text-brown">Article 1 – Objet et Mentions légales</h2>
          <p>
            Les présentes Conditions Générales de Vente (ci-après &laquo; CGV &raquo;) régissent les relations contractuelles entre la société exploitant le site <strong>{shopConfig.name}</strong> ({shopConfig.legalForm}, SIRET : {shopConfig.siret}, {shopConfig.rcs}, siège social sis {shopConfig.address.street}, {shopConfig.address.postalCode} {shopConfig.address.city}, {shopConfig.address.country}) et toute personne physique ou morale effectuant un achat sur le site internet.
          </p>
        </section>

        <section className="space-y-3 text-sm text-charcoal leading-relaxed">
          <h2 className="font-heading text-lg font-bold text-brown">Article 2 – Prix et Paiement</h2>
          <p>
            Les prix de nos produits sont indiqués en euros (€) toutes taxes comprises (TTC). Le règlement des commandes s&apos;effectue par carte bancaire de manière entièrement sécurisée via la plateforme de paiement Stripe.
          </p>
        </section>

        <section className="space-y-3 text-sm text-charcoal leading-relaxed">
          <h2 className="font-heading text-lg font-bold text-brown">Article 3 – Livraison</h2>
          <p>
            Les produits sont livrés en France métropolitaine à l&apos;adresse indiquée par le client lors du processus de commande. Les expéditions sont assurées par Colissimo suivi remis contre signature dans un délai indicatif de 48 à 72 heures ouvrées.
          </p>
        </section>

        <section className="space-y-3 text-sm text-charcoal leading-relaxed">
          <h2 className="font-heading text-lg font-bold text-brown">Article 4 – Droit de rétractation (14 jours)</h2>
          <p>
            Conformément aux dispositions de l&apos;article L.221-18 du Code de la consommation, le client dispose d&apos;un délai de 14 jours francs à compter de la réception de sa commande pour exercer son droit de rétractation sans avoir à motiver sa décision. Pour des raisons d&apos;hygiène, les extensions ou perruques dont le scellé de sécurité ou l&apos;emballage d&apos;origine a été ouvert ne pourront faire l&apos;objet d&apos;un retour.
          </p>
        </section>

        <section className="space-y-3 text-sm text-charcoal leading-relaxed">
          <h2 className="font-heading text-lg font-bold text-brown">Article 5 – Service Client</h2>
          <p>
            Pour toute question relative à votre commande ou à nos produits, notre service client est joignable par courrier électronique à l&apos;adresse suivante : <strong>{shopConfig.contactEmail}</strong> ou par téléphone au <strong>{shopConfig.supportPhone}</strong>.
          </p>
        </section>
      </div>
    </div>
  );
}
