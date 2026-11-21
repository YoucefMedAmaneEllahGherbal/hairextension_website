import { requireAdminSession } from "@/lib/auth/admin";
import ChangePasswordForm from "./ChangePasswordForm";

export const metadata = {
  title: "Changer le mot de passe | Administration",
  robots: { index: false, follow: false },
};

export default async function ChangePasswordPage() {
  const session = await requireAdminSession({ allowMustChangePassword: true });

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div className="border-b border-[#ECE7DE] pb-4">
        <h1 className="font-heading text-2xl font-bold text-[#2C2623]">
          Sécurité & Mot de passe
        </h1>
        <p className="text-sm text-[#7A726D] mt-1">
          Mettez à jour vos identifiants d&apos;accès au panneau d&apos;administration.
        </p>
      </div>

      {session.mustChangePassword && (
        <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-lg">
          <div className="flex items-start gap-3">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-5 h-5 text-amber-600 shrink-0 mt-0.5"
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
            <div>
              <h3 className="text-sm font-semibold text-amber-800">
                Changement de mot de passe requis
              </h3>
              <p className="text-xs text-amber-700 mt-1">
                Vous êtes actuellement connecté avec le mot de passe initial de configuration.
                Pour des raisons de sécurité, veuillez définir un nouveau mot de passe personnel d&apos;au moins 12 caractères avant de continuer.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="card bg-white p-6 sm:p-8 rounded-xl shadow-sm border border-[#ECE7DE]">
        <ChangePasswordForm />
      </div>
    </div>
  );
}
