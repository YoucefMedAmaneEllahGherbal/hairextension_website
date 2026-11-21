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

## ✉️ Transactional Emails & PDF Receipts (Phase 4)

Transactional emails are powered by **Resend** and include an attached **PDF receipt** generated server-side with `pdf-lib`.

### 1. Configure Resend in `.env`
Add your API key and email addresses:
```env
RESEND_API_KEY="re_..."
EMAIL_FROM="Luxe Hair <onboarding@resend.dev>"
SHOP_OWNER_EMAIL="proprietaire@votreboutique.fr"
SHOP_NAME="Luxe Hair Paris"
SHOP_CONTACT_EMAIL="contact@luxe-hair.fr"
```

### 2. Local Testing with Resend Sandbox
- By default, unverified accounts can use `EMAIL_FROM="Luxe Hair <onboarding@resend.dev>"`.
- **Sandbox Limitation**: Resend only sends emails to the verified email address associated with your Resend account.
- If `RESEND_API_KEY` is omitted or invalid during development, the order flow will **not** crash or fail: the payment is confirmed, stock is updated, and an informative log message is output to the console.

### 3. Visual Email & PDF Preview Tool (Dev Only)
A dedicated preview dashboard is available in development mode at:
```
http://localhost:3000/api/dev/email-preview
```
From this interface, you can:
- Preview the **Customer Confirmation Email** HTML with French vouvoiement, order summary, and shipping address.
- Preview the **Store Owner Notification Email** HTML with full customer contact information and order notes.
- Toggle the **Stock Alert Banner** (`needsAttention = true`) in the owner notification email.
- Download and inspect the **PDF Receipt** (`Recu-HE-XXXX.pdf`) formatted for A4 with the brand palette, itemized table, and VAT breakdown.

*(This route returns HTTP 404 in production mode `NODE_ENV=production`.)*

### 4. Production Domain Verification (DNS)
To send emails to your actual customers in production:
1. Log in to [Resend Dashboard](https://resend.com) -> **Domains** -> **Add Domain**.
2. Add your custom domain (e.g., `luxe-hair.fr`).
3. Configure the provided DNS records in your domain registrar / DNS provider:
   - **DKIM**: TXT record (`resend._domainkey`) for cryptographic email signing.
   - **SPF**: TXT record pointing to `include:amazonses.com` (or Resend's designated SPF record).
   - **DMARC**: TXT record `_dmarc.yourdomain.com` with `v=DMARC1; p=none;` (or `p=quarantine`).
   - **MX**: MX record for inbound routing if configured.
4. Once verified (green status in Resend), update `EMAIL_FROM` in your production environment variables (e.g. `Luxe Hair <commandes@luxe-hair.fr>`).

---

## 🛡️ Order Processing & Concurrency Hardening
- **Race-Safe Order Numbers**: Order numbers (e.g. `HE-1042`) are generated atomically from a dedicated PostgreSQL sequence (`order_number_seq`), with an automated retry loop on unique constraint collisions.
- **Idempotent Payment Confirmation**: `markOrderPaid` handles payment confirmation atomically within a database transaction. Whether the Stripe webhook or the customer's browser lands on `/commande/succes` first, the transition to `PAYEE` is executed exactly once.
- **Safe Stock Decrements**: Inventory decrements use conditional bounds `Math.max(0, Math.min(variant.stock, quantity))`, ensuring stock can never drop below zero. If an item has insufficient stock due to high demand, the order is marked `PAYEE` and flagged with `needsAttention = true` so the store owner can promptly resolve inventory.
- **Single Email Dispatch**: The `emailsSentAt` timestamp guarantees that confirmation emails and PDF receipts are dispatched exactly once per order.

---

## 🔐 Admin Panel & Order Fulfillment (Phase 5)

The administration interface is located at `/admin` and protected by custom JWT authentication (`jose`) in `httpOnly` secure cookies.

### 1. Initial Setup & First Login
1. Configure `AUTH_SECRET` in `.env`:
   ```env
   AUTH_SECRET="your-super-secret-auth-key-at-least-32-characters-long"
   ```
2. Seed the database to create the default administrator account:
   ```bash
   npm run db:seed
   ```
   Default credentials:
   - **Email**: `admin@votreboutique.fr`
   - **Password**: `changeme123`
3. Navigate to [http://localhost:3000/admin/login](http://localhost:3000/admin/login).
4. **Mandatory First Login Password Change**: The seed admin user has the `mustChangePassword` flag set to `true`. Upon logging in, you will be automatically redirected to `/admin/changer-mot-de-passe` to set a secure personal password (minimum 12 characters).

### 2. Supabase Storage Setup (Product Images)
Product images are uploaded and optimized server-side via `sharp` (converted to WebP, resized to max 1600px) and stored in Supabase Storage.

1. Go to your **Supabase Dashboard** -> **Storage**.
2. Click **New bucket**.
3. Name the bucket **`products`**.
4. Check **Public bucket** (so public catalog image URLs can be rendered by browsers).
5. Add your Supabase credentials to `.env`:
   ```env
   SUPABASE_URL="https://[project-ref].supabase.co"
   NEXT_PUBLIC_SUPABASE_URL="https://[project-ref].supabase.co"
   SUPABASE_SERVICE_ROLE_KEY="eyJhbGciOi..."
   ```
   *(The `SUPABASE_SERVICE_ROLE_KEY` is kept strictly server-side and never exposed to the client).*

### 3. Order Fulfillment Workflow
- **Order Listing** (`/admin/commandes`): By default displays active orders (`PAYEE`, `EN_PREPARATION`, `EXPEDIEE`, `LIVREE`), with search and status filtering.
- **Order Processing** (`/admin/commandes/[id]`):
  - Progression buttons: `PAYEE` &rarr; `EN_PREPARATION` &rarr; `EXPEDIEE` &rarr; `LIVREE`.
  - When marking `EXPEDIEE`, a modal prompts for carrier (Colissimo, Chronopost, etc.) and optional tracking number. This atomically dispatches a French shipping confirmation email to the customer with their tracking info.
  - Printable delivery slip (`/admin/commandes/[id]/bordereau`) with clean A4 print styles.
  - Downloadable PDF receipt (`/admin/commandes/[id]/recu`).
  - Warning banner if customer confirmation email was not sent, with a retry button.

### 4. Row Level Security (RLS)
The migration adds the `OrderStatusHistory` table. To keep Supabase's public PostgREST API locked down:
Run the updated `prisma/enable-rls.sql` in your **Supabase SQL Editor**:
```sql
ALTER TABLE public."OrderStatusHistory" ENABLE ROW LEVEL SECURITY;
```

---

## 🌐 Deployment on Vercel
1. Push your repository to GitHub.
2. Import the project in Vercel.
3. Configure Environment Variables (`DATABASE_URL`, `STRIPE_SECRET_KEY`, `RESEND_API_KEY`, etc.).
4. Add build command `npx prisma generate && next build`.
