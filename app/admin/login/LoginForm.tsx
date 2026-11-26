"use client";

import { useActionState, useState } from "react";
import { loginAdminAction } from "./actions";
import {
  AlertIcon,
  EyeIcon,
  EyeOffIcon,
  LockIcon,
} from "@/components/ui/ShopIcons";

const inputClasses =
  "w-full rounded-xl border border-border bg-cream px-4 py-3 text-sm text-charcoal placeholder:text-muted/60 transition-all focus:border-gold focus:bg-white focus:outline-none focus:ring-4 focus:ring-gold/15";

export default function LoginForm({ callbackUrl }: { callbackUrl: string }) {
  const [state, formAction, isPending] = useActionState(loginAdminAction, null);
  const [showPassword, setShowPassword] = useState(false);
  const [capsLock, setCapsLock] = useState(false);

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="callbackUrl" value={callbackUrl} />

      {state?.error && (
        <div
          role="alert"
          aria-live="polite"
          className="flex items-start gap-2.5 rounded-xl border border-rose-dark/40 bg-rose/15 px-4 py-3 text-sm text-brown animate-fade-in"
        >
          <AlertIcon className="mt-0.5 h-4 w-4 shrink-0 text-rose-dark" />
          <span>{state.error}</span>
        </div>
      )}

      <div>
        <label
          htmlFor="email"
          className="mb-2 block text-[0.68rem] uppercase tracking-[0.16em] font-semibold text-muted"
        >
          Adresse email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoFocus
          autoComplete="username"
          placeholder="vous@boutique.fr"
          className={inputClasses}
        />
      </div>

      <div>
        <label
          htmlFor="password"
          className="mb-2 block text-[0.68rem] uppercase tracking-[0.16em] font-semibold text-muted"
        >
          Mot de passe
        </label>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="current-password"
            placeholder="Votre mot de passe"
            aria-describedby={capsLock ? "caps-lock-hint" : undefined}
            onKeyUp={(e) => setCapsLock(e.getModifierState("CapsLock"))}
            onKeyDown={(e) => setCapsLock(e.getModifierState("CapsLock"))}
            onBlur={() => setCapsLock(false)}
            className={`${inputClasses} pr-12`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
            aria-pressed={showPassword}
            className="absolute inset-y-0 right-1.5 my-auto flex h-8 w-9 items-center justify-center rounded-lg text-muted transition-colors hover:bg-beige hover:text-gold-dark"
          >
            {showPassword ? (
              <EyeOffIcon className="h-4.5 w-4.5" />
            ) : (
              <EyeIcon className="h-4.5 w-4.5" />
            )}
          </button>
        </div>
        {capsLock && (
          <p
            id="caps-lock-hint"
            aria-live="polite"
            className="mt-2 flex items-center gap-1.5 text-[0.7rem] text-gold-dark"
          >
            <AlertIcon className="h-3.5 w-3.5" />
            Verr. Maj. est activé.
          </p>
        )}
      </div>

      <button type="submit" disabled={isPending} className="btn-primary w-full !py-3">
        {isPending ? (
          <>
            <svg
              className="h-4 w-4 animate-spin"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              aria-hidden
            >
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            <span>Vérification...</span>
          </>
        ) : (
          <>
            <LockIcon className="h-4 w-4" />
            <span>Se connecter</span>
          </>
        )}
      </button>
    </form>
  );
}
