import type { Metadata } from "next";
import Link from "next/link";
import { shopConfig } from "@/lib/shop-config";
import ContactForm from "./ContactForm";

export const metadata: Metadata = {
  title: `Contactez-nous | ${shopConfig.name}`,
  description: `Contactez le service client de ${shopConfig.name}. Nous répondons à toutes vos questions sur nos extensions et perruques.`,
  alternates: {
    canonical: "/contact",
  },
};

export default function ContactPage() {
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
            Contact
          </li>
        </ol>
      </nav>

      <div className="card bg-surface p-8 sm:p-12 space-y-10">
        <div className="pb-6 border-b border-border">
          <span className="text-xs font-semibold tracking-widest uppercase text-gold">
            À votre écoute
          </span>
          <h1 className="font-heading text-3xl font-bold text-brown mt-1">
            Nous Contacter
          </h1>
          <p className="text-xs text-muted mt-2">
            Une question sur une nuance, un délai de livraison ou un conseil de pose ? Notre équipe d&apos;experts capillaires vous répond avec plaisir.
          </p>
        </div>

        {/* 2 columns: Coordonnées & Formulaire */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Coordonnées */}
          <div className="md:col-span-1 space-y-6 text-xs text-charcoal">
            <div className="p-5 bg-beige/30 rounded-xl border border-border space-y-4">
              <div>
                <span className="font-bold uppercase tracking-wider text-brown block text-[11px]">
                  Service Clientèle
                </span>
                <p className="mt-1">
                  Du lundi au samedi<br />
                  de 9h30 à 18h30
                </p>
              </div>

              <div>
                <span className="font-bold uppercase tracking-wider text-brown block text-[11px]">
                  Téléphone
                </span>
                <a href={`tel:${shopConfig.supportPhone}`} className="text-gold font-semibold hover:underline block mt-1">
                  {shopConfig.supportPhone}
                </a>
              </div>

              <div>
                <span className="font-bold uppercase tracking-wider text-brown block text-[11px]">
                  Email direct
                </span>
                <a href={`mailto:${shopConfig.contactEmail}`} className="text-gold font-semibold hover:underline block mt-1 break-all">
                  {shopConfig.contactEmail}
                </a>
              </div>

              <div>
                <span className="font-bold uppercase tracking-wider text-brown block text-[11px]">
                  Adresse
                </span>
                <p className="mt-1 text-muted">
                  {shopConfig.name}<br />
                  {shopConfig.address.street}<br />
                  {shopConfig.address.postalCode} {shopConfig.address.city}
                </p>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="md:col-span-2">
            <ContactForm />
          </div>
        </div>
      </div>
    </div>
  );
}
