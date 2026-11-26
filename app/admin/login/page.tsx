import Image from "next/image";
import Link from "next/link";
import LoginForm from "./LoginForm";
import { shopConfig } from "@/lib/shop-config";
import {
  HairStrandIcon,
  LockIcon,
  ShieldCheckIcon,
  SparkleIcon,
} from "@/components/ui/ShopIcons";

export const metadata = {
  title: "Connexion Administration",
  robots: { index: false, follow: false },
};

// Reads the `from` search param for post-login redirect: allow a blocking route
export const instant = false;

const reassurances = [
  {
    icon: ShieldCheckIcon,
    title: "Accès chiffré",
    text: "Session signée et stockée en cookie httpOnly.",
  },
  {
    icon: LockIcon,
    title: "Tentatives limitées",
    text: "Blocage temporaire après 5 essais infructueux.",
  },
  {
    icon: HairStrandIcon,
    title: "Gestion complète",
    text: "Commandes, stocks et fiches produits au même endroit.",
  },
];

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string }>;
}) {
  const resolvedParams = await searchParams;
  const callbackUrl = resolvedParams.from || "/admin";

  return (
    <div className="flex-1 w-full flex items-center justify-center bg-cream bg-dots px-4 py-10 md:py-16">
      <div className="w-full max-w-4xl grid md:grid-cols-[1.02fr_1fr] rounded-3xl overflow-hidden border border-border bg-surface shadow-[0_40px_80px_-48px_rgba(92,61,46,0.45)] animate-fade-up">
        {/* ── Brand panel ───────────────────────────────────────── */}
        <aside className="relative hidden md:flex flex-col justify-between overflow-hidden bg-brown p-10 text-cream">
          {/* Decorative glow + rings */}
          <div
            aria-hidden
            className="pointer-events-none absolute -top-24 -right-20 h-64 w-64 rounded-full bg-gold/20 blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-28 -left-24 h-72 w-72 rounded-full bg-rose/20 blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-1/2 h-[22rem] w-[22rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold/20 animate-spin-slow"
          />

          <div className="relative">
            <p className="text-[0.65rem] uppercase tracking-[0.28em] text-gold-light">
              Espace gestion
            </p>
            <p className="font-heading text-2xl font-bold tracking-wide mt-2">
              {shopConfig.name}
            </p>
          </div>

          <div className="relative my-8 flex justify-center">
            <div className="relative w-[72%] max-w-[13rem]">
              <div
                aria-hidden
                className="absolute -inset-2 rounded-t-[10rem] rounded-b-2xl border border-gold/40"
              />
              <div className="relative aspect-[3/4] overflow-hidden rounded-t-[10rem] rounded-b-xl bg-brown-light/40">
                <Image
                  src="/images/products/keratine-1.jpg"
                  alt="Extensions en cheveux naturels Luxe Hair Paris"
                  fill
                  sizes="220px"
                  className="object-cover"
                  priority
                />
                <div
                  aria-hidden
                  className="absolute inset-0 bg-gradient-to-t from-brown/60 via-transparent to-transparent"
                />
              </div>
            </div>
          </div>

          <ul className="relative space-y-4">
            {reassurances.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gold/30 bg-gold/10 text-gold-light">
                  <Icon className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-semibold tracking-wide text-cream">
                    {title}
                  </p>
                  <p className="text-[0.7rem] leading-relaxed text-cream/60">
                    {text}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </aside>

        {/* ── Form panel ────────────────────────────────────────── */}
        <section className="flex flex-col justify-center p-7 sm:p-10">
          <div className="md:hidden mb-8 text-center">
            <p className="font-heading text-2xl font-bold text-brown tracking-wide">
              {shopConfig.name}
            </p>
            <p className="mt-1 text-[0.68rem] uppercase tracking-[0.24em] text-gold-dark">
              Espace gestion
            </p>
          </div>

          <div className="mb-7">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-beige px-3 py-1 text-[0.62rem] uppercase tracking-[0.18em] text-gold-dark">
              <SparkleIcon className="h-3 w-3" />
              Connexion sécurisée
            </span>
            <h1 className="mt-4 font-heading text-2xl sm:text-[1.75rem] font-bold text-brown">
              Bienvenue
            </h1>
            <p className="mt-1.5 text-sm text-muted">
              Identifiez-vous pour accéder au tableau de bord.
            </p>
          </div>

          <LoginForm callbackUrl={callbackUrl} />

          <div className="mt-7 flex items-center gap-3">
            <span className="h-px flex-1 bg-border" />
            <span className="text-[0.6rem] uppercase tracking-[0.2em] text-muted">
              Réservé aux gestionnaires
            </span>
            <span className="h-px flex-1 bg-border" />
          </div>

          <Link
            href="/"
            className="mt-5 inline-flex items-center justify-center gap-2 text-xs font-medium text-gold-dark transition-colors hover:text-brown"
          >
            <span aria-hidden>&larr;</span>
            Retour à la boutique
          </Link>
        </section>
      </div>
    </div>
  );
}
