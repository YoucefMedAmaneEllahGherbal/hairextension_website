"use client";

import { useActionState } from "react";
import { submitContactAction } from "./actions";

export default function ContactForm() {
  const [state, formAction, isPending] = useActionState(submitContactAction, null);

  return (
    <form action={formAction} className="space-y-4">
      {state?.error && (
        <div
          role="alert"
          aria-live="assertive"
          className="p-4 bg-rose-50 border border-rose-200 text-rose-dark rounded-xl text-xs font-semibold flex items-center gap-2"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span>{state.error}</span>
        </div>
      )}

      {state?.success && (
        <div
          role="status"
          aria-live="polite"
          className="p-5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-sm font-medium flex items-start gap-3 shadow-sm"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          <p>{state.message}</p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="name" className="block text-xs font-semibold uppercase text-charcoal mb-1">
            Nom &amp; Prénom <span className="text-rose-dark">*</span>
          </label>
          <input
            type="text"
            id="name"
            name="name"
            required
            autoComplete="name"
            placeholder="Ex : Sophie Martin"
            className="w-full bg-cream/40 border border-border rounded-lg px-3.5 py-2.5 text-sm text-charcoal focus:outline-none focus:border-gold focus:bg-white transition-colors"
          />
        </div>

        <div>
          <label htmlFor="email" className="block text-xs font-semibold uppercase text-charcoal mb-1">
            Adresse email <span className="text-rose-dark">*</span>
          </label>
          <input
            type="email"
            id="email"
            name="email"
            required
            autoComplete="email"
            placeholder="sophie@exemple.fr"
            className="w-full bg-cream/40 border border-border rounded-lg px-3.5 py-2.5 text-sm text-charcoal focus:outline-none focus:border-gold focus:bg-white transition-colors"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="phone" className="block text-xs font-semibold uppercase text-charcoal mb-1">
            Téléphone <span className="text-xs text-muted font-normal">(Optionnel)</span>
          </label>
          <input
            type="tel"
            id="phone"
            name="phone"
            autoComplete="tel"
            placeholder="06 12 34 56 78"
            className="w-full bg-cream/40 border border-border rounded-lg px-3.5 py-2.5 text-sm text-charcoal focus:outline-none focus:border-gold focus:bg-white transition-colors"
          />
        </div>

        <div>
          <label htmlFor="subject" className="block text-xs font-semibold uppercase text-charcoal mb-1">
            Objet de votre message <span className="text-rose-dark">*</span>
          </label>
          <input
            type="text"
            id="subject"
            name="subject"
            required
            placeholder="Conseil nuance, suivi de commande..."
            className="w-full bg-cream/40 border border-border rounded-lg px-3.5 py-2.5 text-sm text-charcoal focus:outline-none focus:border-gold focus:bg-white transition-colors"
          />
        </div>
      </div>

      <div>
        <label htmlFor="message" className="block text-xs font-semibold uppercase text-charcoal mb-1">
          Votre message <span className="text-rose-dark">*</span>
        </label>
        <textarea
          id="message"
          name="message"
          required
          rows={5}
          placeholder="Détaillez votre demande ici afin que notre équipe puisse vous répondre au mieux..."
          className="w-full bg-cream/40 border border-border rounded-lg p-3 text-sm text-charcoal focus:outline-none focus:border-gold focus:bg-white transition-colors resize-y"
        />
      </div>

      <div className="pt-2">
        <button
          type="submit"
          disabled={isPending}
          className="btn-primary text-sm px-8 py-3 w-full sm:w-auto shadow-md disabled:opacity-50"
        >
          {isPending ? "Envoi de votre message..." : "Envoyer mon message"}
        </button>
      </div>
    </form>
  );
}
