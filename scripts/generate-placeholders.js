const sharp = require("sharp");
const fs = require("fs");
const path = require("path");

const images = [
  {
    path: "public/images/products/clip-in-lisses-1.jpg",
    title: "Clip-in Lisses",
    subtitle: "Cheveux Naturels Remy 100%",
    bg: "#F5ECE0",
    accent: "#C9A96E",
    textColor: "#5C3D2E",
  },
  {
    path: "public/images/products/clip-in-lisses-2.jpg",
    title: "Clip-in Lisses (Profil)",
    subtitle: "Rendu Naturel & Fluide",
    bg: "#EFE6DA",
    accent: "#C9A96E",
    textColor: "#5C3D2E",
  },
  {
    path: "public/images/products/clip-in-bouclees-1.jpg",
    title: "Clip-in Bouclées",
    subtitle: "Boucles Volumineuses",
    bg: "#F8EDE6",
    accent: "#E8B4B8",
    textColor: "#5C3D2E",
  },
  {
    path: "public/images/products/tape-in-1.jpg",
    title: "Tape-in Invisibles",
    subtitle: "Bande Ultra-Fine Discrète",
    bg: "#F4ECE4",
    accent: "#C9A96E",
    textColor: "#5C3D2E",
  },
  {
    path: "public/images/products/micro-ring-1.jpg",
    title: "Micro-ring Premium",
    subtitle: "Pose à Froid Sans Chaleur",
    bg: "#ECE5DD",
    accent: "#A07840",
    textColor: "#5C3D2E",
  },
  {
    path: "public/images/products/keratine-1.jpg",
    title: "Kératine Fusion",
    subtitle: "Tenue Longue Durée 3-6 Mois",
    bg: "#F9F3EB",
    accent: "#C9A96E",
    textColor: "#5C3D2E",
  },
  {
    path: "public/images/products/perruque-lisse-1.jpg",
    title: "Perruque Full Lace Lisse",
    subtitle: "Indétectable & Respirante",
    bg: "#F3EBE2",
    accent: "#8B5E4A",
    textColor: "#5C3D2E",
  },
  {
    path: "public/images/products/perruque-bouclee-1.jpg",
    title: "Perruque HD Lace Bouclée",
    subtitle: "Dentelle HD Invisible",
    bg: "#F7EEE7",
    accent: "#E8B4B8",
    textColor: "#5C3D2E",
  },
  {
    path: "public/images/products/clip-in-color-1.jpg",
    title: "Mèches Colorées",
    subtitle: "Bordeaux, Caramel, Cuivre",
    bg: "#F5E9EA",
    accent: "#C7868C",
    textColor: "#5C3D2E",
  },
  {
    path: "public/images/products/tape-in-ombre-1.jpg",
    title: "Tape-in Ombré",
    subtitle: "Dégradé Subtil et Fondu",
    bg: "#F1ECE6",
    accent: "#C9A96E",
    textColor: "#5C3D2E",
  },
  {
    path: "public/images/products/kit-entretien-1.jpg",
    title: "Kit Entretien Complet",
    subtitle: "Soin & Longévité des Extensions",
    bg: "#F6F0E8",
    accent: "#A07840",
    textColor: "#5C3D2E",
  },
  {
    path: "public/og-image.jpg",
    title: "Luxe Hair Paris",
    subtitle: "Extensions & Perruques Naturelles Haut de Gamme",
    bg: "#2C2C2C",
    accent: "#C9A96E",
    textColor: "#FDF8F2",
    width: 1200,
    height: 630,
  },
];

async function generate() {
  for (const item of images) {
    const width = item.width || 800;
    const height = item.height || 1060;
    const fullPath = path.resolve(__dirname, "..", item.path);
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });

    const svg = `
      <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${item.bg}" />
            <stop offset="100%" stop-color="#E5D8CC" />
          </linearGradient>
          <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="0" dy="8" stdDeviation="16" flood-color="#000000" flood-opacity="0.08" />
          </filter>
        </defs>
        <rect width="100%" height="100%" fill="url(#grad)" />
        
        <!-- Decorative frame -->
        <rect x="30" y="30" width="${width - 60}" height="${height - 60}" 
              fill="none" stroke="${item.accent}" stroke-width="1.5" stroke-opacity="0.5" />
        <rect x="40" y="40" width="${width - 80}" height="${height - 80}" 
              fill="none" stroke="${item.accent}" stroke-width="0.75" stroke-opacity="0.3" />

        <!-- Center Badge Card -->
        <g filter="url(#shadow)">
          <rect x="${width / 2 - 260}" y="${height / 2 - 140}" width="520" height="280" rx="16"
                fill="#FEFCF9" fill-opacity="0.95" stroke="${item.accent}" stroke-width="1" />
        </g>

        <!-- Brand Mark -->
        <text x="${width / 2}" y="${height / 2 - 70}" 
              font-family="Georgia, serif" font-size="16" font-weight="600" 
              letter-spacing="5" fill="${item.accent}" text-anchor="middle">
          LUXE HAIR PARIS
        </text>

        <line x1="${width / 2 - 60}" y1="${height / 2 - 50}" x2="${width / 2 + 60}" y2="${height / 2 - 50}"
              stroke="${item.accent}" stroke-width="1" stroke-opacity="0.7" />

        <!-- Title -->
        <text x="${width / 2}" y="${height / 2 + 10}" 
              font-family="Georgia, serif" font-size="30" font-weight="bold" 
              fill="${item.textColor}" text-anchor="middle">
          ${item.title}
        </text>

        <!-- Subtitle -->
        <text x="${width / 2}" y="${height / 2 + 60}" 
              font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" 
              font-size="16" fill="#6B6B6B" text-anchor="middle">
          ${item.subtitle.replace(/&/g, "&amp;")}
        </text>

        <!-- Quality seal -->
        <text x="${width / 2}" y="${height / 2 + 100}" 
              font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" 
              font-size="12" font-weight="600" letter-spacing="2" fill="${item.accent}" text-anchor="middle">
          ★ QUALITÉ SUPÉRIEURE REMY ★
        </text>
      </svg>
    `;

    await sharp(Buffer.from(svg))
      .jpeg({ quality: 90 })
      .toFile(fullPath);
    console.log(`Generated: ${item.path}`);
  }
}

generate().catch(console.error);
