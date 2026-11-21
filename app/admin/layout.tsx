import type { Metadata } from "next";
import Link from "next/link";
import { getAdminSession } from "@/lib/auth/admin";
import { shopConfig } from "@/lib/shop-config";
import AdminNavLinks from "./components/AdminNavLinks";
import LogoutButton from "./components/LogoutButton";

export const metadata: Metadata = {
  title: "Administration | Luxe Hair Paris",
  robots: {
    index: false,
    follow: false,
  },
};

// Admin routes are dynamic/authenticated and opted out of static prerendering validation
export const instant = false;

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAdminSession();

  // If unauthenticated (e.g. login page), render simple container
  if (!session) {
    return (
      <div className="min-h-screen bg-[#1C1917] text-[#FDFBF7] flex flex-col justify-center">
        {children}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#2C2623] flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-[#2C2623] text-[#FDFBF7] flex flex-col justify-between shrink-0 shadow-lg border-r border-[#44403C]">
        <div>
          {/* Logo / Shop Title */}
          <div className="p-6 border-b border-[#44403C]/60 flex items-center justify-between">
            <div>
              <Link
                href="/admin"
                className="font-heading text-xl font-bold text-[#C5A265] tracking-wide"
              >
                {shopConfig.name}
              </Link>
              <span className="block text-[11px] text-[#A8A29E] tracking-wider uppercase mt-0.5">
                Espace Gestion
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <AdminNavLinks mustChangePassword={session.mustChangePassword} />
        </div>

        {/* User profile & actions */}
        <div className="p-4 border-t border-[#44403C]/60 space-y-3 bg-[#241F1C]">
          <div className="px-2">
            <p className="text-xs text-[#A8A29E]">Connecté en tant que</p>
            <p className="text-sm font-semibold text-[#FDFBF7] truncate">
              {session.name || session.email}
            </p>
            {session.mustChangePassword && (
              <span className="inline-block mt-1 text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded font-medium">
                Mot de passe temporaire
              </span>
            )}
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#44403C]/40 px-2">
            <Link
              href="/"
              target="_blank"
              className="text-xs text-[#C5A265] hover:underline flex items-center gap-1"
            >
              <span>Voir la boutique</span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-3.5 h-3.5"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path d="M11 3a1 1 0 100 2h2.586l-6.293 6.293a1 1 0 101.414 1.414L15 6.414V9a1 1 0 102 0V4a1 1 0 00-1-1h-5z" />
                <path d="M5 5a2 2 0 00-2 2v8a2 2 0 002 2h8a2 2 0 002-2v-3a1 1 0 10-2 0v3H5V7h3a1 1 0 000-2H5z" />
              </svg>
            </Link>
            <LogoutButton />
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <header className="bg-white border-b border-[#ECE7DE] px-6 py-4 flex items-center justify-between md:hidden shadow-sm">
          <Link href="/admin" className="font-heading font-bold text-[#2C2623]">
            {shopConfig.name} Admin
          </Link>
          <LogoutButton />
        </header>
        <div className="p-6 md:p-10 max-w-7xl w-full mx-auto">{children}</div>
      </main>
    </div>
  );
}
