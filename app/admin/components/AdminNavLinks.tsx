"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function AdminNavLinks({
  mustChangePassword,
}: {
  mustChangePassword?: boolean;
}) {
  const pathname = usePathname();

  const links = [
    {
      href: "/admin",
      label: "Tableau de bord",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      ),
      exact: true,
    },
    {
      href: "/admin/finances",
      label: "Finances",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 20h18M7 20V11m5 9V5m5 15v-7" />
        </svg>
      ),
      exact: false,
    },
    {
      href: "/admin/commandes",
      label: "Commandes",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
        </svg>
      ),
      exact: false,
    },
    {
      href: "/admin/produits",
      label: "Catalogue & Produits",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
      ),
      exact: false,
    },
    {
      href: "/admin/changer-mot-de-passe",
      label: "Mot de passe",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
      ),
      exact: false,
      badge: mustChangePassword ? "Requis" : undefined,
    },
  ];

  return (
    <nav className="p-4 space-y-1" aria-label="Navigation administration">
      {links.map((link) => {
        const isActive = link.exact
          ? pathname === link.href
          : pathname === link.href || pathname.startsWith(`${link.href}/`);

        return (
          <Link
            key={link.href}
            href={link.href}
            className={`flex items-center justify-between px-3.5 py-3 rounded-lg text-[0.9rem] font-medium transition-colors ${
              isActive
                ? "bg-[#C5A265] text-[#1C1917] font-semibold shadow-sm"
                : "text-[#D6D3D1] hover:bg-[#3C3530] hover:text-white"
            }`}
          >
            <div className="flex items-center gap-3">
              <span className={isActive ? "text-[#1C1917]" : "text-[#A8A29E]"}>
                {link.icon}
              </span>
              <span>{link.label}</span>
            </div>
            {link.badge && (
              <span className="text-[10px] bg-red-500 text-white px-2 py-0.5 rounded-full font-bold">
                {link.badge}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
