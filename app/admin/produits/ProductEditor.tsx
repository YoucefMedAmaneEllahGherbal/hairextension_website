"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { saveProductAction } from "./actions";
import { slugify } from "@/lib/utils";

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface VariantItem {
  id?: string;
  length?: string | null;
  color?: string | null;
  priceInEuros: number;
  stock: number;
  sku?: string | null;
  active: boolean;
}

interface ImageItem {
  id?: string;
  url: string;
  alt: string;
  position: number;
}

interface ProductEditorProps {
  categories: Category[];
  initialProduct?: {
    id: string;
    name: string;
    slug: string;
    description: string;
    categoryId: string;
    active: boolean;
    featured: boolean;
    variants: Array<{
      id: string;
      length: string | null;
      color: string | null;
      priceInCents: number;
      stock: number;
      sku: string | null;
      active: boolean;
    }>;
    images: Array<{
      id: string;
      url: string;
      alt: string;
      position: number;
    }>;
  };
}

export default function ProductEditor({
  categories,
  initialProduct,
}: ProductEditorProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Form states
  const [name, setName] = useState(initialProduct?.name || "");
  const [slug, setSlug] = useState(initialProduct?.slug || "");
  const [categoryId, setCategoryId] = useState(
    initialProduct?.categoryId || (categories[0]?.id ?? "")
  );
  const [description, setDescription] = useState(
    initialProduct?.description || ""
  );
  const [active, setActive] = useState(initialProduct?.active ?? true);
  const [featured, setFeatured] = useState(initialProduct?.featured ?? false);

  // Variants state
  const [variants, setVariants] = useState<VariantItem[]>(
    initialProduct?.variants?.length
      ? initialProduct.variants.map((v) => ({
          id: v.id,
          length: v.length,
          color: v.color,
          priceInEuros: v.priceInCents / 100,
          stock: v.stock,
          sku: v.sku,
          active: v.active,
        }))
      : [
          {
            length: "40 cm",
            color: "Noir naturel (#1B)",
            priceInEuros: 59.9,
            stock: 10,
            sku: "",
            active: true,
          },
        ]
  );

  // Images state
  const [images, setImages] = useState<ImageItem[]>(
    initialProduct?.images?.length
      ? initialProduct.images.map((img) => ({
          id: img.id,
          url: img.url,
          alt: img.alt,
          position: img.position,
        }))
      : []
  );

  const [isUploadingImage, setIsUploadingImage] = useState(false);

  // Auto-slugify on name change if not manually edited
  const handleNameChange = (val: string) => {
    setName(val);
    if (!initialProduct) {
      setSlug(slugify(val));
    }
  };

  // Variant operations
  const handleAddVariant = () => {
    setVariants((prev) => [
      ...prev,
      {
        length: "50 cm",
        color: "Châtain foncé (#2)",
        priceInEuros: prev[0]?.priceInEuros || 79.9,
        stock: 5,
        sku: "",
        active: true,
      },
    ]);
  };

  const handleUpdateVariant = (
    index: number,
    field: keyof VariantItem,
    val: unknown
  ) => {
    setVariants((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: val };
      return copy;
    });
  };

  const handleRemoveVariant = (index: number) => {
    if (variants.length <= 1) {
      alert("Le produit doit posséder au moins une variante.");
      return;
    }
    setVariants((prev) => prev.filter((_, i) => i !== index));
  };

  // Image operations
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploadingImage(true);
    setErrorMessage(null);

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch("/admin/api/upload", {
          method: "POST",
          body: formData,
        });

        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || "Erreur lors de l'envoi de l'image.");
        }

        setImages((prev) => [
          ...prev,
          {
            url: data.url,
            alt: name || "Photo produit",
            position: prev.length,
          },
        ]);
      }
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : "Échec du téléchargement d'image."
      );
    } finally {
      setIsUploadingImage(false);
      e.target.value = "";
    }
  };

  const handleRemoveImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSetMainImage = (index: number) => {
    setImages((prev) => {
      const selected = prev[index];
      const remaining = prev.filter((_, i) => i !== index);
      const reordered = [selected, ...remaining];
      return reordered.map((img, idx) => ({ ...img, position: idx }));
    });
  };

  // Form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (variants.length === 0) {
      setErrorMessage("Veuillez configurer au moins une variante.");
      return;
    }

    startTransition(async () => {
      const payload = {
        name,
        slug: slug.trim() || slugify(name),
        description,
        categoryId,
        active,
        featured,
        images: images.map((img, idx) => ({
          id: img.id,
          url: img.url,
          alt: img.alt || name,
          position: idx,
        })),
        variants: variants.map((v) => ({
          id: v.id,
          length: v.length || null,
          color: v.color || null,
          priceInCents: Math.round(Number(v.priceInEuros) * 100),
          stock: Number(v.stock),
          sku: v.sku || null,
          active: v.active,
        })),
      };

      const res = await saveProductAction(initialProduct?.id || null, payload);

      if (!res.success) {
        setErrorMessage(res.error || "Erreur lors de l'enregistrement.");
      } else {
        router.push("/admin/produits");
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-5xl mx-auto pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#ECE7DE] pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs text-[#7A726D] mb-1">
            <Link href="/admin/produits" className="hover:underline">
              &larr; Retour au catalogue
            </Link>
            <span>/</span>
            <span>{initialProduct ? "Modifier le produit" : "Nouveau produit"}</span>
          </div>
          <h1 className="font-heading text-2xl md:text-3xl font-bold text-[#2C2623]">
            {initialProduct ? initialProduct.name : "Nouveau produit"}
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/admin/produits"
            className="px-4 py-2 text-xs font-medium text-[#7A726D] hover:text-[#2C2623]"
          >
            Annuler
          </Link>
          <button
            type="submit"
            disabled={isPending}
            className="bg-[#C5A265] hover:bg-[#B38F52] text-[#1C1917] font-semibold text-xs px-6 py-2.5 rounded-lg transition-colors shadow-sm disabled:opacity-50"
          >
            {isPending ? "Enregistrement..." : "Enregistrer le produit"}
          </button>
        </div>
      </div>

      {/* Global Error Banner */}
      {errorMessage && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs font-semibold flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 shrink-0 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Grid: 2 columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column (2 cols): Information & Variants */}
        <div className="lg:col-span-2 space-y-8">
          {/* 1. General Information Card */}
          <div className="card bg-white p-6 rounded-2xl border border-[#ECE7DE] shadow-sm space-y-4">
            <h2 className="font-heading text-base font-bold text-[#2C2623] border-b border-[#ECE7DE] pb-3">
              Informations générales
            </h2>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#574F49] mb-1">
                Nom du produit *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="Ex : Extensions Clip-in Naturelles Lisses"
                className="w-full bg-[#FAF8F5] border border-[#ECE7DE] rounded-lg p-2.5 text-sm text-[#2C2623] focus:outline-none focus:border-[#C5A265] focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-[#574F49] mb-1">
                  Catégorie *
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full bg-[#FAF8F5] border border-[#ECE7DE] rounded-lg p-2.5 text-sm text-[#2C2623] focus:outline-none focus:border-[#C5A265] focus:bg-white"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-[#574F49] mb-1">
                  Identifiant URL (Slug)
                </label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="extensions-clip-in-lisses"
                  className="w-full bg-[#FAF8F5] border border-[#ECE7DE] rounded-lg p-2.5 text-sm font-mono text-[#2C2623] focus:outline-none focus:border-[#C5A265] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#574F49] mb-1">
                Description détaillée *
              </label>
              <textarea
                required
                rows={5}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Décrivez les atouts du produit, sa texture, son entretien..."
                className="w-full bg-[#FAF8F5] border border-[#ECE7DE] rounded-lg p-3 text-sm text-[#2C2623] focus:outline-none focus:border-[#C5A265] focus:bg-white resize-y"
              />
            </div>
          </div>

          {/* 2. Variants Manager Card */}
          <div className="card bg-white p-6 rounded-2xl border border-[#ECE7DE] shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-[#ECE7DE] pb-3">
              <div>
                <h2 className="font-heading text-base font-bold text-[#2C2623]">
                  Variantes & Niveaux de Stock
                </h2>
                <p className="text-xs text-[#7A726D] mt-0.5">
                  Longueur, teinte, prix et quantités en stock.
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddVariant}
                className="text-xs font-semibold bg-[#2C2623] hover:bg-[#3C3530] text-white px-3 py-1.5 rounded-lg transition-colors"
              >
                + Ajouter une variante
              </button>
            </div>

            <div className="space-y-3">
              {variants.map((v, idx) => (
                <div
                  key={idx}
                  className="p-3.5 bg-[#FAF8F5] border border-[#ECE7DE] rounded-xl grid grid-cols-1 sm:grid-cols-6 gap-3 items-center text-xs"
                >
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] uppercase font-bold text-[#7A726D] mb-1">
                      Longueur
                    </label>
                    <input
                      type="text"
                      value={v.length || ""}
                      onChange={(e) =>
                        handleUpdateVariant(idx, "length", e.target.value)
                      }
                      placeholder="Ex : 50 cm"
                      className="w-full bg-white border border-[#ECE7DE] p-2 rounded text-xs"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[10px] uppercase font-bold text-[#7A726D] mb-1">
                      Teinte / Couleur
                    </label>
                    <input
                      type="text"
                      value={v.color || ""}
                      onChange={(e) =>
                        handleUpdateVariant(idx, "color", e.target.value)
                      }
                      placeholder="Ex : Noir naturel (#1B)"
                      className="w-full bg-white border border-[#ECE7DE] p-2 rounded text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-bold text-[#7A726D] mb-1">
                      Prix (€)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      required
                      value={v.priceInEuros}
                      onChange={(e) =>
                        handleUpdateVariant(
                          idx,
                          "priceInEuros",
                          parseFloat(e.target.value) || 0
                        )
                      }
                      className="w-full bg-white border border-[#ECE7DE] p-2 rounded text-xs font-semibold"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex-1">
                      <label className="block text-[10px] uppercase font-bold text-[#7A726D] mb-1">
                        Stock
                      </label>
                      <input
                        type="number"
                        min="0"
                        required
                        value={v.stock}
                        onChange={(e) =>
                          handleUpdateVariant(
                            idx,
                            "stock",
                            parseInt(e.target.value, 10) || 0
                          )
                        }
                        className="w-full bg-white border border-[#ECE7DE] p-2 rounded text-xs font-bold"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveVariant(idx)}
                      className="text-red-500 hover:text-red-700 p-1 mt-4 text-sm"
                      title="Supprimer cette variante"
                    >
                      &times;
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column (1 col): Status & Images */}
        <div className="space-y-8">
          {/* Visibility & Settings Card */}
          <div className="card bg-white p-6 rounded-2xl border border-[#ECE7DE] shadow-sm space-y-4">
            <h2 className="font-heading text-base font-bold text-[#2C2623] border-b border-[#ECE7DE] pb-3">
              Visibilité & Statut
            </h2>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={active}
                onChange={(e) => setActive(e.target.checked)}
                className="w-4 h-4 text-[#C5A265] rounded border-gray-300 focus:ring-[#C5A265]"
              />
              <div>
                <span className="text-xs font-bold text-[#2C2623] block">
                  Produit actif en ligne
                </span>
                <span className="text-[11px] text-[#7A726D]">
                  Visible dans le catalogue pour les clients.
                </span>
              </div>
            </label>

            <label className="flex items-center gap-3 cursor-pointer pt-2 border-t border-[#ECE7DE]">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="w-4 h-4 text-[#C5A265] rounded border-gray-300 focus:ring-[#C5A265]"
              />
              <div>
                <span className="text-xs font-bold text-[#2C2623] block">
                  Mettre en avant
                </span>
                <span className="text-[11px] text-[#7A726D]">
                  Affiché sur la page d&apos;accueil de la boutique.
                </span>
              </div>
            </label>
          </div>

          {/* Media & Images Card */}
          <div className="card bg-white p-6 rounded-2xl border border-[#ECE7DE] shadow-sm space-y-4">
            <div className="border-b border-[#ECE7DE] pb-3">
              <h2 className="font-heading text-base font-bold text-[#2C2623]">
                Galerie Photos
              </h2>
              <p className="text-[11px] text-[#7A726D] mt-0.5">
                Optimisées automatiquement en WebP (max 1600px).
              </p>
            </div>

            {/* Upload Area */}
            <div className="border-2 border-dashed border-[#ECE7DE] hover:border-[#C5A265] rounded-xl p-4 text-center transition-colors">
              <input
                type="file"
                id="image-upload-input"
                accept="image/jpeg,image/png,image/webp"
                multiple
                disabled={isUploadingImage}
                onChange={handleFileUpload}
                className="hidden"
              />
              <label
                htmlFor="image-upload-input"
                className="cursor-pointer block space-y-2"
              >
                <div className="w-8 h-8 rounded-full bg-[#FAF8F5] text-[#C5A265] mx-auto flex items-center justify-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <span className="text-xs font-semibold text-[#2C2623] block">
                  {isUploadingImage ? "Traitement de l'image..." : "Importer des photos"}
                </span>
                <span className="text-[10px] text-[#7A726D] block">
                  JPG, PNG ou WebP &bull; Max 5 Mo
                </span>
              </label>
            </div>

            {/* Images Grid */}
            {images.length > 0 && (
              <div className="space-y-2 pt-2">
                {images.map((img, idx) => (
                  <div
                    key={idx}
                    className="p-2 bg-[#FAF8F5] border border-[#ECE7DE] rounded-xl flex items-center gap-3 text-xs"
                  >
                    <div className="w-12 h-12 rounded-lg bg-white overflow-hidden relative shrink-0 border border-[#ECE7DE]">
                      <Image
                        src={img.url}
                        alt={img.alt || "Visuel"}
                        fill
                        className="object-cover"
                        sizes="48px"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      {idx === 0 ? (
                        <span className="px-1.5 py-0.5 rounded text-[10px] bg-[#C5A265] text-[#1C1917] font-bold">
                          Photo principale
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleSetMainImage(idx)}
                          className="text-[11px] text-[#C5A265] hover:underline"
                        >
                          Définir comme principale
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoveImage(idx)}
                      className="text-red-500 hover:text-red-700 p-1 text-sm shrink-0"
                      title="Supprimer"
                    >
                      &times;
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </form>
  );
}
