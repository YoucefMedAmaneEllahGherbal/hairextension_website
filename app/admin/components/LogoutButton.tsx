"use client";

import { useTransition } from "react";
import { logoutAdminAction } from "../login/actions";

export default function LogoutButton() {
  const [isPending, startTransition] = useTransition();

  const handleLogout = () => {
    startTransition(async () => {
      await logoutAdminAction();
    });
  };

  return (
    <button
      onClick={handleLogout}
      disabled={isPending}
      className="text-xs text-[#A8A29E] hover:text-red-400 transition-colors flex items-center gap-1.5 py-1 px-2 rounded hover:bg-white/5"
      title="Se déconnecter"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="w-4 h-4"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
        />
      </svg>
      <span>{isPending ? "Déconnexion..." : "Déconnexion"}</span>
    </button>
  );
}
