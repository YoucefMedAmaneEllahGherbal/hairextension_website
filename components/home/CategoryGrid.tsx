import Link from "next/link";
import type { Category } from "@prisma/client";

type CategoryWithCount = Category & {
  _count: { products: number };
};

const CATEGORY_IMAGES: Record<string, { emoji: string; gradient: string }> = {
  "clip-in":   { emoji: "✂️", gradient: "from-rose/30 to-beige" },
  "tape-in":   { emoji: "🎀", gradient: "from-gold/20 to-cream" },
  "micro-ring":{ emoji: "💎", gradient: "from-beige-dark/40 to-beige" },
  "keratine":  { emoji: "✨", gradient: "from-gold/30 to-cream" },
  "perruques": { emoji: "👑", gradient: "from-brown-light/20 to-beige" },
};

interface CategoryGridProps {
  categories: CategoryWithCount[];
}

export default function CategoryGrid({ categories }: CategoryGridProps) {
  return (
    <section className="bg-surface py-16 lg:py-24" aria-labelledby="categories-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <span className="text-xs font-semibold tracking-widest uppercase text-gold flex items-center justify-center gap-2 mb-2">
            <span className="w-6 h-px bg-gold" aria-hidden />
            Toutes nos catégories
            <span className="w-6 h-px bg-gold" aria-hidden />
          </span>
          <h2
            id="categories-heading"
            className="font-heading text-3xl sm:text-4xl font-bold text-brown"
          >
            Trouvez vos extensions idéales
          </h2>
          <p className="mt-3 text-muted max-w-xl mx-auto">
            Clip-in, tape-in, micro-ring, kératine ou perruque — nous avons la solution parfaite pour chaque style et chaque occasion.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {categories.map((category) => {
            const visual = CATEGORY_IMAGES[category.slug] ?? {
              emoji: "💇",
              gradient: "from-beige to-cream",
            };

            return (
              <Link
                key={category.id}
                href={`/produits?categorie=${category.slug}`}
                className={`relative overflow-hidden rounded-xl bg-gradient-to-br ${visual.gradient} border border-border p-6 flex flex-col items-center justify-center text-center gap-3 group hover:border-gold hover:shadow-md transition-all duration-300`}
              >
                <span className="text-4xl" role="img" aria-hidden>
                  {visual.emoji}
                </span>
                <div>
                  <p className="font-semibold text-brown text-sm group-hover:text-gold transition-colors">
                    {category.name}
                  </p>
                  <p className="text-xs text-muted mt-0.5">
                    {category._count.products} produit{category._count.products > 1 ? "s" : ""}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
