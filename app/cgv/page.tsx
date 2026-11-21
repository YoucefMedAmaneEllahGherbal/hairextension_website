import type { Metadata } from "next";
import Link from "next/link";
import { shopConfig } from "@/lib/shop-config";
import { formatPrice } from "@/lib/utils";
import { STANDARD_SHIPPING_CENTS, FREE_SHIPPING_THRESHOLD_CENTS } from "@/lib/shipping";

export const metadata: Metadata = {
  title: `Conditions Générales de Vente (CGV) | ${shopConfig.name}`,
  description: `Consultez les conditions générales de vente et garanties applicables aux commandes passées sur ${shopConfig.name}.`,
  alternates: {
    canonical: "/cgv",
  },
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
            Cadre contractuel
          </span>
          <h1 className="font-heading text-3xl font-bold text-brown mt-1">
            Conditions Générales de Vente (CGV)
          </h1>
          <p className="text-xs text-muted mt-2">Dernière mise à jour : 29 octobre 2026</p>
        </div>

        {/* Préambule & Identification */}
        <section className="space-y-3 text-sm text-charcoal leading-relaxed">
          <h2 className="font-heading text-xl font-bold text-brown">
            Article 1 – Identification du vendeur &amp; Champ d&apos;application
          </h2>
          <p>
            Les présentes Conditions Générales de Vente (ci-après &laquo;&nbsp;CGV&nbsp;&raquo;) s&apos;appliquent à toutes les commandes passées par un consommateur (ci-après &laquo;&nbsp;le Client&nbsp;&raquo;) sur le site internet accessible à l&apos;adresse <strong>{shopConfig.url}</strong> auprès de :
          </p>
          <p className="p-4 bg-beige/30 rounded-lg text-xs leading-relaxed border border-border">
            <strong>{shopConfig.name}</strong>, {shopConfig.legalForm}, immatriculée au RCS sous le numéro {shopConfig.rcs}, numéro de SIRET {shopConfig.siret}, dont le siège social est situé au {shopConfig.address.street}, {shopConfig.address.postalCode} {shopConfig.address.city}, {shopConfig.address.country}.<br />
            Email de contact : <a href={`mailto:${shopConfig.contactEmail}`} className="text-gold font-medium underline">{shopConfig.contactEmail}</a> &bull; Téléphone : {shopConfig.supportPhone}.
          </p>
          <p>
            Toute commande passée sur le site implique l&apos;acceptation pleine, entière et sans réserve des présentes CGV par le Client en cochant la case obligatoire prévue à cet effet avant la finalisation de la commande.
          </p>
        </section>

        {/* Produits */}
        <section className="space-y-3 text-sm text-charcoal leading-relaxed">
          <h2 className="font-heading text-xl font-bold text-brown">
            Article 2 – Produits &amp; Disponibilité
          </h2>
          <p>
            {shopConfig.name} commercialise des extensions de cheveux 100&nbsp;% naturels remy hair (clip-in, tape-in, kératine, micro-ring), des perruques et accessoires de coiffure. Chaque produit est accompagné d&apos;un descriptif détaillé présentant ses caractéristiques essentielles (longueur, teinte, grammage, composition).
          </p>
          <p>
            Les photographies et représentations visuelles illustrant les produits sont les plus fidèles possibles mais ne peuvent assurer une similitude absolue avec le produit réel, notamment en ce qui concerne le rendu des nuances de teintes sur écran.
          </p>
          <p>
            Nos offres de produits sont valables dans la limite des stocks disponibles. En cas d&apos;indisponibilité exceptionnelle après passation de votre commande, le Client en sera immédiatement informé par email et remboursé sans délai.
          </p>
        </section>

        {/* Prix */}
        <section className="space-y-3 text-sm text-charcoal leading-relaxed">
          <h2 className="font-heading text-xl font-bold text-brown">
            Article 3 – Prix &amp; Facturation (Toutes Taxes Comprises)
          </h2>
          <p>
            Les prix des produits sont indiqués sur le site en <strong>euros (€) toutes taxes comprises (TTC)</strong> tenant compte de la TVA française au taux légal en vigueur ({shopConfig.vatRatePercent}&nbsp;%).
          </p>
          <p>
            Les prix indiqués ne comprennent pas les frais de port, qui sont calculés et affichés clairement avant la validation finale de la commande :
          </p>
          <ul className="list-disc pl-5 space-y-1 text-sm">
            <li>Livraison standard suivie en France métropolitaine : <strong>{formatPrice(STANDARD_SHIPPING_CENTS)} TTC</strong>.</li>
            <li>Livraison offerte dès <strong>{formatPrice(FREE_SHIPPING_THRESHOLD_CENTS)} TTC</strong> d&apos;achats.</li>
          </ul>
          <p>
            {shopConfig.name} se réserve le droit de modifier ses prix à tout moment, étant toutefois entendu que le prix figurant sur le site au moment de la validation définitive de la commande sera le seul applicable au Client.
          </p>
        </section>

        {/* Commande */}
        <section className="space-y-3 text-sm text-charcoal leading-relaxed">
          <h2 className="font-heading text-xl font-bold text-brown">
            Article 4 – Processus de Commande
          </h2>
          <p>Le processus de commande suit le principe du double-clic conformément au Code civil :</p>
          <ol className="list-decimal pl-5 space-y-1.5 text-sm">
            <li><strong>Sélection des articles :</strong> Choix des produits, longueurs, teintes et ajout au panier.</li>
            <li><strong>Validation du panier :</strong> Vérification du récapitulatif des articles et des quantités.</li>
            <li><strong>Saisie des coordonnées :</strong> Nom, prénom, adresse postale de livraison, email et téléphone.</li>
            <li><strong>Acceptation des CGV :</strong> Coche obligatoire de la case d&apos;acceptation des présentes CGV.</li>
            <li><strong>Paiement sécurisé :</strong> Redirection vers la page de paiement sécurisé Stripe et règlement.</li>
          </ol>
          <p>
            Dès validation du paiement, le contrat est réputé conclu. Un email d&apos;accusé de réception et de confirmation de commande, comprenant le récapitulatif détaillé et le reçu officiel au format PDF, est automatiquement adressé au Client.
          </p>
        </section>

        {/* Paiement */}
        <section className="space-y-3 text-sm text-charcoal leading-relaxed">
          <h2 className="font-heading text-xl font-bold text-brown">
            Article 5 – Modalités de Paiement &amp; Sécurité bancaire
          </h2>
          <p>
            Le règlement des achats s&apos;effectue comptant par carte bancaire (Carte Bleue, Visa, Mastercard, American Express).
          </p>
          <p>
            Le paiement est entièrement opéré par la plateforme sécurisée de notre prestataire bancaire certifié PCI-DSS <strong>Stripe</strong>. Les transactions bancaires sont chiffrées de bout en bout selon le protocole TLS (Transport Layer Security) et soumises à la double authentification 3D-Secure.
          </p>
          <p>
            À aucun moment les coordonnées bancaires du Client ne transitent ni ne sont conservées sur les serveurs de {shopConfig.name}.
          </p>
        </section>

        {/* Livraison */}
        <section className="space-y-3 text-sm text-charcoal leading-relaxed">
          <h2 className="font-heading text-xl font-bold text-brown">
            Article 6 – Livraison &amp; Réception
          </h2>
          <p>
            Les produits sont livrés à l&apos;adresse de livraison renseignée par le Client lors de la commande. Les livraisons sont assurées par La Poste (Colissimo suivi) dans un délai indicatif de <strong>48 à 72 heures ouvrées</strong> en France métropolitaine à compter de l&apos;expédition du colis.
          </p>
          <p>
            Un email contenant le numéro de suivi postal est envoyé au Client dès la prise en charge du colis par le transporteur.
          </p>
          <p>
            En cas de retard d&apos;expédition excédant 30 jours à compter de la commande (sauf cas de force majeure), le Client dispose de la faculté de résoudre le contrat par lettre recommandée avec avis de réception ou par écrit sur un autre support durable, conformément aux articles L.216-2 et L.216-3 du Code de la consommation.
          </p>
        </section>

        {/* Droit de rétractation */}
        <section className="space-y-3 text-sm text-charcoal leading-relaxed">
          <h2 className="font-heading text-xl font-bold text-brown">
            Article 7 – Droit de Rétractation (14 jours) &amp; Exception d&apos;hygiène
          </h2>
          <p>
            Conformément à l&apos;article L.221-18 du Code de la consommation, le Client dispose d&apos;un délai de <strong>quatorze (14) jours calendaires</strong> à compter de la réception de son colis pour exercer son droit de rétractation sans avoir à motiver sa décision.
          </p>
          <div className="p-4 bg-amber-50 border-l-4 border-amber-500 rounded-r-lg text-xs leading-relaxed">
            <strong className="text-amber-900 block font-semibold mb-1">
              IMPORTANT – Exception légale pour raisons d&apos;hygiène (Article L.221-28 5° du Code de la consommation) :
            </strong>
            <p className="text-amber-800">
              Le droit de rétractation ne peut être exercé pour les produits qui ont été descellés par le consommateur après la livraison et qui ne peuvent être renvoyés pour des raisons d&apos;hygiène ou de protection de la santé.
              Par conséquent, les extensions capillaires, volumateurs et perruques dont le scellé de sécurité, le ruban protecteur ou l&apos;emballage d&apos;origine a été ouvert, essayé ou manipulé <strong>ne pourront faire l&apos;objet d&apos;aucun retour ni remboursement</strong>.
            </p>
          </div>
          <p>
            Pour exercer son droit de rétractation, le Client doit notifier sa décision dénuée d&apos;ambiguïté par email à <strong>{shopConfig.contactEmail}</strong> ou par courrier, puis renvoyer le produit intact dans son emballage scellé à l&apos;adresse suivante :<br />
            <strong>{shopConfig.returnAddress.recipient}</strong>, {shopConfig.returnAddress.street}, {shopConfig.returnAddress.postalCode} {shopConfig.returnAddress.city}, {shopConfig.returnAddress.country}.
          </p>
          <p>
            Les frais directs de retour restent à la charge exclusive du Client. Le remboursement intervient sous quatorze (14) jours suivant la réception effective des articles retournés et vérification de leur état scellé d&apos;origine.
          </p>
        </section>

        {/* Garanties légales */}
        <section className="space-y-3 text-sm text-charcoal leading-relaxed">
          <h2 className="font-heading text-xl font-bold text-brown">
            Article 8 – Garanties Légales (Conformité &amp; Vices cachés)
          </h2>
          <p>
            Tous nos produits bénéficient de plein droit des garanties légales prévues par le droit français :
          </p>
          <ul className="list-disc pl-5 space-y-2 text-xs">
            <li>
              <strong>Garantie légale de conformité (articles L.217-3 et suivants du Code de la consommation) :</strong> Le Client dispose d&apos;un délai de deux (2) ans à compter de la délivrance du bien pour agir. Il peut choisir entre la réparation ou le remplacement du bien, sous réserve des conditions de coût prévues par l&apos;article L.217-12 du Code de la consommation. Le Client est dispensé de rapporter la preuve de l&apos;existence du défaut de conformité durant les 24 mois suivant la délivrance.
            </li>
            <li>
              <strong>Garantie légale contre les vices cachés (articles 1641 et suivants du Code civil) :</strong> Le Client peut décider de mettre en œuvre la garantie contre les défauts cachés de la chose vendue. Dans cette hypothèse, il peut choisir entre la résolution de la vente ou une réduction du prix de vente.
            </li>
          </ul>
        </section>

        {/* Données personnelles */}
        <section className="space-y-3 text-sm text-charcoal leading-relaxed">
          <h2 className="font-heading text-xl font-bold text-brown">
            Article 9 – Données Personnelles
          </h2>
          <p>
            Les données à caractère personnel recueillies lors de la commande font l&apos;objet d&apos;un traitement automatisé nécessaire à la gestion de la commande, à la facturation et à la livraison. Pour en savoir plus sur vos droits et la conservation de vos données, consultez notre{" "}
            <Link href="/politique-de-confidentialite" className="text-gold font-medium underline">
              Politique de Confidentialité
            </Link>.
          </p>
        </section>

        {/* Médiation */}
        <section className="space-y-3 text-sm text-charcoal leading-relaxed">
          <h2 className="font-heading text-xl font-bold text-brown">
            Article 10 – Règlement des Litiges &amp; Médiation de la Consommation
          </h2>
          <p>
            En cas de réclamation préalable non résolue amiablement auprès de notre service client, le consommateur a le droit de recourir gratuitement à un médiateur de la consommation conformément aux articles L.612-1 et suivants du Code de la consommation.
          </p>
          <p className="p-3 bg-beige/30 rounded-lg text-xs leading-relaxed border border-border">
            Organisme de médiation désigné :<br />
            <strong>{shopConfig.mediator.name}</strong><br />
            Adresse : {shopConfig.mediator.address}<br />
            Site internet : <a href={shopConfig.mediator.website} target="_blank" rel="noopener noreferrer" className="text-gold font-medium underline">{shopConfig.mediator.website}</a> &bull; Email : {shopConfig.mediator.email}
          </p>
          <p className="text-xs">
            Le consommateur peut également déposer sa réclamation sur la plateforme européenne de règlement en ligne des litiges (RLL) :{" "}
            <a href="https://ec.europa.eu/consumers/odr" target="_blank" rel="noopener noreferrer" className="text-gold underline">
              https://ec.europa.eu/consumers/odr
            </a>.
          </p>
        </section>

        {/* Droit applicable */}
        <section className="space-y-3 text-sm text-charcoal leading-relaxed">
          <h2 className="font-heading text-xl font-bold text-brown">
            Article 11 – Droit Applicable &amp; Juridiction
          </h2>
          <p>
            Les présentes Conditions Générales de Vente sont soumises à la législation française. En cas de contestation sur l&apos;interprétation ou l&apos;exécution du contrat, les tribunaux français seront seuls compétents, sous réserve des règles impératives applicables au consommateur.
          </p>
        </section>
      </div>
    </div>
  );
}
