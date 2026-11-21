"use client";

import { useActionState } from "react";
import { changePasswordAction } from "./actions";

export default function ChangePasswordForm() {
  const [state, formAction, isPending] = useActionState(
    changePasswordAction,
    null
  );

  return (
    <form action={formAction} className="space-y-5">
      {state?.error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg flex items-center gap-2">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-5 h-5 shrink-0 text-red-500"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
          <span>{state.error}</span>
        </div>
      )}

      <div>
        <label
          htmlFor="currentPassword"
          className="block text-xs uppercase tracking-wider font-semibold text-[#574F49] mb-1.5"
        >
          Mot de passe actuel
        </label>
        <input
          id="currentPassword"
          name="currentPassword"
          type="password"
          required
          autoComplete="current-password"
          placeholder="••••••••••••"
          className="w-full bg-[#FAF8F5] border border-[#ECE7DE] text-[#2C2623] px-3.5 py-2.5 rounded-lg text-sm focus:outline-none focus:border-[#C5A265] focus:bg-white transition-colors"
        />
      </div>

      <div>
        <label
          htmlFor="newPassword"
          className="block text-xs uppercase tracking-wider font-semibold text-[#574F49] mb-1.5"
        >
          Nouveau mot de passe (12 caractères min.)
        </label>
        <input
          id="newPassword"
          name="newPassword"
          type="password"
          required
          minLength={12}
          autoComplete="new-password"
          placeholder="••••••••••••"
          className="w-full bg-[#FAF8F5] border border-[#ECE7DE] text-[#2C2623] px-3.5 py-2.5 rounded-lg text-sm focus:outline-none focus:border-[#C5A265] focus:bg-white transition-colors"
        />
      </div>

      <div>
        <label
          htmlFor="confirmPassword"
          className="block text-xs uppercase tracking-wider font-semibold text-[#574F49] mb-1.5"
        >
          Confirmer le nouveau mot de passe
        </label>
        <input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          required
          minLength={12}
          autoComplete="new-password"
          placeholder="••••••••••••"
          className="w-full bg-[#FAF8F5] border border-[#ECE7DE] text-[#2C2623] px-3.5 py-2.5 rounded-lg text-sm focus:outline-none focus:border-[#C5A265] focus:bg-white transition-colors"
        />
      </div>

      <div className="pt-2">
        <button
          type="submit"
          disabled={isPending}
          className="w-full sm:w-auto bg-[#C5A265] hover:bg-[#B38F52] text-[#1C1917] font-semibold py-2.5 px-6 rounded-lg text-sm transition-colors shadow-sm disabled:opacity-50"
        >
          {isPending ? "Modification en cours..." : "Enregistrer le mot de passe"}
        </button>
      </div>
    </form>
  );
}
