import type { Metadata } from "next";
import Link from "next/link";
import { shopConfig } from "@/lib/shop-config";
import { AlertIcon } from "@/components/ui/ShopIcons";

export const metadata: Metadata = {
  title: `Retours & Remboursements | ${shopConfig.name}`,
  description: `Conditions de retour sous 14 jours, procédure d'échange et politique de remboursement de ${shopConfig.name}.`,
  alternates: {
    canonical: "/retours-remboursements",
  },
};

export default function RetoursRemboursementsPage() {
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
            Retours &amp; Remboursements
          </li>
        </ol>
      </nav>

      <div className="card bg-surface p-8 sm:p-12 space-y-8">
        <div className="pb-6 border-b border-border">
          <span className="text-xs font-semibold tracking-widest uppercase text-gold">
            Satisfait ou remboursé
          </span>
          <h1 className="font-heading text-3xl font-bold text-brown mt-1">
            Politique de Retours &amp; Remboursements
          </h1>
          <p className="text-xs text-muted mt-2">
            Notre engagement qualité pour vos achats d&apos;extensions et perruques haut de gamme.
          </p>
        </div>

        {/* 1. Délai 14 jours */}
        <section className="space-y-3 text-sm text-charcoal leading-relaxed">
          <h2 className="font-heading text-xl font-bold text-brown">
            1. Délai de rétractation de 14 jours
          </h2>
          <p>
            Vous disposez d&apos;un délai légal de <strong>quatorze (14) jours calendaires</strong> à compter de la réception de votre commande pour nous signaler votre souhait de retourner un produit et demander son remboursement intégral.
          </p>
        </section>

        {/* 2. Clause d'hygiène stricte */}
        <section className="space-y-3 text-sm text-charcoal leading-relaxed">
          <h2 className="font-heading text-xl font-bold text-brown">
            2. Condition essentielle d&apos;hygiène (Cheveux naturels &amp; Perruques)
          </h2>
          <div className="p-4 bg-amber-50 border-l-4 border-amber-500 rounded-r-lg space-y-2 text-xs leading-relaxed">
            <p className="flex items-center gap-2 font-bold text-amber-900">
              <AlertIcon className="w-4 h-4 shrink-0 text-amber-600" />
              RÈGLE SANITAIRE &amp; D&apos;HYGIÈNE STRICTE :
            </p>
            <p className="text-amber-800">
              Conformément à l&apos;article L.221-28 5° du Code de la consommation, les produits capillaires (extensions clip-in, extensions adhésives, perruques, volumateurs) constituent des articles d&apos;hygiène intime.
            </p>
            <p className="text-amber-800 font-semibold">
              Tout article dont le lien de sécurité doré, le sceau d&apos;inviolabilité ou le sachet plastique transparent a été rompu, ouvert, essayé ou porté NE POURRA EN AUCUN CAS ÊTRE REPRIS NI REMBOURSÉ.
            </p>
            <p className="text-amber-700 italic">
              [À CONFIRMER / PERSONNALISER PAR LE PROPRIÉTAIRE : Préciser si une mèche échantillon d&apos;essai non scellée est incluse pour tester la nuance sans desceller le paquet principal].
            </p>
          </div>
          <p>
            Pour être accepté, chaque produit doit nous être retourné 100&nbsp;% neuf, intact, dans son emballage d&apos;origine complet avec ses étiquettes et son scellé de garantie non manipulé.
          </p>
        </section>

        {/* 3. Procédure étape par étape */}
        <section className="space-y-3 text-sm text-charcoal leading-relaxed">
          <h2 className="font-heading text-xl font-bold text-brown">
            3. Comment effectuer un retour ?
          </h2>
          <ol className="list-decimal pl-5 space-y-2 text-xs">
            <li>
              <strong>Faire votre demande :</strong> Envoyez un email à notre service client à <a href={`mailto:${shopConfig.contactEmail}`} className="text-gold font-medium underline">{shopConfig.contactEmail}</a> en indiquant votre numéro de commande (ex : <code>HE-1042</code>) et le motif de votre retour.
            </li>
            <li>
              <strong>Préparer le colis :</strong> Replacez l&apos;article intact avec son scellé intact dans son emballage d&apos;origine, puis emballez soigneusement le tout dans un carton solide. Glissez à l&apos;intérieur le bordereau de livraison ou une copie de votre facture.
            </li>
            <li>
              <strong>Expédier en suivi :</strong> Renvoyez votre colis en livraison suivie avec remise contre signature (Colissimo Recommandé) à l&apos;adresse suivante :
            </li>
          </ol>
          <div className="p-3 bg-beige/30 rounded-lg text-xs leading-relaxed border border-border">
            <strong>{shopConfig.returnAddress.recipient}</strong><br />
            {shopConfig.returnAddress.street}<br />
            {shopConfig.returnAddress.postalCode} {shopConfig.returnAddress.city}<br />
            {shopConfig.returnAddress.country}
          </div>
        </section>

        {/* 4. Frais de retour */}
        <section className="space-y-3 text-sm text-charcoal leading-relaxed">
          <h2 className="font-heading text-xl font-bold text-brown">
            4. Frais de retour
          </h2>
          <p>
            Les frais directs d&apos;expédition de retour restent à la charge exclusive du Client. Nous recommandons vivement de conserver le numéro de suivi postal comme preuve de dépôt jusqu&apos;à confirmation définitive de votre remboursement.
          </p>
        </section>

        {/* 5. Délais de remboursement */}
        <section className="space-y-3 text-sm text-charcoal leading-relaxed">
          <h2 className="font-heading text-xl font-bold text-brown">
            5. Modalités &amp; Délais de remboursement
          </h2>
          <p>
            Dès réception du colis dans nos ateliers, notre équipe qualité procède au contrôle méticuleux du scellé d&apos;hygiène et de l&apos;état des mèches.
          </p>
          <p>
            Si le retour est validé, votre remboursement est crédité automatiquement sous un délai maximum de <strong>quatorze (14) jours</strong> sur la carte bancaire utilisée lors de l&apos;achat initial via notre prestataire Stripe.
          </p>
        </section>
      </div>
    </div>
  );
}
