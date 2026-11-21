"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log sanitized error in dev or telemetry
    console.error("[APPLICATION ERROR]", error.message);
  }, [error]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full text-center space-y-6">
        <span className="text-xs font-bold tracking-widest uppercase text-rose-dark">
          Incident technique
        </span>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-brown">
          Une erreur inattendue est survenue
        </h1>
        <p className="text-sm text-charcoal/80 leading-relaxed">
          Nous vous prions de nous excuser pour ce désagrément. Nos équipes techniques ont été notifiées et résolvent l&apos;incident dans les plus brefs délais.
        </p>

        <div className="pt-4 flex flex-col sm:flex-row gap-3 justify-center">
          <button
            type="button"
            onClick={() => reset()}
            className="btn-primary text-xs py-3 px-6 shadow-md"
          >
            Réessayer le chargement
          </button>
          <Link
            href="/"
            className="btn-outline text-xs py-3 px-6"
          >
            Retour à l&apos;accueil
          </Link>
        </div>

        <p className="text-xs text-muted pt-6 border-t border-border/60">
          Si le problème persiste, écrivez-nous via notre{" "}
          <Link href="/contact" className="text-gold underline hover:text-gold-dark">
            formulaire de contact
          </Link>.
        </p>
      </div>
    </div>
  );
}
