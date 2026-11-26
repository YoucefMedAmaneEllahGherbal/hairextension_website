import Link from "next/link";
import Reveal from "@/components/ui/Reveal";

export default function PromoBanner() {
  return (
    <section className="py-4" aria-labelledby="promo-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl bg-brown text-cream">
            {/* Decorative glow */}
            <div className="absolute -top-24 -right-16 w-72 h-72 rounded-full bg-gold/25 blur-3xl pointer-events-none animate-blob" aria-hidden />
            <div className="absolute -bottom-28 left-1/4 w-64 h-64 rounded-full bg-rose/20 blur-3xl pointer-events-none animate-float-slow" aria-hidden />

            <div className="relative flex flex-col md:flex-row items-center justify-between gap-8 px-6 sm:px-10 py-10 md:py-12">
              <div className="max-w-xl text-center md:text-left">
                <span className="inline-flex items-center gap-2 text-[0.65rem] font-bold uppercase tracking-[0.2em] text-gold">
                  <span className="w-6 h-px bg-gold" aria-hidden />
                  Offre de bienvenue
                </span>
                <h2
                  id="promo-heading"
                  className="font-heading text-2xl sm:text-3xl font-bold mt-2 leading-tight"
                >
                  −10 % sur votre première commande
                </h2>
                <p className="text-sm text-cream/70 mt-2 leading-relaxed">
                  Utilisez le code <strong className="text-gold font-semibold">LUXE10</strong> au
                  moment du paiement. Cumulable avec la livraison offerte dès 150&nbsp;€.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-4 shrink-0">
                <div className="relative rounded-xl border border-dashed border-gold/60 bg-cream/5 px-6 py-3 text-center">
                  <span className="block text-[0.6rem] uppercase tracking-[0.2em] text-cream/50">
                    Votre code
                  </span>
                  <span className="font-heading text-xl font-bold tracking-[0.15em] text-gold">
                    LUXE10
                  </span>
                </div>
                <Link href="/produits" className="btn-primary text-sm group">
                  Profiter de l&apos;offre
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
