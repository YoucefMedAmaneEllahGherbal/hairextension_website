"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";

const STORAGE_KEY = "luxe-hair-cookie-consent";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

function getSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(STORAGE_KEY) !== null;
}

function getServerSnapshot(): boolean {
  return true; // hide during SSR to avoid hydration mismatch
}

export default function CookieBanner() {
  const hasConsented = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const accept = () => {
    localStorage.setItem(STORAGE_KEY, "accepted");
    window.dispatchEvent(new Event("storage"));
  };

  const decline = () => {
    localStorage.setItem(STORAGE_KEY, "declined");
    window.dispatchEvent(new Event("storage"));
  };

  if (hasConsented) return null;

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label="Consentement aux cookies"
      className="fixed bottom-0 left-0 right-0 z-50 p-4 sm:p-6"
    >
      <div className="max-w-4xl mx-auto bg-brown text-cream rounded-xl shadow-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="flex-1 text-sm text-cream/80 leading-relaxed">
          <p>
            <span className="font-semibold text-cream">🍪 Cookies.</span>{" "}
            Nous utilisons des cookies pour améliorer votre expérience et analyser notre trafic.
            En poursuivant votre navigation, vous acceptez notre{" "}
            <Link
              href="/cookies"
              className="underline text-gold hover:text-gold-dark transition-colors"
            >
              politique de cookies
            </Link>
            .
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={decline}
            className="text-sm text-cream/60 hover:text-cream underline transition-colors cursor-pointer"
          >
            Refuser
          </button>
          <button
            onClick={accept}
            className="btn-primary text-sm px-5 py-2 cursor-pointer"
          >
            Accepter
          </button>
        </div>
      </div>
    </div>
  );
}
