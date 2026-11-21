import { Suspense } from "react";
import LoginForm from "./LoginForm";
import { shopConfig } from "@/lib/shop-config";

export const metadata = {
  title: "Connexion Administration | Luxe Hair Paris",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string }>;
}) {
  const resolvedParams = await searchParams;
  const callbackUrl = resolvedParams.from || "/admin";

  return (
    <div className="flex-1 flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Brand header */}
        <div className="text-center mb-8">
          <h1 className="font-heading text-3xl font-bold text-[#C5A265] tracking-wide">
            {shopConfig.name}
          </h1>
          <p className="text-sm text-[#A8A29E] mt-1">
            Espace d&apos;administration sécurisé
          </p>
        </div>

        {/* Card */}
        <div className="bg-[#241F1C] border border-[#44403C] rounded-2xl p-8 shadow-2xl">
          <Suspense fallback={<div className="text-center text-sm text-[#A8A29E]">Chargement...</div>}>
            <LoginForm callbackUrl={callbackUrl} />
          </Suspense>
        </div>

        <p className="text-center text-xs text-[#78716C] mt-6">
          Accès strictement réservé aux gestionnaires autorisés.
        </p>
      </div>
    </div>
  );
}
