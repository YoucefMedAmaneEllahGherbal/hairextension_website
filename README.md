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

### 4. Database Setup (Supabase PostgreSQL)

Configure your `.env` with your Supabase database credentials:
- **`DATABASE_URL`**: Supabase transaction pooler (port 6543, with `?pgbouncer=true&sslmode=require`) used by the Next.js runtime.
- **`DIRECT_URL`**: Supabase session pooler or direct connection (port 5432, `?sslmode=require`) used by Prisma CLI for migrations.

```env
DATABASE_URL="postgresql://postgres.[project-ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres?pgbouncer=true&sslmode=require"
DIRECT_URL="postgresql://postgres.[project-ref]:[password]@aws-0-[region].pooler.supabase.com:5432/postgres?sslmode=require"
```

### 5. Run Migrations & Seed Database
```bash
# Run Prisma migrations to create tables on Supabase
npx prisma migrate dev --name init

# Seed database with sample products and admin user
npm run db:seed
```

### 6. Enable Row Level Security (RLS) on Supabase
To ensure Supabase's public PostgREST API doesn't expose customer data or order details to anonymous requests:
1. Open your **Supabase Dashboard** -> **SQL Editor**.
2. Click **New query**.
3. Copy and paste the contents of `prisma/enable-rls.sql`.
4. Click **Run**.

Prisma connects with the `postgres` role which bypasses RLS, so the web application operates without restriction while protecting sensitive customer data from the public API.

### 7. Start Development Server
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
│   ├── seed.ts               # Seed script with realistic catalog
│   └── enable-rls.sql        # Supabase RLS lockdown script
├── public/                   # Static assets & placeholder images
└── scripts/
    └── generate-placeholders.js # Script to generate product images
```

---

## 💳 Testing Stripe Checkout & Webhook (Windows)

### 1. Configure Stripe API Keys in `.env`
Ensure your `.env` contains your Stripe test mode keys:
```env
STRIPE_SECRET_KEY="sk_test_..."
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
```

### 2. Install Stripe CLI on Windows
You can install the Stripe CLI using Scoop, Chocolatey, or direct download:
```powershell
# Using Scoop:
scoop bucket add stripe https://github.com/stripe/scoop-stripe-cli.git
scoop install stripe

# Or using Chocolatey:
choco install stripe-cli
```

### 3. Log in to Stripe CLI
```powershell
stripe login
```

### 4. Listen & Forward Webhook Events
Run the listener in a separate terminal:
```powershell
stripe listen --forward-to localhost:3000/api/stripe/webhook
```
The CLI will print your local webhook signing secret (e.g., `whsec_abc123...`). Copy this secret to `STRIPE_WEBHOOK_SECRET` in your `.env`.

### 5. Stripe Test Payment Cards
- **Successful Payment**: `4242 4242 4242 4242` (Expiry: any future date, CVC: any 3 digits)
- **Declined Card**: `4000 0000 0000 0002` (Simulates card decline)
- **3D Secure Authentication**: `4000 0000 0000 3155` (Triggers 3DS challenge)

---

## 🌐 Deployment on Vercel
1. Push your repository to GitHub.
2. Import the project in Vercel.
3. Configure Environment Variables (`DATABASE_URL`, `STRIPE_SECRET_KEY`, `RESEND_API_KEY`, etc.).
4. Add build command `npx prisma generate && next build`.
