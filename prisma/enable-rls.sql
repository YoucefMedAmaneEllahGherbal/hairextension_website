-- Enable Row Level Security (RLS) on all public tables.
-- Run this in your Supabase Dashboard: SQL Editor -> New Query -> Run.
--
-- Since no policies are added, Supabase's public PostgREST Data API (anon / authenticated roles)
-- will be blocked from reading or writing orders, customer details, products, and admin credentials.
-- Prisma connects via the direct/pooled connection using the "postgres" role (superuser/service role),
-- which bypasses RLS automatically, allowing Next.js server components and server actions to work normally.

ALTER TABLE public."Category" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Product" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."ProductImage" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."ProductVariant" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Order" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."OrderItem" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."OrderStatusHistory" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."AdminUser" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."_prisma_migrations" ENABLE ROW LEVEL SECURITY;
