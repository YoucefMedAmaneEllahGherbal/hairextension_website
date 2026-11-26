import Reveal from "@/components/ui/Reveal";

const testimonials = [
  {
    name: "Camille D.",
    city: "Paris",
    product: "Extensions Clip-in · Blond miel",
    quote:
      "Un rendu incroyable, on ne voit pas la différence avec mes vrais cheveux. Posées en 5 minutes le matin, elles tiennent toute la journée.",
    initials: "CD",
  },
  {
    name: "Sarah B.",
    city: "Lyon",
    product: "Perruque Lace · Noir naturel",
    quote:
      "La qualité est vraiment au rendez-vous : le cheveu est doux, dense et se coiffe comme un cheveu naturel. Livraison en 48 h, emballage soigné.",
    initials: "SB",
  },
  {
    name: "Inès M.",
    city: "Marseille",
    product: "Extensions Tape-in · Châtain",
    quote:
      "Je les porte depuis 4 mois et elles n'ont pas bougé. Le service client m'a aidée à choisir la teinte par message — parfait.",
    initials: "IM",
  },
];

function Stars() {
  return (
    <div className="flex items-center gap-0.5" aria-label="Note : 5 sur 5">
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5 text-gold fill-current" viewBox="0 0 20 20" aria-hidden>
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

export default function Testimonials() {
  return (
    <section className="relative overflow-hidden bg-beige/60 py-16 lg:py-24" aria-labelledby="testimonials-heading">
      <div className="absolute inset-0 bg-dots opacity-40 pointer-events-none" aria-hidden />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="text-center mb-12">
            <span className="text-xs font-semibold tracking-widest uppercase text-gold flex items-center justify-center gap-2 mb-3">
              <span className="w-6 h-px bg-gold" aria-hidden />
              Elles nous font confiance
              <span className="w-6 h-px bg-gold" aria-hidden />
            </span>
            <h2
              id="testimonials-heading"
              className="font-heading text-3xl sm:text-4xl font-bold text-brown"
            >
              +800 clientes, une même exigence
            </h2>
            <div className="mt-4 inline-flex items-center gap-3 rounded-full bg-surface border border-border px-5 py-2 shadow-sm">
              <Stars />
              <span className="text-sm font-semibold text-brown">4,9/5</span>
              <span className="text-xs text-muted">sur 812 avis vérifiés</span>
            </div>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6">
          {testimonials.map((testimonial, index) => (
            <Reveal key={testimonial.name} delay={index * 110} className="h-full">
              <figure className="card card-lift flex flex-col h-full p-6 bg-surface">
                <div className="flex items-center justify-between mb-4">
                  <Stars />
                  <span className="text-[0.62rem] uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-2 py-0.5">
                    Achat vérifié
                  </span>
                </div>
                <blockquote className="text-sm text-charcoal/85 leading-relaxed flex-1">
                  « {testimonial.quote} »
                </blockquote>
                <figcaption className="mt-5 pt-4 border-t border-border flex items-center gap-3">
                  <span className="flex items-center justify-center w-10 h-10 rounded-full bg-gold/15 text-gold-dark text-xs font-bold">
                    {testimonial.initials}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-brown leading-tight">
                      {testimonial.name}
                      <span className="text-muted font-normal"> · {testimonial.city}</span>
                    </p>
                    <p className="text-[0.7rem] text-muted mt-0.5">{testimonial.product}</p>
                  </div>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
