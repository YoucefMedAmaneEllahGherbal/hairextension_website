import type { Metadata } from "next";
import Link from "next/link";
import { shopConfig } from "@/lib/shop-config";

export const metadata: Metadata = {
  title: `Mentions Légales | ${shopConfig.name}`,
  description: `Mentions légales et informations obligatoires concernant l'éditeur et l'hébergeur du site ${shopConfig.name}.`,
  alternates: {
    canonical: "/mentions-legales",
  },
};

export default function MentionsLegalesPage() {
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
            Mentions légales
          </li>
        </ol>
      </nav>

      <div className="card bg-surface p-8 sm:p-12 space-y-8">
        <div className="pb-6 border-b border-border">
          <span className="text-xs font-semibold tracking-widest uppercase text-gold">
            Transparence & Conformité
          </span>
          <h1 className="font-heading text-3xl font-bold text-brown mt-1">
            Mentions Légales
          </h1>
          <p className="text-xs text-muted mt-2">
            Conformément aux dispositions de la loi n° 2004-575 du 21 juin 2004 pour la confiance dans l&apos;économie numérique (LCEN).
          </p>
        </div>

        {/* 1. Éditeur */}
        <section className="space-y-3 text-sm text-charcoal leading-relaxed">
          <h2 className="font-heading text-xl font-bold text-brown">
            1. Éditeur du site
          </h2>
          <p>
            Le site internet accessible à l&apos;adresse <strong>{shopConfig.url}</strong> est édité et exploité par la société :
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-sm">
            <li><strong>Dénomination sociale :</strong> {shopConfig.name}</li>
            <li><strong>Forme juridique :</strong> {shopConfig.legalForm}</li>
            <li><strong>Numéro SIRET :</strong> {shopConfig.siret}</li>
            <li><strong>Registre du Commerce et des Sociétés :</strong> {shopConfig.rcs}</li>
            <li>
              <strong>Siège social :</strong> {shopConfig.address.street}, {shopConfig.address.postalCode} {shopConfig.address.city}, {shopConfig.address.country}
            </li>
            <li><strong>Numéro de téléphone :</strong> {shopConfig.supportPhone}</li>
            <li><strong>Adresse de courrier électronique :</strong> {shopConfig.contactEmail}</li>
            <li><strong>Directeur de la publication :</strong> {shopConfig.publicationDirector}</li>
          </ul>
        </section>

        {/* 2. Hébergeur */}
        <section className="space-y-3 text-sm text-charcoal leading-relaxed">
          <h2 className="font-heading text-xl font-bold text-brown">
            2. Hébergement du site
          </h2>
          <p>Le site est hébergé par :</p>
          <ul className="list-disc pl-5 space-y-1.5 text-sm">
            <li><strong>Hébergeur :</strong> {shopConfig.host.name}</li>
            <li><strong>Adresse :</strong> {shopConfig.host.address}</li>
            <li><strong>Site internet :</strong> <a href={shopConfig.host.website} target="_blank" rel="noopener noreferrer" className="text-gold hover:underline">{shopConfig.host.website}</a></li>
            <li><strong>Téléphone :</strong> {shopConfig.host.phone}</li>
          </ul>
        </section>

        {/* 3. Propriété intellectuelle */}
        <section className="space-y-3 text-sm text-charcoal leading-relaxed">
          <h2 className="font-heading text-xl font-bold text-brown">
            3. Propriété intellectuelle
          </h2>
          <p>
            L&apos;ensemble des contenus présents sur ce site (textes, photographies, visuels, logos, charte graphique, architecture, marques déposées) sont protégés par le droit d&apos;auteur, le droit des marques et les traités internationaux relatifs à la propriété intellectuelle.
          </p>
          <p>
            Toute reproduction, représentation, diffusion, extraction ou exploitation, totale ou partielle, sans l&apos;autorisation expresse et préalable de <strong>{shopConfig.name}</strong> est strictement interdite et constituerait une contrefaçon sanctionnée par les articles L.335-2 et suivants du Code de la propriété intellectuelle.
          </p>
        </section>

        {/* 4. Données personnelles */}
        <section className="space-y-3 text-sm text-charcoal leading-relaxed">
          <h2 className="font-heading text-xl font-bold text-brown">
            4. Données personnelles &amp; Cookies
          </h2>
          <p>
            Pour toute information relative à la collecte, au traitement, à la protection de vos données personnelles et à l&apos;exercice de vos droits (accès, rectification, suppression), veuillez consulter notre{" "}
            <Link href="/politique-de-confidentialite" className="text-gold font-medium hover:underline">
              Politique de Confidentialité (RGPD)
            </Link>.
          </p>
          <p>
            Pour paramétrer vos préférences concernant les traceurs et cookies de navigation, vous pouvez à tout moment utiliser l&apos;outil dédié disponible en bas de page.
          </p>
        </section>

        {/* 5. Droit applicable */}
        <section className="space-y-3 text-sm text-charcoal leading-relaxed">
          <h2 className="font-heading text-xl font-bold text-brown">
            5. Droit applicable
          </h2>
          <p>
            Les présentes mentions légales sont régies par le droit français. En cas de litige, et à défaut de règlement amiable, les tribunaux français seront seuls compétents.
          </p>
        </section>
      </div>
    </div>
  );
}
