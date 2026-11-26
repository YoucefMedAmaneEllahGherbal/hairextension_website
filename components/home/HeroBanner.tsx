import Link from "next/link";
import Image from "next/image";
import { SparkleIcon } from "@/components/ui/ShopIcons";

const highlights = [
  "Cheveux 100 % naturels Remy",
  "Pose en 5 minutes, sans coiffeur",
  "Teintes du noir naturel au blond platine",
];

export default function HeroBanner() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-cream via-beige to-beige-dark">
      {/* Animated decorative blobs */}
      <div
        className="absolute -top-24 -right-20 w-[28rem] h-[28rem] rounded-full bg-gold/15 blur-3xl pointer-events-none animate-blob"
        aria-hidden
      />
      <div
        className="absolute -bottom-28 -left-24 w-96 h-96 rounded-full bg-rose/25 blur-3xl pointer-events-none animate-blob [animation-delay:-7s]"
        aria-hidden
      />
      <div
        className="absolute top-1/2 left-1/3 w-64 h-64 rounded-full bg-gold-light/25 blur-3xl pointer-events-none animate-float-slow"
        aria-hidden
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 lg:py-28">
        <div className="grid lg:grid-cols-[1.05fr_1fr] gap-14 lg:gap-10 items-center">
          {/* Copy */}
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2.5 rounded-full bg-surface/80 border border-gold/30 px-3.5 py-1.5 text-[0.68rem] font-semibold tracking-[0.18em] uppercase text-gold-dark mb-6 animate-fade-up [animation-delay:80ms]">
              <span className="relative flex w-2 h-2">
                <span className="absolute inline-flex w-full h-full rounded-full bg-gold/60 animate-ping" aria-hidden />
                <span className="relative inline-flex w-2 h-2 rounded-full bg-gold" aria-hidden />
              </span>
              Cheveux naturels 100 % Remy
            </span>

            <h1 className="font-heading text-4xl sm:text-5xl lg:text-[3.6rem] font-bold text-brown leading-[1.08] mb-6 animate-fade-up [animation-delay:160ms]">
              Des extensions qui{" "}
              <span className="relative inline-block">
                <em className="not-italic text-gradient-gold">révèlent</em>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 200 12"
                  className="absolute -bottom-1 left-0 w-full h-2.5 text-gold/50"
                  fill="none"
                  aria-hidden
                >
                  <path d="M2 9C50 3 150 3 198 9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                </svg>
              </span>{" "}
              votre beauté
            </h1>

            <p className="text-lg text-muted leading-relaxed mb-8 max-w-lg animate-fade-up [animation-delay:240ms]">
              Clip-in, tape-in, micro-ring, kératine et perruques haut de gamme.
              Une qualité de salon, livrée chez vous — avec la livraison offerte
              dès 150&nbsp;€.
            </p>

            <ul className="space-y-2.5 mb-8 animate-fade-up [animation-delay:320ms]">
              {highlights.map((item) => (
                <li key={item} className="flex items-center gap-2.5 text-sm text-brown-light">
                  <span className="flex items-center justify-center w-5 h-5 rounded-full bg-gold/15 text-gold-dark shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3} aria-hidden>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                  {item}
                </li>
              ))}
            </ul>

            <div className="flex flex-col sm:flex-row gap-4 animate-fade-up [animation-delay:400ms]">
              <Link href="/produits" className="btn-primary text-base group">
                Découvrir la collection
                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
              <Link href="/produits?categorie=clip-in" className="btn-outline text-base">
                Extensions Clip-in
              </Link>
            </div>

            {/* Social proof */}
            <div className="flex items-center gap-4 mt-10 animate-fade-up [animation-delay:480ms]">
              <div className="flex -space-x-2.5">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="w-9 h-9 rounded-full border-2 border-cream bg-beige-dark flex items-center justify-center text-xs font-bold text-brown-light shadow-sm"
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
                <p className="text-xs text-muted mt-0.5">
                  <strong className="text-brown font-semibold">4,9/5</strong> – +800 clientes satisfaites
                </p>
              </div>
            </div>
          </div>

          {/* Visual */}
          <div className="relative mx-auto w-full max-w-md lg:max-w-none animate-fade-in [animation-delay:200ms]">
            {/* Rotating outline ring */}
            <div
              className="absolute -inset-6 rounded-[14rem_14rem_2rem_2rem] border border-dashed border-gold/40 animate-spin-slow pointer-events-none hidden sm:block"
              aria-hidden
            />

            <div className="relative gold-frame p-[3px] rounded-[13rem_13rem_1.5rem_1.5rem] shadow-[0_40px_80px_-40px_rgba(92,61,46,0.55)]">
              <div className="relative overflow-hidden rounded-[12.8rem_12.8rem_1.35rem_1.35rem] bg-beige aspect-[4/5]">
                <Image
                  src="/images/products/keratine-1.jpg"
                  alt="Extensions de cheveux naturels Luxe Hair Paris"
                  fill
                  priority
                  sizes="(max-width: 1024px) 90vw, 45vw"
                  className="object-cover transition-transform duration-[1200ms] ease-out hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-brown/25 via-transparent to-transparent pointer-events-none" aria-hidden />

                {/* Quality seal */}
                <div className="absolute top-5 left-1/2 -translate-x-1/2 flex items-center gap-2 rounded-full bg-surface/90 backdrop-blur-md border border-gold/40 px-4 py-2 shadow-sm">
                  <SparkleIcon className="w-4 h-4 text-gold" />
                  <span className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-brown">
                    Qualité salon
                  </span>
                </div>
              </div>
            </div>

            {/* Floating card – free shipping */}
            <div className="absolute -left-2 sm:-left-8 bottom-10 animate-float">
              <div className="flex items-center gap-3 rounded-2xl bg-surface/95 backdrop-blur border border-border px-4 py-3 shadow-[0_18px_40px_-22px_rgba(92,61,46,0.55)]">
                <span className="flex items-center justify-center w-9 h-9 rounded-full bg-gold/15 text-gold-dark" aria-hidden>
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                  </svg>
                </span>
                <div>
                  <p className="text-xs font-semibold text-brown leading-tight">Livraison offerte</p>
                  <p className="text-[0.68rem] text-muted">dès 150 € d&apos;achat</p>
                </div>
              </div>
            </div>

            {/* Floating card – rating */}
            <div className="absolute -right-2 sm:-right-6 top-16 animate-float-slow [animation-delay:-3s]">
              <div className="rounded-2xl bg-brown/95 backdrop-blur px-4 py-3 text-cream shadow-[0_18px_40px_-22px_rgba(92,61,46,0.7)]">
                <p className="font-heading text-2xl font-bold leading-none">4,9<span className="text-sm text-cream/60">/5</span></p>
                <p className="text-[0.62rem] uppercase tracking-[0.14em] text-cream/60 mt-1">+800 avis</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
