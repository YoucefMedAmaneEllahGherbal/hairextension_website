"use client";

import { useTransition } from "react";
import Link from "next/link";
import { toggleProductActiveAction, deleteProductAction } from "./actions";

interface ProductRowActionsProps {
  productId: string;
  productName: string;
  isActive: boolean;
  isArchived: boolean;
}

export default function ProductRowActions({
  productId,
  productName,
  isActive,
  isArchived,
}: ProductRowActionsProps) {
  const [isPending, startTransition] = useTransition();

  const handleToggle = () => {
    startTransition(async () => {
      await toggleProductActiveAction(productId);
    });
  };

  const handleDelete = () => {
    const promptMsg = isArchived
      ? `Supprimer définitivement ${productName} ?`
      : `Supprimer ${productName} ? (S'il est présent dans des commandes, il sera archivé automatiquement)`;

    if (!confirm(promptMsg)) return;

    startTransition(async () => {
      const res = await deleteProductAction(productId);
      if (res?.message) {
        alert(res.message);
      }
    });
  };

  return (
    <div className="flex items-center justify-end gap-2 text-xs">
      {/* Active toggle */}
      {!isArchived && (
        <button
          onClick={handleToggle}
          disabled={isPending}
          className={`px-2.5 py-1 rounded-full font-semibold border transition-colors ${
            isActive
              ? "bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100"
              : "bg-stone-100 text-stone-600 border-stone-200 hover:bg-stone-200"
          }`}
          title={isActive ? "Cliquez pour désactiver" : "Cliquez pour activer"}
        >
          {isActive ? "Actif" : "Inactif"}
        </button>
      )}

      {/* Edit link */}
      <Link
        href={`/admin/produits/${productId}`}
        className="px-2.5 py-1 bg-[#FAF8F5] hover:bg-[#F2ECE4] border border-[#ECE7DE] text-[#2C2623] rounded font-medium transition-colors"
      >
        Modifier
      </Link>

      {/* Delete button */}
      <button
        onClick={handleDelete}
        disabled={isPending}
        className="px-2.5 py-1 text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200 rounded font-medium transition-colors disabled:opacity-50"
      >
        Supprimer
      </button>
    </div>
  );
}
