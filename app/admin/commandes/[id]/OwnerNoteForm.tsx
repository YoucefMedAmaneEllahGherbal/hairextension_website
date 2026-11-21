"use client";

import { useActionState } from "react";
import { saveOwnerNoteAction } from "./actions";

export default function OwnerNoteForm({
  orderId,
  initialNote,
}: {
  orderId: string;
  initialNote: string | null;
}) {
  const saveAction = saveOwnerNoteAction.bind(null, orderId);
  const [state, formAction, isPending] = useActionState(saveAction, null);

  return (
    <form action={formAction} className="space-y-3">
      {state?.success && (
        <p className="text-xs text-emerald-600 font-medium">
          Note interne enregistrée avec succès.
        </p>
      )}
      <textarea
        name="ownerNote"
        defaultValue={initialNote || ""}
        placeholder="Ajoutez une note interne visible uniquement par l'administrateur (ex: instructions pour la confection, détails de contact)..."
        rows={3}
        className="w-full bg-[#FAF8F5] border border-[#ECE7DE] rounded-xl p-3 text-xs text-[#2C2623] focus:outline-none focus:border-[#C5A265] focus:bg-white resize-y"
      />
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isPending}
          className="text-xs bg-[#2C2623] hover:bg-[#3C3530] text-white font-semibold px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
        >
          {isPending ? "Enregistrement..." : "Enregistrer la note"}
        </button>
      </div>
    </form>
  );
}
