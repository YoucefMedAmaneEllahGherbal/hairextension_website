"use client";

import { useState, useTransition } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { CheckIcon } from "@/components/ui/ShopIcons";
import { getColorSwatch } from "@/lib/color-swatches";

interface FilterOption {
  slug: string;
  name: string;
  count?: number;
}

interface ProductFiltersProps {
  categories: FilterOption[];
  availableLengths: string[];
  availableColors: string[];
  selectedCategory?: string;
  selectedLength?: string;
  selectedColor?: string;
  selectedSort?: string;
  selectedMaxPrice?: number;
}

export default function ProductFilters({
  categories,
  availableLengths,
  availableColors,
  selectedCategory,
  selectedLength,
  selectedColor,
  selectedSort = "recent",
  selectedMaxPrice,
}: ProductFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Active filter count
  const activeCount = [
    selectedCategory,
    selectedLength,
    selectedColor,
    selectedMaxPrice,
  ].filter(Boolean).length;

  const updateParam = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value && value !== "") {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`, { scroll: false });
    });
  };

  const resetAll = () => {
    startTransition(() => {
      router.push(pathname, { scroll: false });
    });
  };

  const filterContent = (
    <div className="space-y-6">
      {/* Header / Reset */}
      <div className="flex items-center justify-between pb-4 border-b border-border">
        <span className="font-heading font-bold text-brown text-base">Filtres</span>
        {activeCount > 0 && (
          <button
            onClick={resetAll}
            className="text-xs text-gold hover:text-gold-dark font-medium underline transition-colors cursor-pointer"
          >
            Tout effacer ({activeCount})
          </button>
        )}
      </div>

      {/* Catégories */}
      <div>
        <h4 className="text-xs font-bold uppercase tracking-wider text-brown mb-3">
          Catégorie
        </h4>
        <div className="space-y-1.5">
          <button
            onClick={() => updateParam("categorie", null)}
            className={`w-full text-left px-3 py-1.5 rounded-md text-sm transition-colors cursor-pointer flex items-center justify-between ${
              !selectedCategory
                ? "bg-gold text-white font-semibold"
                : "text-charcoal hover:bg-beige"
            }`}
          >
            <span>Toutes les catégories</span>
          </button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              onClick={() => updateParam("categorie", cat.slug === selectedCategory ? null : cat.slug)}
              className={`w-full text-left px-3 py-1.5 rounded-md text-sm transition-colors cursor-pointer flex items-center justify-between ${
                selectedCategory === cat.slug
                  ? "bg-gold text-white font-semibold"
                  : "text-charcoal hover:bg-beige"
              }`}
            >
              <span>{cat.name}</span>
              {typeof cat.count === "number" && (
                <span className={`text-xs ${selectedCategory === cat.slug ? "text-white/80" : "text-muted"}`}>
                  {cat.count}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Longueurs */}
      {availableLengths.length > 0 && (
        <div className="pt-4 border-t border-border">
          <h4 className="text-xs font-bold uppercase tracking-wider text-brown mb-3">
            Longueur
          </h4>
          <div className="grid grid-cols-3 gap-2">
            {availableLengths.map((length) => {
              const active = selectedLength === length;
              return (
                <button
                  key={length}
                  onClick={() => updateParam("longueur", active ? null : length)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md border text-center transition-all cursor-pointer ${
                    active
                      ? "bg-brown text-white border-brown shadow-sm"
                      : "bg-surface text-charcoal border-border hover:border-gold"
                  }`}
                >
                  {length}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Couleurs */}
      {availableColors.length > 0 && (
        <div className="pt-4 border-t border-border">
          <h4 className="text-xs font-bold uppercase tracking-wider text-brown mb-3">
            Couleur
          </h4>
          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
            {availableColors.map((color) => {
              const active = selectedColor === color;
              return (
                <button
                  key={color}
                  onClick={() => updateParam("couleur", active ? null : color)}
                  className={`w-full text-left px-3 py-1.5 rounded-md text-sm transition-colors cursor-pointer flex items-center justify-between ${
                    active
                      ? "bg-brown text-white font-medium"
                      : "text-charcoal hover:bg-beige"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/15"
                      style={{ background: getColorSwatch(color).background }}
                      aria-hidden
                    />
                    <span className="truncate">{color}</span>
                  </span>
                  {active && <CheckIcon className="w-3.5 h-3.5 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Prix max slider */}
      <div className="pt-4 border-t border-border">
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-brown">
            Budget max
          </h4>
          <span className="text-sm font-bold text-gold">
            {selectedMaxPrice ? `${selectedMaxPrice} €` : "Sans limite"}
          </span>
        </div>
        <input
          type="range"
          min="30"
          max="400"
          step="10"
          value={selectedMaxPrice || 400}
          onChange={(e) => {
            const val = Number(e.target.value);
            updateParam("prixMax", val >= 400 ? null : String(val));
          }}
          className="w-full accent-gold cursor-pointer"
        />
        <div className="flex justify-between text-[0.7rem] text-muted mt-1">
          <span>30 €</span>
          <span>400 €+</span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile filter bar (sticky) */}
      <div className="lg:hidden flex items-center justify-between gap-3 p-3 bg-surface border border-border rounded-lg mb-6">
        <button
          onClick={() => setMobileOpen(true)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-brown hover:text-gold transition-colors cursor-pointer"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
          </svg>
          <span>Filtres {activeCount > 0 && `(${activeCount})`}</span>
        </button>

        {/* Sort dropdown mobile */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted">Tri :</span>
          <select
            value={selectedSort}
            onChange={(e) => updateParam("tri", e.target.value)}
            className="text-xs font-medium text-brown bg-cream border border-border rounded-md px-2.5 py-1.5 focus:outline-none focus:border-gold cursor-pointer"
          >
            <option value="recent">Nouveautés</option>
            <option value="price_asc">Prix : croissant</option>
            <option value="price_desc">Prix : décroissant</option>
          </select>
        </div>
      </div>

      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-64 shrink-0">
        <div className="card p-5 sticky top-28 bg-surface">
          {filterContent}
          {isPending && (
            <div className="mt-3 text-center text-xs text-muted animate-pulse">
              Mise à jour...
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Drawer Modal */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileOpen(false)}
          />
          <div className="fixed inset-y-0 right-0 max-w-xs w-full bg-surface shadow-2xl p-6 overflow-y-auto flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-border mb-6">
                <span className="font-heading font-bold text-brown text-lg">Filtrer les produits</span>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="p-1 rounded-md text-charcoal hover:bg-beige"
                  aria-label="Fermer les filtres"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              {filterContent}
            </div>

            <div className="pt-6 border-t border-border mt-6">
              <button
                onClick={() => setMobileOpen(false)}
                className="w-full btn-primary text-sm py-2.5"
              >
                Voir les résultats
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
