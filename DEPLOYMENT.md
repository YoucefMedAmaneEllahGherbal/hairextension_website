# Production Deployment Guide – Hair Store

This document provides a comprehensive, production-grade checklist and step-by-step instructions for deploying the **Hair Store** e-commerce application to production on [Vercel](https://vercel.com) using [Supabase](https://supabase.com), [Stripe](https://stripe.com), [Resend](https://resend.com), and optionally [Upstash Redis](https://upstash.com).

---

## 1. Architectural Stack Overview

- **Framework**: Next.js 16 (App Router, Turbopack, Cache Components, React 19)
- **Database**: PostgreSQL hosted on Supabase (accessed via Prisma 7 with `@prisma/adapter-pg`)
- **Payments**: Stripe Checkout with Webhook fulfillment (`checkout.session.completed`, `checkout.session.expired`, etc.)
- **Emails & Receipts**: Resend API with server-generated PDF receipts via `@react-pdf/renderer`
- **Asset Storage**: Supabase Storage (`products` public bucket)
- **Rate Limiting**: Upstash Redis (distributed serverless sliding-window) with automatic in-memory fallback
- **Authentication**: Custom stateless signed JWT (`jose`) in `httpOnly`, `Secure`, `SameSite=Lax` cookies for the `/admin` back-office

---

## 2. Environment Variables Reference

Configure the following environment variables in your Vercel Project Settings (**Settings > Environment Variables**):

| Variable | Required | Scope | Description & Example |
| :--- | :---: | :---: | :--- |
| `DATABASE_URL` | **Yes** | Server | Supabase Transaction Pooler (port 6543) with `pgbouncer=true`. Example: `postgresql://postgres.[ref]:[pwd]@aws-0-[region].pooler.supabase.com:6543/postgres?pgbouncer=true&sslmode=require` |
| `DIRECT_URL` | **Yes** | Server | Supabase Direct Session connection (port 5432) used exclusively for Prisma migrations. Example: `postgresql://postgres.[ref]:[pwd]@aws-0-[region].pooler.supabase.com:5432/postgres?sslmode=require` |
| `NEXT_PUBLIC_SITE_URL` | **Yes** | Client/Server | Canonical public production URL without trailing slash. Example: `https://www.luxe-hair.fr` |
| `STRIPE_SECRET_KEY` | **Yes** | Server | Stripe Live Secret Key. Example: `sk_live_51...` |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | **Yes** | Client/Server | Stripe Live Publishable Key. Example: `pk_live_51...` |
| `STRIPE_WEBHOOK_SECRET` | **Yes** | Server | Stripe Live Webhook Signing Secret. Example: `whsec_...` |
| `RESEND_API_KEY` | **Yes** | Server | Resend Production API Key. Example: `re_...` |
| `EMAIL_FROM` | **Yes** | Server | Sender email with verified domain. Example: `Luxe Hair Paris <commandes@luxe-hair.fr>` |
| `SHOP_OWNER_EMAIL` | **Yes** | Server | Owner email to receive order alerts & contact form messages. Example: `direction@luxe-hair.fr` |
| `SHOP_NAME` | No | Server | Display shop name. Defaults to `Luxe Hair Paris`. |
| `SHOP_CONTACT_EMAIL` | No | Server | Public contact email. Defaults to `contact@luxe-hair.fr`. |
| `SUPABASE_URL` | **Yes** | Server | Supabase Project URL. Example: `https://[ref].supabase.co` |
| `NEXT_PUBLIC_SUPABASE_URL`| **Yes** | Client/Server | Supabase Project URL for client-side image URLs. |
| `SUPABASE_SERVICE_ROLE_KEY`| **Yes** | Server | Supabase Service Role Key (used only server-side for admin image uploads). **Never expose to the client.** |
| `AUTH_SECRET` | **Yes** | Server | 32+ character random secret for signing admin JWT sessions. Generate with `openssl rand -base64 32`. |
| `ADMIN_EMAIL` | No | Build/Seed | Email used when seeding the initial admin account. |
| `ADMIN_PASSWORD` | No | Build/Seed | Initial password used when seeding the initial admin account. |
| `UPSTASH_REDIS_REST_URL` | Optional | Server | Upstash Redis REST URL for distributed rate limiting. Example: `https://[id].upstash.io` |
| `UPSTASH_REDIS_REST_TOKEN` | Optional | Server | Upstash Redis REST Token. |

---

## 3. Supabase Database & Storage Setup

### 3.1. Database Migration
In your local terminal with direct network access or inside a CI/CD pipeline, apply all Prisma migrations to your live Supabase database:

```bash
# Using the DIRECT_URL direct session connection
npx prisma migrate deploy
```

### 3.2. Order Sequence & RLS Verification
1. Open the **SQL Editor** in your Supabase Dashboard.
2. Confirm the PostgreSQL sequence for human-friendly order numbers exists:
   ```sql
   CREATE SEQUENCE IF NOT EXISTS order_number_seq START 1000;
   ```
3. Run `prisma/enable-rls.sql` to enforce Row Level Security on all tables, ensuring no direct unauthorized read/write access via Supabase public APIs.

### 3.3. Supabase Storage Bucket
1. Navigate to **Storage** in the Supabase Dashboard.
2. Verify or create a public bucket named: `products`.
3. Set the bucket to **Public** so product images are accessible via CDN URLs.

---

## 4. Stripe Production Setup

### 4.1. Live Mode Verification
Ensure you switch to Stripe **Live Mode** in your Stripe Dashboard.

### 4.2. Create Live Webhook Endpoint
1. Go to **Developers > Webhooks** in the Stripe Dashboard.
2. Click **Add destination** / **Add endpoint**.
3. **Endpoint URL**: `https://www.yourdomain.fr/api/stripe/webhook`
4. **Select events to listen to**:
   - `checkout.session.completed`
   - `checkout.session.expired`
   - `checkout.session.async_payment_succeeded`
   - `checkout.session.async_payment_failed`
5. Reveal the **Signing Secret** (`whsec_...`) and paste it as `STRIPE_WEBHOOK_SECRET` in Vercel.

---

## 5. Resend Email & Domain Setup

1. In the [Resend Dashboard](https://resend.com/domains), click **Add Domain** and enter your production domain (e.g. `luxe-hair.fr`).
2. Add the generated DNS records (DKIM, SPF, and MX / DMARC) in your domain registrar (e.g., OVH, Cloudflare, Namecheap).
3. Wait for Resend to verify the domain (status: *Verified*).
4. Update `EMAIL_FROM` in Vercel to:
   ```
   Luxe Hair Paris <commandes@yourdomain.fr>
   ```

---

## 6. Upstash Redis (Recommended for Production)

1. Create a serverless Redis database on [Upstash](https://console.upstash.com/).
2. Copy the **REST URL** and **REST Token**.
3. Add `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` to Vercel environment variables.
4. Distributed sliding-window rate limiting will automatically activate for checkout, contact form, and admin login.

---

## 7. Legal Information Pre-Launch Checklist

Before launching to the French public, open [`lib/shop-config.ts`](file:///c:/Users/Admin/Desktop/Nabil extension/hair-store/lib/shop-config.ts) and replace all `[À COMPLÉTER]` placeholders with your actual company details:

- [ ] **SIRET**: 14-digit French registration number
- [ ] **RCS**: City and registration identifier
- [ ] **TVA Intracommunautaire**: EU VAT number (or state `Franchise en base de TVA, art. 293 B du CGI`)
- [ ] **Address**: Legal head office address (`addressLine1`, `postalCode`, `city`)
- [ ] **Phone**: Customer service telephone number
- [ ] **Directeur de la publication**: Full legal name
- [ ] **DPO / Contact Données Personnelles**: Email or contact name for GDPR requests
- [ ] **Médiateur de la consommation**: Name, website, and physical address of the approved consumer mediator
- [ ] **Adresse de retour**: Physical return warehouse address for customer product returns

---

## 8. Vercel Deployment Steps

1. Push your repository to GitHub / GitLab / Bitbucket.
2. In Vercel, click **Add New... > Project** and import the repository.
3. Configure the project:
   - **Framework Preset**: Next.js
   - **Root Directory**: `./`
   - **Build Command**: `prisma generate && next build`
   - **Install Command**: `npm install`
4. Add all required Environment Variables from Section 2.
5. Click **Deploy**.
6. Under **Settings > Domains**, attach your custom domain (e.g., `www.luxe-hair.fr` and redirect `luxe-hair.fr` to `www.luxe-hair.fr`).

---

## 9. Post-Deployment Smoke Test (5-Minute Checklist)

Follow these steps on the live production URL to verify end-to-end functionality:

1. **Catalog & Navigation**:
   - Visit the homepage: check images, hero banner, featured products, and categories.
   - Navigate to `/produits`: filter by category, open a product detail page.
   - Verify that "Prix TTC" is clearly displayed and prices are properly formatted in `fr-FR` (`189,00 €`).
2. **Cart & Checkout**:
   - Add a product to the cart. Verify the cart slideover drawer opens smoothly.
   - Proceed to `/commande`. Check that the mandatory CGV checkbox is required.
   - Try submitting with empty fields: verify clear French validation error messages.
   - Fill in details and click "Procéder au paiement sécurisé": verify redirect to Stripe Checkout.
3. **Payment & Webhook**:
   - Complete a payment using a real live card (or small live amount).
   - Verify immediate redirect to `/commande/succes?session_id=...`.
   - Confirm the order status shows "Payée" with a generated order number (e.g., `HE-1001`).
   - Click "Télécharger le reçu (PDF)" to ensure PDF generation works seamlessly.
4. **Emails**:
   - Check the customer inbox for the order confirmation email with the attached PDF receipt.
   - Check the shop owner inbox (`SHOP_OWNER_EMAIL`) for the new order notification.
5. **Admin Back-Office**:
   - Navigate to `/admin/login`.
   - Log in with your admin credentials.
   - Verify the dashboard displays the new order with the correct status (`PAYEE`).
   - Open the order details, add an internal note, mark the order as `EXPEDIEE` with a tracking number (e.g., Colissimo).
   - Verify that `/admin` routes reject unauthenticated access and redirect to `/admin/login`.
6. **Legal & GDPR**:
   - Check footer links: `/mentions-legales`, `/cgv`, `/politique-de-confidentialite`, `/retours-remboursements`, `/livraison`, `/contact`.
   - Submit the contact form at `/contact` and verify receipt in the owner mailbox.
   - Open cookie preferences using "Gérer les cookies" in the footer, test accepting/refusing cookies.
