"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import CartIcon from "@/components/cart/CartIcon";
import { SparkleIcon } from "@/components/ui/ShopIcons";

const navLinks = [
  { href: "/produits", label: "Catalogue" },
  { href: "/produits?categorie=clip-in", label: "Clip-in" },
  { href: "/produits?categorie=perruques", label: "Perruques" },
  { href: "/contact", label: "Contact" },
];

const promos = [
  "Livraison offerte dès 150 € en France",
  "−10 % sur votre 1ʳᵉ commande avec le code LUXE10",
  "Paiement en 3× sans frais",
  "Retours gratuits sous 14 jours",
];

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  const [prevPathname, setPrevPathname] = useState(pathname);
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setMenuOpen(false);
  }

  // Add shadow on scroll
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      {/* Announcement bar */}
      <div className="bg-brown text-cream overflow-hidden" aria-label="Promotions en cours">
        <div className="marquee-track py-2">
          {[0, 1].map((copy) => (
            <div
              key={copy}
              className="flex items-center gap-10 pr-10 shrink-0"
              aria-hidden={copy === 1 ? true : undefined}
            >
              {promos.map((promo) => (
                <span
                  key={promo}
                  className="flex items-center gap-2.5 text-[0.68rem] uppercase tracking-[0.18em] whitespace-nowrap"
                >
                  <SparkleIcon className="w-3 h-3 text-gold shrink-0" />
                  {promo}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <header
        className={`sticky top-0 z-50 border-b transition-all duration-300 ${
          scrolled
            ? "bg-cream/90 backdrop-blur-md border-border shadow-[0_8px_30px_-18px_rgba(92,61,46,0.45)]"
            : "bg-cream border-transparent shadow-none"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            className={`flex items-center justify-between transition-all duration-300 ${
              scrolled ? "h-16 md:h-[4.5rem]" : "h-16 md:h-20"
            }`}
          >
            {/* Logo */}
            <Link
              href="/"
              className="flex flex-col leading-tight group"
              aria-label="Luxe Hair Paris – Accueil"
            >
              <span className="font-heading text-xl md:text-2xl font-bold text-brown tracking-wide group-hover:text-gold transition-colors">
                Luxe Hair
              </span>
              <span className="text-xs text-muted tracking-[0.2em] uppercase">
                Paris
              </span>
            </Link>

            {/* Desktop navigation */}
            <nav className="hidden md:flex items-center gap-7" aria-label="Navigation principale">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative text-sm font-medium transition-colors hover:text-gold after:absolute after:-bottom-1.5 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-gold after:transition-transform after:duration-300 hover:after:scale-x-100 ${
                    pathname === link.href ? "text-gold after:scale-x-100" : "text-charcoal"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Right actions */}
            <div className="flex items-center gap-3">
              <Link
                href="/produits"
                className="hidden lg:inline-flex btn-primary !px-5 !py-2.5 !text-[0.8rem]"
              >
                Boutique
              </Link>

              <CartIcon />

              {/* Mobile menu toggle */}
              <button
                className="md:hidden p-2 rounded-lg text-charcoal hover:bg-beige transition-colors"
                onClick={() => setMenuOpen(!menuOpen)}
                aria-expanded={menuOpen}
                aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
              >
                <span className="sr-only">{menuOpen ? "Fermer" : "Menu"}</span>
                {menuOpen ? (
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile drawer */}
        {menuOpen && (
          <div className="md:hidden border-t border-border bg-cream animate-fade-up" role="dialog" aria-modal="true" aria-label="Menu mobile">
            <nav className="flex flex-col py-4 px-4 gap-1" aria-label="Navigation mobile">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                    pathname === link.href
                      ? "bg-beige text-gold"
                      : "text-charcoal hover:bg-beige hover:text-gold"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              <Link href="/produits" className="btn-primary mt-2 text-sm">
                Voir la boutique
              </Link>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
