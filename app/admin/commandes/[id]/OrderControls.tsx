"use client";

import { useState, useTransition } from "react";
import { OrderStatus } from "@prisma/client";
import {
  updateStatusAction,
  toggleNeedsAttentionAction,
  resendCustomerEmailAction,
} from "./actions";

interface OrderControlsProps {
  orderId: string;
  orderNumber: string;
  currentStatus: OrderStatus;
  needsAttention: boolean;
  emailsSentAt: Date | string | null;
}

export default function OrderControls({
  orderId,
  currentStatus,
  needsAttention,
  emailsSentAt,
}: OrderControlsProps) {
  const [isPending, startTransition] = useTransition();
  const [showShipModal, setShowShipModal] = useState(false);
  const [carrier, setCarrier] = useState("Colissimo");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const handleSimpleStatusChange = (nextStatus: OrderStatus) => {
    if (!confirm(`Confirmer le passage au statut "${nextStatus}" ?`)) return;

    startTransition(async () => {
      const formData = new FormData();
      formData.set("nextStatus", nextStatus);
      const res = await updateStatusAction(orderId, formData);
      if (res?.error) {
        setFeedback({ type: "error", message: res.error });
      } else {
        setFeedback({ type: "success", message: `Statut mis à jour : ${nextStatus}` });
      }
    });
  };

  const handleShipSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const formData = new FormData();
      formData.set("nextStatus", OrderStatus.EXPEDIEE);
      formData.set("carrier", carrier);
      formData.set("trackingNumber", trackingNumber);
      const res = await updateStatusAction(orderId, formData);
      setShowShipModal(false);
      if (res?.error) {
        setFeedback({ type: "error", message: res.error });
      } else {
        setFeedback({
          type: "success",
          message: "Commande marquée comme expédiée ! Email envoyé au client.",
        });
      }
    });
  };

  const handleToggleAttention = () => {
    startTransition(async () => {
      await toggleNeedsAttentionAction(orderId, needsAttention);
      setFeedback({
        type: "success",
        message: needsAttention ? "Alerte attention résolue." : "Alerte attention activée.",
      });
    });
  };

  const handleResendEmail = () => {
    if (!confirm("Renvoyer l'email de confirmation de commande au client avec son reçu PDF ?")) return;

    startTransition(async () => {
      const res = await resendCustomerEmailAction(orderId);
      if (res?.error) {
        setFeedback({ type: "error", message: res.error });
      } else {
        setFeedback({
          type: "success",
          message: "Email de confirmation renvoyé avec succès au client.",
        });
      }
    });
  };

  return (
    <div className="space-y-4">
      {/* Feedback Alert */}
      {feedback && (
        <div
          className={`p-4 rounded-xl text-xs font-semibold flex items-center justify-between border ${
            feedback.type === "success"
              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
              : "bg-red-50 text-red-800 border-red-200"
          }`}
        >
          <span>{feedback.message}</span>
          <button
            onClick={() => setFeedback(null)}
            className="text-xs opacity-60 hover:opacity-100"
          >
            &times;
          </button>
        </div>
      )}

      {/* Warning banner: Customer Email not sent */}
      {!emailsSentAt && (
        <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
          <div className="flex items-start gap-3">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-5 h-5 text-amber-600 shrink-0 mt-0.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div>
              <p className="text-xs font-bold text-amber-900">
                Email client non envoyé (en attente)
              </p>
              <p className="text-[11px] text-amber-700 mt-0.5">
                Le client n&apos;a pas encore reçu son email de confirmation avec le reçu PDF attaché.
              </p>
            </div>
          </div>
          <button
            onClick={handleResendEmail}
            disabled={isPending}
            className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs rounded-lg transition-colors shadow-sm shrink-0 disabled:opacity-50"
          >
            {isPending ? "Envoi..." : "Renvoyer l'email au client"}
          </button>
        </div>
      )}

      {/* Warning banner: Needs Attention */}
      {needsAttention && (
        <div className="bg-red-50 border border-red-300 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
          <div className="flex items-start gap-3">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-5 h-5 text-red-600 shrink-0 mt-0.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div>
              <p className="text-xs font-bold text-red-900">
                Alerte de gestion requise
              </p>
              <p className="text-[11px] text-red-700 mt-0.5">
                Un ou plusieurs articles avaient un stock insuffisant lors du paiement, ou une anomalie a été signalée.
              </p>
            </div>
          </div>
          <button
            onClick={handleToggleAttention}
            disabled={isPending}
            className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white font-semibold text-xs rounded-lg transition-colors shadow-sm shrink-0 disabled:opacity-50"
          >
            {isPending ? "Mise à jour..." : "Résoudre l'alerte"}
          </button>
        </div>
      )}

      {/* Status Transition Action Bar */}
      <div className="bg-white p-5 rounded-2xl border border-[#ECE7DE] shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-wider text-[#7A726D] font-semibold block">
            Actions sur le statut
          </span>
          <p className="text-xs text-[#574F49] mt-0.5">
            Faites évoluer l&apos;état de traitement de la commande.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* PAYEE -> EN_PREPARATION */}
          {currentStatus === OrderStatus.PAYEE && (
            <button
              onClick={() => handleSimpleStatusChange(OrderStatus.EN_PREPARATION)}
              disabled={isPending}
              className="bg-amber-600 hover:bg-amber-700 text-white text-xs px-4 py-2 rounded-lg font-semibold transition-colors disabled:opacity-50"
            >
              Passer en préparation
            </button>
          )}

          {/* EN_PREPARATION -> EXPEDIEE */}
          {currentStatus === OrderStatus.EN_PREPARATION && (
            <button
              onClick={() => setShowShipModal(true)}
              disabled={isPending}
              className="bg-purple-600 hover:bg-purple-700 text-white text-xs px-4 py-2 rounded-lg font-semibold transition-colors disabled:opacity-50"
            >
              Expédier la commande &rarr;
            </button>
          )}

          {/* EXPEDIEE -> LIVREE */}
          {currentStatus === OrderStatus.EXPEDIEE && (
            <button
              onClick={() => handleSimpleStatusChange(OrderStatus.LIVREE)}
              disabled={isPending}
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs px-4 py-2 rounded-lg font-semibold transition-colors disabled:opacity-50"
            >
              Marquer comme livrée
            </button>
          )}

          {/* Can cancel if not delivered or cancelled */}
          {currentStatus !== OrderStatus.LIVREE &&
            currentStatus !== OrderStatus.ANNULEE && (
              <button
                onClick={() => handleSimpleStatusChange(OrderStatus.ANNULEE)}
                disabled={isPending}
                className="bg-stone-100 hover:bg-red-50 text-stone-700 hover:text-red-700 border border-stone-200 text-xs px-3 py-2 rounded-lg font-medium transition-colors disabled:opacity-50"
              >
                Annuler la commande
              </button>
            )}

          {/* Toggle attention flag */}
          <button
            onClick={handleToggleAttention}
            disabled={isPending}
            className="text-xs text-[#7A726D] hover:text-[#2C2623] px-2 py-1 font-medium underline"
          >
            {needsAttention ? "Enlever le drapeau attention" : "Marquer pour attention"}
          </button>
        </div>
      </div>

      {/* Modal for EXPEDIEE (Carrier & Tracking Number) */}
      {showShipModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#ECE7DE] space-y-4">
            <div>
              <h3 className="font-heading text-lg font-bold text-[#2C2623]">
                Expédier la commande
              </h3>
              <p className="text-xs text-[#7A726D] mt-1">
                Le client recevra automatiquement un email avec son lien de suivi.
              </p>
            </div>

            <form onSubmit={handleShipSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-[#574F49] mb-1">
                  Transporteur
                </label>
                <select
                  value={carrier}
                  onChange={(e) => setCarrier(e.target.value)}
                  className="w-full bg-[#FAF8F5] border border-[#ECE7DE] rounded-lg p-2.5 text-xs text-[#2C2623] focus:outline-none focus:border-[#C5A265]"
                >
                  <option value="Colissimo">Colissimo (La Poste)</option>
                  <option value="Chronopost">Chronopost</option>
                  <option value="Mondial Relay">Mondial Relay</option>
                  <option value="Autre">Autre transporteur</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-[#574F49] mb-1">
                  Numéro de suivi (optionnel)
                </label>
                <input
                  type="text"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  placeholder="Ex : 6A1234567890"
                  className="w-full bg-[#FAF8F5] border border-[#ECE7DE] rounded-lg p-2.5 text-xs text-[#2C2623] focus:outline-none focus:border-[#C5A265]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowShipModal(false)}
                  className="px-4 py-2 text-xs font-medium text-[#7A726D] hover:bg-[#FAF8F5] rounded-lg"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-4 py-2 text-xs font-semibold bg-purple-600 hover:bg-purple-700 text-white rounded-lg shadow-sm disabled:opacity-50"
                >
                  {isPending ? "Validation..." : "Confirmer l'expédition"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
