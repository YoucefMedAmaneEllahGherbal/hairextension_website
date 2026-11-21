import type { Metadata } from "next";
import Link from "next/link";
import { shopConfig } from "@/lib/shop-config";
import { formatPrice } from "@/lib/utils";
import { STANDARD_SHIPPING_CENTS, FREE_SHIPPING_THRESHOLD_CENTS } from "@/lib/shipping";

export const metadata: Metadata = {
  title: `Livraison & Expéditions | ${shopConfig.name}`,
  description: `Découvrez nos délais, zones d'expédition et tarifs de livraison pour vos commandes sur ${shopConfig.name}.`,
  alternates: {
    canonical: "/livraison",
  },
};

export default function LivraisonPage() {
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
            Livraison
          </li>
        </ol>
      </nav>

      <div className="card bg-surface p-8 sm:p-12 space-y-8">
        <div className="pb-6 border-b border-border">
          <span className="text-xs font-semibold tracking-widest uppercase text-gold">
            Expédition soignée &amp; rapide
          </span>
          <h1 className="font-heading text-3xl font-bold text-brown mt-1">
            Informations sur la Livraison
          </h1>
          <p className="text-xs text-muted mt-2">
            Toutes nos commandes sont préparées à la main avec le plus grand soin depuis nos ateliers en France.
          </p>
        </div>

        {/* 1. Tarifs & Gratuité */}
        <section className="space-y-4 text-sm text-charcoal leading-relaxed">
          <h2 className="font-heading text-xl font-bold text-brown">
            1. Tarifs &amp; Livraison Offerte
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 bg-beige/30 rounded-xl border border-border">
              <span className="text-xs uppercase tracking-wider text-muted font-semibold block">
                Commandes &ge; {formatPrice(FREE_SHIPPING_THRESHOLD_CENTS)}
              </span>
              <p className="text-2xl font-bold text-emerald-700 mt-1">
                Livraison OFFERTE
              </p>
              <p className="text-xs text-muted mt-2">
                Offerte automatiquement dès {formatPrice(FREE_SHIPPING_THRESHOLD_CENTS)} d&apos;achats vers la France métropolitaine.
              </p>
            </div>

            <div className="p-5 bg-beige/30 rounded-xl border border-border">
              <span className="text-xs uppercase tracking-wider text-muted font-semibold block">
                Commandes &lt; {formatPrice(FREE_SHIPPING_THRESHOLD_CENTS)}
              </span>
              <p className="text-2xl font-bold text-brown mt-1">
                {formatPrice(STANDARD_SHIPPING_CENTS)} TTC
              </p>
              <p className="text-xs text-muted mt-2">
                Forfait Colissimo suivi remis en boîte aux lettres ou contre signature.
              </p>
            </div>
          </div>
        </section>

        {/* 2. Zones & Délais */}
        <section className="space-y-3 text-sm text-charcoal leading-relaxed">
          <h2 className="font-heading text-xl font-bold text-brown">
            2. Zones de livraison &amp; Délais indicatifs
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border border-border">
              <thead className="bg-beige/40 font-bold text-brown">
                <tr>
                  <th className="p-3 border-b border-border">Zone géographique</th>
                  <th className="p-3 border-b border-border">Transporteur</th>
                  <th className="p-3 border-b border-border">Délai indicatif d&apos;acheminement</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                <tr>
                  <td className="p-3 font-semibold">France Métropolitaine &amp; Monaco</td>
                  <td className="p-3">Colissimo Suivi (La Poste)</td>
                  <td className="p-3">48 à 72 heures ouvrées</td>
                </tr>
                <tr>
                  <td className="p-3 font-semibold">Union Européenne (Belgique, Suisse, Luxembourg...)</td>
                  <td className="p-3">Colissimo International / Chronopost</td>
                  <td className="p-3">3 à 5 jours ouvrés</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-xs text-muted">
            Les délais s&apos;entendent à compter du jour de dépôt du colis auprès des services postaux. Les commandes passées le week-end ou les jours fériés sont traitées dès le premier jour ouvré suivant.
          </p>
        </section>

        {/* 3. Emballage discret */}
        <section className="space-y-3 text-sm text-charcoal leading-relaxed">
          <h2 className="font-heading text-xl font-bold text-brown">
            3. Emballage protecteur &amp; Colis discret
          </h2>
          <p>
            Toutes les extensions et perruques sont conditionnées sous double protection thermo-scellée, puis expédiées dans des cartons d&apos;expédition rigides, neutres et anonymes sans aucune mention extérieure du type de contenu.
          </p>
        </section>

        {/* 4. Suivi de colis */}
        <section className="space-y-3 text-sm text-charcoal leading-relaxed">
          <h2 className="font-heading text-xl font-bold text-brown">
            4. Suivi en temps réel de votre commande
          </h2>
          <p>
            Dès l&apos;expédition de votre commande, vous recevez automatiquement un email contenant votre lien de traçage postal Colissimo. Vous pouvez ainsi suivre l&apos;acheminement de votre colis en temps réel jusqu&apos;à votre domicile.
          </p>
        </section>
      </div>
    </div>
  );
}
