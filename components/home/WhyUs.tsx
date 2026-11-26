import Reveal from "@/components/ui/Reveal";

const reasons = [
  {
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="w-9 h-9" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.25} aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
      </svg>
    ),
    title: "Qualité certifiée Remy",
    description:
      "Nos cheveux sont sélectionnés parmi les meilleures sources mondiales. Chaque mèche est traitée pour conserver sa cuticule intacte, garantissant brillance et durabilité.",
  },
  {
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="w-9 h-9" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.25} aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
      </svg>
    ),
    title: "Large choix de teintes",
    description:
      "Du noir naturel au blond platine en passant par les tons ombré et colorés — trouvez la couleur qui correspond parfaitement à vos cheveux.",
  },
  {
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="w-9 h-9" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.25} aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
    title: "Pose rapide & facile",
    description:
      "Nos extensions clip-in se posent en moins de 5 minutes, sans outil ni coiffeur. Nos guides vidéo vous accompagnent pas à pas.",
  },
  {
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="w-9 h-9" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.25} aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
      </svg>
    ),
    title: "Satisfaction garantie",
    description:
      "14 jours pour retourner votre commande sans frais si elle ne vous convient pas. Votre satisfaction est notre priorité absolue.",
  },
];

export default function WhyUs() {
  return (
    <section className="py-16 lg:py-24" aria-labelledby="why-us-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="text-center mb-12">
            <span className="text-xs font-semibold tracking-widest uppercase text-gold flex items-center justify-center gap-2 mb-3">
              <span className="w-6 h-px bg-gold" aria-hidden />
              Pourquoi nous choisir
              <span className="w-6 h-px bg-gold" aria-hidden />
            </span>
            <h2
              id="why-us-heading"
              className="font-heading text-3xl sm:text-4xl font-bold text-brown"
            >
              L&apos;excellence à chaque mèche
            </h2>
            <p className="mt-3 text-muted max-w-xl mx-auto">
              Un savoir-faire de salon, une sélection exigeante et un
              accompagnement personnalisé avant comme après l&apos;achat.
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {reasons.map((reason, index) => (
            <Reveal key={reason.title} delay={index * 100} className="h-full">
              <div className="group relative flex flex-col h-full rounded-2xl bg-surface border border-border p-6 transition-all duration-500 hover:-translate-y-1.5 hover:border-gold/60 hover:shadow-[0_24px_45px_-25px_rgba(92,61,46,0.4)]">
                <span
                  className="absolute top-5 right-5 font-heading text-4xl font-bold text-beige transition-colors duration-500 group-hover:text-gold/25"
                  aria-hidden
                >
                  0{index + 1}
                </span>
                <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-gold/10 text-gold mb-5 transition-all duration-500 group-hover:bg-gold group-hover:text-white group-hover:scale-105 group-hover:-rotate-3">
                  {reason.icon}
                </div>
                <h3 className="font-heading text-lg font-bold text-brown mb-2">
                  {reason.title}
                </h3>
                <p className="text-sm text-muted leading-relaxed">{reason.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
