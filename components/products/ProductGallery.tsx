"use client";

import { useState } from "react";
import Image from "next/image";
import type { ProductImage } from "@prisma/client";

interface ProductGalleryProps {
  images: ProductImage[];
  productName: string;
}

export default function ProductGallery({ images, productName }: ProductGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  if (images.length === 0) {
    return (
      <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-beige border border-border flex items-center justify-center text-muted">
        <span className="text-sm">Aucune image disponible</span>
      </div>
    );
  }

  const currentImage = images[selectedIndex] || images[0];

  return (
    <div className="flex flex-col gap-4 lg:sticky lg:top-28">
      {/* Main Image Display */}
      <div className="relative aspect-[3/4] w-full rounded-2xl overflow-hidden bg-surface border border-border shadow-sm group">
        <Image
          key={currentImage.url}
          src={currentImage.url}
          alt={currentImage.alt || productName}
          fill
          priority
          className="object-cover animate-fade-in transition-transform duration-700 group-hover:scale-[1.04]"
          sizes="(max-width: 1024px) 100vw, 50vw"
        />

        {/* Quality Seal Tag */}
        <div className="absolute top-4 left-4 z-10">
          <span className="bg-brown/85 backdrop-blur-md text-cream text-xs font-semibold px-3 py-1.5 rounded-full shadow-md uppercase tracking-wider">
            100 % Cheveux Naturels Remy
          </span>
        </div>
      </div>

      {/* Thumbnails row (if multiple images) */}
      {images.length > 1 && (
        <div className="flex items-center gap-3 overflow-x-auto pb-2" role="tablist" aria-label="Galerie photos">
          {images.map((img, idx) => {
            const isSelected = idx === selectedIndex;
            return (
              <button
                key={img.id || idx}
                onClick={() => setSelectedIndex(idx)}
                role="tab"
                aria-selected={isSelected}
                aria-label={`Afficher la photo ${idx + 1}`}
                className={`relative w-20 h-24 rounded-lg overflow-hidden shrink-0 border-2 transition-all duration-300 cursor-pointer ${
                  isSelected
                    ? "border-gold shadow-md scale-[1.03]"
                    : "border-border hover:border-gold/50 opacity-70 hover:opacity-100"
                }`}
              >
                <Image
                  src={img.url}
                  alt={img.alt || `${productName} vignette ${idx + 1}`}
                  fill
                  className="object-cover transition-transform duration-500 hover:scale-110"
                  sizes="80px"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
