"use client";

import { useState } from "react";
import { ReturnIcon, TruckIcon } from "@/components/ui/ShopIcons";

interface ProductTabsProps {
  description: string;
}

export default function ProductTabs({ description }: ProductTabsProps) {
  const [activeTab, setActiveTab] = useState<"description" | "care" | "shipping">("description");

  return (
    <div className="card bg-surface overflow-hidden mt-12">
      {/* Tabs navigation */}
      <div className="flex border-b border-border bg-beige/30" role="tablist">
        <button
          onClick={() => setActiveTab("description")}
          role="tab"
          aria-selected={activeTab === "description"}
          className={`flex-1 py-4 px-6 text-sm font-bold text-center border-b-2 transition-all cursor-pointer ${
            activeTab === "description"
              ? "border-gold text-brown bg-surface"
              : "border-transparent text-muted hover:text-brown hover:bg-beige/50"
          }`}
        >
          Description & Caractéristiques
        </button>
        <button
          onClick={() => setActiveTab("care")}
          role="tab"
          aria-selected={activeTab === "care"}
          className={`flex-1 py-4 px-6 text-sm font-bold text-center border-b-2 transition-all cursor-pointer ${
            activeTab === "care"
              ? "border-gold text-brown bg-surface"
              : "border-transparent text-muted hover:text-brown hover:bg-beige/50"
          }`}
        >
          Conseils d&apos;entretien
        </button>
        <button
          onClick={() => setActiveTab("shipping")}
          role="tab"
          aria-selected={activeTab === "shipping"}
          className={`flex-1 py-4 px-6 text-sm font-bold text-center border-b-2 transition-all cursor-pointer ${
            activeTab === "shipping"
              ? "border-gold text-brown bg-surface"
              : "border-transparent text-muted hover:text-brown hover:bg-beige/50"
          }`}
        >
          Livraison & Retours
        </button>
      </div>

      {/* Tab panel contents */}
      <div className="p-6 md:p-8">
        {activeTab === "description" && (
          <div className="space-y-4 text-sm text-charcoal/80 leading-relaxed">
            <p className="text-base font-medium text-brown leading-relaxed">
              {description}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-border">
              <div className="space-y-2">
                <h4 className="font-bold text-brown text-xs uppercase tracking-wider">
                  Qualité de cheveux
                </h4>
                <p className="text-xs text-muted">
                  100 % cheveux naturels humains Remy certifiés. Cuticules orientées dans le même sens pour éviter les nœuds et garantir douceur et souplesse.
                </p>
              </div>
              <div className="space-y-2">
                <h4 className="font-bold text-brown text-xs uppercase tracking-wider">
                  Coiffage & Chaleur
                </h4>
                <p className="text-xs text-muted">
                  Supporte le fer à lisser, à boucler et le brushing jusqu&apos;à 180°C avec protecteur thermique. Peut être coloré (teintes plus foncées recommandées).
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === "care" && (
          <div className="space-y-4 text-sm text-charcoal/80 leading-relaxed">
            <h4 className="font-heading text-lg font-bold text-brown">
              Pour prolonger l&apos;éclat et la durée de vie de vos extensions
            </h4>
            <ul className="list-disc list-inside space-y-2 text-xs md:text-sm text-muted">
              <li>
                <strong className="text-charcoal font-semibold">Lavage délicat :</strong> Utilisez un shampoing sans sulfate ni paraben et de l&apos;eau tiède. Ne frottez pas vigoureusement.
              </li>
              <li>
                <strong className="text-charcoal font-semibold">Hydratation régulière :</strong> Appliquez un masque nourrissant ou une huile d&apos;argan sur les longueurs et pointes, en évitant les points de fixation.
              </li>
              <li>
                <strong className="text-charcoal font-semibold">Démêlage :</strong> Brossez toujours vos mèches du bas vers le haut à l&apos;aide d&apos;une brosse spéciale extensions à poils souples.
              </li>
              <li>
                <strong className="text-charcoal font-semibold">Nuit & repos :</strong> Attachez vos cheveux en tresse lâche avant de dormir pour éviter les frottements et la formation de nœuds.
              </li>
            </ul>
          </div>
        )}

        {activeTab === "shipping" && (
          <div className="space-y-4 text-sm text-charcoal/80 leading-relaxed">
            <h4 className="font-heading text-lg font-bold text-brown">
              Expédition & Politique de retour
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              <div className="p-4 bg-beige/40 rounded-xl border border-border">
                <h5 className="font-bold text-brown mb-2 text-sm flex items-center gap-2">
                  <TruckIcon className="w-4 h-4 text-gold shrink-0" />
                  Livraison en France métropolitaine
                </h5>
                <ul className="space-y-1.5 text-xs text-muted">
                  <li>• Expédition rapide sous 24 à 48 heures ouvrées</li>
                  <li>• Livraison offerte à partir de 150 € d&apos;achat</li>
                  <li>• Frais de port standard : 4,90 € avec suivi Colissimo</li>
                  <li>• Numéro de suivi communiqué dès l&apos;expédition</li>
                </ul>
              </div>
              <div className="p-4 bg-beige/40 rounded-xl border border-border">
                <h5 className="font-bold text-brown mb-2 text-sm flex items-center gap-2">
                  <ReturnIcon className="w-4 h-4 text-gold shrink-0" />
                  Droit de rétractation (14 jours)
                </h5>
                <ul className="space-y-1.5 text-xs text-muted">
                  <li>• 14 jours francs pour exercer votre droit de rétractation</li>
                  <li>• L&apos;emballage et le scellé d&apos;hygiène doivent être intacts</li>
                  <li>• Remboursement intégral sous 7 jours après réception</li>
                  <li>• Étiquette de retour sur simple demande au service client</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
