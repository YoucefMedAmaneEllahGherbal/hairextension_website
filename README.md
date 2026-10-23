# Luxe Hair Paris – Boutique en ligne d'extensions de cheveux

A modern e-commerce application built with Next.js 16 (App Router), TypeScript, Tailwind CSS v4, Prisma 7, PostgreSQL, and Zustand. Built for the French market (prices in euros `fr-FR`, French UI and legal content).

---

## 🛠 Tech Stack

- **Framework**: Next.js 16 (App Router, Server Components & Server Actions, Turbopack)
- **Styling**: Tailwind CSS v4 (Mobile-first responsive design, warm beauty brand palette: cream, beige, gold, rose, charcoal)
- **Database & ORM**: PostgreSQL with Prisma 7 (`@prisma/adapter-pg`)
- **State Management**: Zustand with `localStorage` persistence (Cart store)
- **Form Validation**: Zod + React Hook Form (French error messaging)
- **Payments**: Stripe Checkout + Webhooks
- **Emails**: Resend transactional emails

---

## 🚀 Quick Start (Local Development)

### 1. Prerequisites
- Node.js >= 20.x
- npm >= 10.x

### 2. Install dependencies
```bash
npm install
```

### 3. Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

### 4. Database Setup (PostgreSQL)

You can run against a local PostgreSQL server, or against a managed database (Neon / Supabase).

#### Option A: Local Dev Server (Built-in)
The repository includes a local embedded PostgreSQL server running on port `5432` with data persisted to `.pgdata/`:
```bash
# In a terminal:
npm run db:server
```

#### Option B: Cloud PostgreSQL (Neon or Supabase)
Set your `DATABASE_URL` in `.env`:
```env
DATABASE_URL="postgresql://[user]:[password]@[endpoint].neon.tech/neondb?sslmode=require"
```

### 5. Push Schema & Seed Database
```bash
# Push schema to PostgreSQL
npm run db:push

# Seed with 10 sample products, variants and images
npm run db:seed
```

### 6. Start Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📁 Project Structure

```
hair-store/
├── app/                      # Next.js App Router
│   ├── layout.tsx            # Root layout with fonts, header, footer, cookies
│   ├── page.tsx              # Home page
│   ├── produits/             # Catalogue & product details
│   │   ├── page.tsx          # Product listing with filters & sorting
│   │   └── [slug]/page.tsx   # Product detail page
│   ├── panier/               # Cart page
│   └── globals.css           # Tailwind v4 theme & global styles
├── components/               # React components
│   ├── layout/               # Header, Footer, CookieBanner
│   ├── home/                 # HeroBanner, TrustBadges, Featured, CategoryGrid, WhyUs
│   ├── products/             # ProductCard, ProductFilters, VariantSelector, ProductGallery
│   └── cart/                 # CartIcon, CartItemRow, CartSummary
├── lib/                      # Utilities & shared modules
│   ├── prisma.ts             # Prisma client singleton (@prisma/adapter-pg)
│   ├── cart-store.ts         # Zustand cart store with localStorage persistence
│   └── utils.ts              # Price & date formatters (fr-FR), slugify
├── prisma/
│   ├── schema.prisma         # Prisma schema (Product, Variant, Category, Order, OrderItem)
│   └── seed.ts               # Seed script with realistic catalog
├── public/                   # Static assets & placeholder images
└── scripts/
    ├── pg-server.js          # Local PostgreSQL server daemon
    └── generate-placeholders.js # Script to generate product images
```

---

## 💳 Testing Stripe Webhooks (Phase 3)
```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

---

## 🌐 Deployment on Vercel
1. Push your repository to GitHub.
2. Import the project in Vercel.
3. Configure Environment Variables (`DATABASE_URL`, `STRIPE_SECRET_KEY`, `RESEND_API_KEY`, etc.).
4. Add build command `npx prisma generate && next build`.
