"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

const STORAGE_KEY = "luxe-hair-cookie-consent";

export interface CookieConsentState {
  necessary: boolean;
  analytics: boolean;
  marketing: boolean;
  updatedAt: string;
}

const DEFAULT_CONSENT: CookieConsentState = {
  necessary: true,
  analytics: false,
  marketing: false,
  updatedAt: "",
};

export default function CookieBanner() {
  const [mounted, setMounted] = useState(false);
  const [showBanner, setShowBanner] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [preferences, setPreferences] = useState<CookieConsentState>(DEFAULT_CONSENT);

  useEffect(() => {
    setMounted(true);
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      setShowBanner(true);
    } else {
      try {
        const parsed = JSON.parse(stored);
        setPreferences({ ...DEFAULT_CONSENT, ...parsed });
      } catch {
        setShowBanner(true);
      }
    }

    // Listen for custom event to reopen preferences from the footer link
    const handleOpenModal = () => {
      setShowModal(true);
      setShowBanner(false);
    };

    window.addEventListener("open-cookie-preferences", handleOpenModal);
    return () => {
      window.removeEventListener("open-cookie-preferences", handleOpenModal);
    };
  }, []);

  const saveConsent = (analytics: boolean, marketing: boolean) => {
    const consent: CookieConsentState = {
      necessary: true,
      analytics,
      marketing,
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(consent));
    setPreferences(consent);
    setShowBanner(false);
    setShowModal(false);
    window.dispatchEvent(new Event("storage"));
  };

  const acceptAll = () => saveConsent(true, true);
  const declineAll = () => saveConsent(false, false);
  const saveCustom = () => saveConsent(preferences.analytics, preferences.marketing);

  if (!mounted) return null;

  return (
    <>
      {/* 1. Main Cookie Banner */}
      {showBanner && (
        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Consentement aux cookies et respect de la vie privée"
          className="fixed bottom-0 left-0 right-0 z-50 p-4 sm:p-6"
        >
          <div className="max-w-4xl mx-auto bg-brown text-cream rounded-2xl shadow-2xl p-6 border border-gold/20 flex flex-col gap-5">
            <div className="space-y-2">
              <h3 className="font-heading text-lg font-bold text-gold">
                Respect de votre vie privée
              </h3>
              <p className="text-xs sm:text-sm text-cream/80 leading-relaxed">
                Nous utilisons des cookies nécessaires au fonctionnement sécurisé de notre boutique et à la gestion de votre panier. Avec votre accord, nous pouvons également utiliser des cookies optionnels pour mesurer l&apos;audience du site et personnaliser votre expérience.
                Consultez notre{" "}
                <Link
                  href="/politique-de-confidentialite"
                  className="text-gold underline hover:text-gold-light"
                >
                  politique de confidentialité
                </Link>{" "}
                pour en savoir plus.
              </p>
            </div>

            {/* 3 buttons of equal prominence */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-cream/10">
              <button
                type="button"
                onClick={acceptAll}
                className="w-full py-2.5 px-4 bg-gold hover:bg-gold-dark text-brown-dark font-semibold text-xs rounded-lg transition-colors text-center"
              >
                Tout accepter
              </button>
              <button
                type="button"
                onClick={declineAll}
                className="w-full py-2.5 px-4 bg-white/10 hover:bg-white/20 text-cream font-semibold text-xs rounded-lg border border-cream/20 transition-colors text-center"
              >
                Tout refuser
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowBanner(false);
                  setShowModal(true);
                }}
                className="w-full py-2.5 px-4 bg-transparent hover:bg-white/5 text-gold border border-gold/40 font-semibold text-xs rounded-lg transition-colors text-center"
              >
                Personnaliser
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* 2. Granular Preferences Modal */}
      {showModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cookie-modal-title"
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-white text-charcoal rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-border space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="border-b border-border pb-4 flex items-center justify-between">
              <div>
                <h3 id="cookie-modal-title" className="font-heading text-xl font-bold text-brown">
                  Gestion des préférences cookies
                </h3>
                <p className="text-xs text-muted mt-1">
                  Personnalisez l&apos;usage des traceurs selon vos préférences.
                </p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="text-muted hover:text-charcoal p-1 text-xl leading-none"
                aria-label="Fermer la fenêtre de personnalisation des cookies"
              >
                &times;
              </button>
            </div>

            <div className="space-y-4 text-xs">
              {/* Nécessaires */}
              <div className="p-4 bg-beige/30 rounded-xl border border-border flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-brown text-sm">Cookies nécessaires</span>
                    <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-100 text-emerald-800 font-semibold">
                      Toujours actifs
                    </span>
                  </div>
                  <p className="text-muted leading-relaxed">
                    Indispensables au fonctionnement du site, à la conservation de votre panier d&apos;achat, à la sécurité des transactions bancaires Stripe et à la détection de la fraude. Ils ne peuvent être désactivés.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={true}
                  disabled
                  className="mt-1 w-4 h-4 text-gold rounded cursor-not-allowed opacity-60"
                  aria-label="Cookies nécessaires (obligatoires)"
                />
              </div>

              {/* Mesure d'audience */}
              <div className="p-4 bg-white rounded-xl border border-border flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <span className="font-bold text-brown text-sm block">Mesure d&apos;audience (Analytique)</span>
                  <p className="text-muted leading-relaxed">
                    Permettent de mesurer la fréquentation et d&apos;analyser les parcours de navigation de manière totalement anonymisée pour améliorer les performances de notre boutique.
                  </p>
                </div>
                <input
                  type="checkbox"
                  id="cookie-analytics"
                  checked={preferences.analytics}
                  onChange={(e) =>
                    setPreferences((prev) => ({ ...prev, analytics: e.target.checked }))
                  }
                  className="mt-1 w-4 h-4 text-gold rounded border-border focus:ring-gold cursor-pointer"
                  aria-label="Autoriser les cookies de mesure d'audience"
                />
              </div>

              {/* Marketing */}
              <div className="p-4 bg-white rounded-xl border border-border flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <span className="font-bold text-brown text-sm block">Personnalisation &amp; Marketing</span>
                  <p className="text-muted leading-relaxed">
                    Permettent de vous suggérer des teintes et conseils d&apos;extensions adaptés à vos préférences lors de vos visites ultérieures.
                  </p>
                </div>
                <input
                  type="checkbox"
                  id="cookie-marketing"
                  checked={preferences.marketing}
                  onChange={(e) =>
                    setPreferences((prev) => ({ ...prev, marketing: e.target.checked }))
                  }
                  className="mt-1 w-4 h-4 text-gold rounded border-border focus:ring-gold cursor-pointer"
                  aria-label="Autoriser les cookies marketing et personnalisation"
                />
              </div>
            </div>

            {/* Actions */}
            <div className="pt-4 border-t border-border flex flex-col sm:flex-row gap-3 justify-end">
              <button
                type="button"
                onClick={declineAll}
                className="px-4 py-2 text-xs font-semibold bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-lg transition-colors"
              >
                Tout refuser
              </button>
              <button
                type="button"
                onClick={saveCustom}
                className="px-4 py-2 text-xs font-semibold bg-brown hover:bg-brown-light text-cream rounded-lg transition-colors"
              >
                Enregistrer mes choix
              </button>
              <button
                type="button"
                onClick={acceptAll}
                className="px-4 py-2 text-xs font-semibold bg-gold hover:bg-gold-dark text-brown-dark rounded-lg transition-colors"
              >
                Tout accepter
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
