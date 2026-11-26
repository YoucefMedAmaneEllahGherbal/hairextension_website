import Reveal from "@/components/ui/Reveal";

const badges = [
  {
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
    title: "Paiement 100 % sécurisé",
    description: "Technologie SSL & Stripe. Vos données sont protégées.",
  },
  {
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
      </svg>
    ),
    title: "Livraison rapide",
    description: "Expédition en 24–48 h. Suivi de commande inclus.",
  },
  {
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
      </svg>
    ),
    title: "Retours gratuits",
    description: "14 jours pour changer d'avis. Sans frais ni justification.",
  },
  {
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
      </svg>
    ),
    title: "Service client dédié",
    description: "Du lun. au sam. par chat, e-mail ou téléphone.",
  },
];

export default function TrustBadges() {
  return (
    <section className="bg-surface border-y border-border py-10" aria-label="Nos engagements">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-8">
          {badges.map((badge, index) => (
            <Reveal key={badge.title} delay={index * 80}>
              <div className="group flex flex-col sm:flex-row items-start sm:items-center gap-3 rounded-xl p-2 transition-colors duration-300 sm:hover:bg-beige/50">
                <div className="shrink-0 flex items-center justify-center w-11 h-11 rounded-full bg-gold/10 text-gold transition-all duration-500 group-hover:bg-gold group-hover:text-white group-hover:scale-110 group-hover:-rotate-6">
                  {badge.icon}
                </div>
                <div>
                  <p className="font-semibold text-brown text-sm">{badge.title}</p>
                  <p className="text-muted text-xs leading-relaxed mt-0.5 hidden sm:block">
                    {badge.description}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
