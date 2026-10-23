import Link from "next/link";

export default function HeroBanner() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-cream via-beige to-beige-dark">
      {/* Decorative circles */}
      <div className="absolute -top-20 -right-20 w-96 h-96 rounded-full bg-gold/10 blur-3xl pointer-events-none" aria-hidden />
      <div className="absolute -bottom-20 -left-20 w-80 h-80 rounded-full bg-rose/20 blur-3xl pointer-events-none" aria-hidden />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32 lg:py-40">
        <div className="max-w-2xl">
          {/* Tag */}
          <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-widest uppercase text-gold mb-6">
            <span className="w-8 h-px bg-gold" aria-hidden />
            Cheveux naturels 100 % Remy
          </span>

          {/* Headline */}
          <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold text-brown leading-tight mb-6">
            Des extensions qui{" "}
            <em className="not-italic text-gold">révèlent</em> votre beauté
          </h1>

          {/* Subheadline */}
          <p className="text-lg text-muted leading-relaxed mb-8 max-w-xl">
            Extensions clip-in, tape-in, micro-ring, kératine et perruques haut de gamme. 
            Livraison offerte dès 150&nbsp;€ d&apos;achat.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-4">
            <Link href="/produits" className="btn-primary text-base">
              Découvrir la collection
            </Link>
            <Link href="/produits?categorie=clip-in" className="btn-outline text-base">
              Extensions Clip-in
            </Link>
          </div>

          {/* Social proof */}
          <div className="flex items-center gap-4 mt-10">
            <div className="flex -space-x-2">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="w-9 h-9 rounded-full border-2 border-cream bg-beige-dark flex items-center justify-center text-xs font-bold text-brown-light"
                  aria-hidden
                >
                  {String.fromCharCode(64 + i)}
                </div>
              ))}
            </div>
            <div>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((i) => (
                  <svg key={i} xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gold fill-current" viewBox="0 0 20 20" aria-hidden>
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <p className="text-xs text-muted">4,9/5 – +800 clientes satisfaites</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
