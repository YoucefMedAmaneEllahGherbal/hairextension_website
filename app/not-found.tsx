import Link from "next/link";

export const metadata = {
  title: "Page non trouvée (404) | Luxe Hair Paris",
  description: "La page que vous recherchez semble introuvable ou a été déplacée.",
};

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full text-center space-y-6">
        <span className="text-xs font-bold tracking-widest uppercase text-gold">
          Erreur 404
        </span>
        <h1 className="font-heading text-4xl sm:text-5xl font-bold text-brown">
          Page introuvable
        </h1>
        <p className="text-sm text-charcoal/80 leading-relaxed">
          La page que vous tentez d&apos;afficher n&apos;existe pas, a été déplacée ou est temporairement inaccessible.
        </p>

        <div className="pt-4 flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/produits"
            className="btn-primary text-xs py-3 px-6 shadow-md"
          >
            Découvrir notre catalogue
          </Link>
          <Link
            href="/"
            className="btn-outline text-xs py-3 px-6"
          >
            Retour à l&apos;accueil
          </Link>
        </div>

        <p className="text-xs text-muted pt-6 border-t border-border/60">
          Besoin d&apos;aide ?{" "}
          <Link href="/contact" className="text-gold underline hover:text-gold-dark">
            Contactez notre service client
          </Link>.
        </p>
      </div>
    </div>
  );
}
