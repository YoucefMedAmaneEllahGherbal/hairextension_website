import Link from "next/link";
import Reveal from "@/components/ui/Reveal";
import {
  CrownIcon,
  HairStrandIcon,
  HairWeftIcon,
  KeratinIcon,
  MicroRingIcon,
  ScissorsIcon,
  type IconComponent,
} from "@/components/ui/ShopIcons";
import type { Category } from "@prisma/client";

type CategoryWithCount = Category & {
  _count: { products: number };
};

const CATEGORY_VISUALS: Record<string, { Icon: IconComponent; gradient: string }> = {
  "clip-in":    { Icon: ScissorsIcon,   gradient: "from-rose/30 via-cream to-beige" },
  "tape-in":    { Icon: HairWeftIcon,   gradient: "from-gold/25 via-cream to-beige" },
  "micro-ring": { Icon: MicroRingIcon,  gradient: "from-beige-dark/50 via-cream to-beige" },
  "keratine":   { Icon: KeratinIcon,    gradient: "from-gold/30 via-cream to-beige" },
  "perruques":  { Icon: CrownIcon,      gradient: "from-brown-light/25 via-cream to-beige" },
};

interface CategoryGridProps {
  categories: CategoryWithCount[];
}

export default function CategoryGrid({ categories }: CategoryGridProps) {
  return (
    <section className="bg-surface py-16 lg:py-24 border-y border-border" aria-labelledby="categories-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="text-center mb-12">
            <span className="text-xs font-semibold tracking-widest uppercase text-gold flex items-center justify-center gap-2 mb-3">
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
              Clip-in, tape-in, micro-ring, kératine ou perruque — la solution
              parfaite pour chaque style et chaque occasion.
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {categories.map((category, index) => {
            const visual = CATEGORY_VISUALS[category.slug] ?? {
              Icon: HairStrandIcon,
              gradient: "from-beige via-cream to-beige",
            };
            const CategoryIcon = visual.Icon;

            return (
              <Reveal key={category.id} delay={index * 80} className="h-full">
                <Link
                  href={`/produits?categorie=${category.slug}`}
                  className={`group relative flex flex-col items-center justify-center text-center gap-3 h-full overflow-hidden rounded-2xl border border-border bg-gradient-to-br ${visual.gradient} p-6 transition-all duration-500 hover:-translate-y-1.5 hover:border-gold hover:shadow-[0_24px_45px_-25px_rgba(92,61,46,0.45)]`}
                >
                  {/* Hover sheen */}
                  <span
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-gold/20 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                    aria-hidden
                  />

                  <span className="relative flex items-center justify-center w-14 h-14 rounded-full bg-surface/80 border border-white/60 shadow-sm text-gold-dark transition-all duration-500 group-hover:scale-110 group-hover:bg-brown group-hover:text-cream">
                    <CategoryIcon className="w-6 h-6" />
                  </span>

                  <div className="relative">
                    <p className="font-semibold text-brown text-sm group-hover:text-gold-dark transition-colors">
                      {category.name}
                    </p>
                    <p className="text-xs text-muted mt-0.5">
                      {category._count.products} produit{category._count.products > 1 ? "s" : ""}
                    </p>
                  </div>

                  <span className="relative inline-flex items-center gap-1 text-[0.68rem] font-semibold uppercase tracking-wider text-gold-dark opacity-0 -translate-y-1 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0">
                    Découvrir
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                    </svg>
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
