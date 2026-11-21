import type { Metadata } from "next";
import Link from "next/link";
import { shopConfig } from "@/lib/shop-config";

export const metadata: Metadata = {
  title: `Politique de Confidentialité (RGPD) | ${shopConfig.name}`,
  description: `Politique de protection des données personnelles et respect de votre vie privée sur ${shopConfig.name}.`,
  alternates: {
    canonical: "/politique-de-confidentialite",
  },
};

export default function PolitiqueConfidentialitePage() {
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
            Politique de confidentialité
          </li>
        </ol>
      </nav>

      <div className="card bg-surface p-8 sm:p-12 space-y-8">
        <div className="pb-6 border-b border-border">
          <span className="text-xs font-semibold tracking-widest uppercase text-gold">
            Protection de vos données (RGPD)
          </span>
          <h1 className="font-heading text-3xl font-bold text-brown mt-1">
            Politique de Confidentialité
          </h1>
          <p className="text-xs text-muted mt-2">
            En application du Règlement Général sur la Protection des Données (RGPD 2016/679) et de la loi Informatique et Libertés.
          </p>
        </div>

        {/* 1. Responsable */}
        <section className="space-y-3 text-sm text-charcoal leading-relaxed">
          <h2 className="font-heading text-xl font-bold text-brown">
            1. Responsable du traitement &amp; Contact DPO
          </h2>
          <p>
            Le responsable du traitement des données à caractère personnel collectées sur le site est :
          </p>
          <p className="p-4 bg-beige/30 rounded-lg text-xs leading-relaxed border border-border">
            <strong>{shopConfig.name}</strong> ({shopConfig.legalForm}), domiciliée au {shopConfig.address.street}, {shopConfig.address.postalCode} {shopConfig.address.city}, {shopConfig.address.country}.<br />
            Délégué à la Protection des Données (DPO) : {shopConfig.dpo.name} &bull; Email : <a href={`mailto:${shopConfig.dpo.email}`} className="text-gold underline">{shopConfig.dpo.email}</a>.
          </p>
        </section>

        {/* 2. Données collectées */}
        <section className="space-y-3 text-sm text-charcoal leading-relaxed">
          <h2 className="font-heading text-xl font-bold text-brown">
            2. Données collectées &amp; Finalités
          </h2>
          <p>
            Dans le cadre de l&apos;utilisation de notre boutique en ligne, nous pouvons être amenés à collecter les catégories de données suivantes :
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border border-border">
              <thead className="bg-beige/40 font-bold text-brown">
                <tr>
                  <th className="p-3 border-b border-border">Données collectées</th>
                  <th className="p-3 border-b border-border">Finalité du traitement</th>
                  <th className="p-3 border-b border-border">Base légale (RGPD)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                <tr>
                  <td className="p-3">Nom, prénom, adresse postale, email, téléphone</td>
                  <td className="p-3">Traitement, facturation, livraison Colissimo et envoi des emails de suivi de commande</td>
                  <td className="p-3">Exécution du contrat (Art. 6.1.b)</td>
                </tr>
                <tr>
                  <td className="p-3">Historique d&apos;achat et factures PDF</td>
                  <td className="p-3">Obligations comptables, fiscales et conservation des reçus</td>
                  <td className="p-3">Obligation légale (Art. 6.1.c)</td>
                </tr>
                <tr>
                  <td className="p-3">Adresse IP, agent utilisateur, horodatage</td>
                  <td className="p-3">Sécurité informatique, prévention des attaques par force brute et lutte contre la fraude</td>
                  <td className="p-3">Intérêt légitime (Art. 6.1.f)</td>
                </tr>
                <tr>
                  <td className="p-3">Messages envoyés via le formulaire de contact</td>
                  <td className="p-3">Réponse aux demandes de renseignements et service après-vente</td>
                  <td className="p-3">Consentement et relation client (Art. 6.1.a)</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* 3. Sous-traitants */}
        <section className="space-y-3 text-sm text-charcoal leading-relaxed">
          <h2 className="font-heading text-xl font-bold text-brown">
            3. Destinataires &amp; Sous-traitants agréés
          </h2>
          <p>
            Vos données personnelles sont strictement confidentielles et ne sont jamais vendues ni cédées à des tiers à des fins publicitaires. Elles ne sont partagées qu&apos;avec nos sous-traitants techniques rigoureusement sélectionnés et conformes au RGPD :
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-xs">
            <li><strong>Stripe Inc. :</strong> Prestataire de paiement certifié PCI-DSS niveau 1 pour la gestion des transactions bancaires sécurisées.</li>
            <li><strong>Supabase Inc. :</strong> Hébergement de la base de données relationnelle sécurisée (chiffrement au repos et en transit).</li>
            <li><strong>Vercel Inc. :</strong> Hébergement de l&apos;infrastructure web et distribution sécurisée via CDN mondial.</li>
            <li><strong>Resend Inc. :</strong> Acheminement des emails transactionnels (confirmations de commandes, bordereaux d&apos;expédition, réponses de support).</li>
            <li><strong>La Poste (Colissimo) :</strong> Transporteur assurant la livraison physique de vos commandes.</li>
          </ul>
        </section>

        {/* 4. Durées de conservation */}
        <section className="space-y-3 text-sm text-charcoal leading-relaxed">
          <h2 className="font-heading text-xl font-bold text-brown">
            4. Durée de conservation des données
          </h2>
          <ul className="list-disc pl-5 space-y-1.5 text-xs">
            <li><strong>Données de commande &amp; facturation :</strong> 10 ans en archivage intermédiaire conformément au Code de commerce (article L.123-22).</li>
            <li><strong>Données de prospects / formulaire de contact :</strong> 3 ans à compter du dernier échange.</li>
            <li><strong>Logs de connexion et sécurité :</strong> 12 mois glissants maximum.</li>
            <li><strong>Cookies et choix de consentement :</strong> 6 mois.</li>
          </ul>
        </section>

        {/* 5. Vos droits */}
        <section className="space-y-3 text-sm text-charcoal leading-relaxed">
          <h2 className="font-heading text-xl font-bold text-brown">
            5. Vos Droits &amp; Modalités d&apos;exercice
          </h2>
          <p>
            Conformément à la réglementation européenne, vous disposez des droits suivants sur vos données personnelles :
          </p>
          <ul className="list-disc pl-5 space-y-1 text-xs">
            <li><strong>Droit d&apos;accès</strong> et d&apos;obtention d&apos;une copie de vos données.</li>
            <li><strong>Droit de rectification</strong> des données inexactes ou incomplètes.</li>
            <li><strong>Droit à l&apos;effacement</strong> (&laquo;&nbsp;droit à l&apos;oubli&nbsp;&raquo;), sous réserve des obligations légales de conservation comptable.</li>
            <li><strong>Droit à la limitation du traitement</strong> et <strong>droit d&apos;opposition</strong> pour motif légitime.</li>
            <li><strong>Droit à la portabilité</strong> de vos données dans un format structuré et lisible par machine.</li>
            <li><strong>Droit de définir des directives</strong> relatives au sort de vos données après votre décès.</li>
          </ul>
          <p className="pt-2 text-xs">
            Pour exercer ces droits, vous pouvez nous adresser votre demande accompagnée d&apos;un justificatif d&apos;identité par email à <a href={`mailto:${shopConfig.dpo.email}`} className="text-gold underline">{shopConfig.dpo.email}</a> ou par courrier postal à l&apos;adresse du siège social.
          </p>
          <p className="text-xs text-muted">
            Si vous estimez que vos droits n&apos;ont pas été respectés, vous avez la faculté d&apos;introduire une réclamation auprès de la Commission Nationale de l&apos;Informatique et des Libertés (CNIL) sur son site internet <a href="https://www.cnil.fr" target="_blank" rel="noopener noreferrer" className="text-gold underline">www.cnil.fr</a>.
          </p>
        </section>
      </div>
    </div>
  );
}
