-- Juvies Supply Fresh Database Schema
-- Clean setup for new Supabase project with proper API enablement

create extension if not exists "pgcrypto";

-- ============================================================================
-- PRODUCTS TABLE
-- ============================================================================
create table if not exists public.products (
  id text primary key,
  slug text not null unique,
  name text not null,
  description text,
  price_cents integer not null check (price_cents >= 0),
  currency text not null default 'usd',
  image_url text,
  status text not null default 'active' check (status in ('active', 'draft', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================================
-- PRODUCT VARIANTS TABLE
-- ============================================================================
create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.products(id) on delete cascade,
  sku text unique,
  size text not null,
  color text not null default 'Black',
  stock integer not null default 0 check (stock >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- CONTACT MESSAGES TABLE
-- ============================================================================
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  email text not null,
  phone text,
  subject text not null default 'General',
  message text not null,
  consent boolean not null default false,
  status text not null default 'new' check (status in ('new', 'read', 'replied', 'archived')),
  page_url text,
  user_agent text
);

-- ============================================================================
-- ORDERS TABLE
-- ============================================================================
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  stripe_checkout_session_id text unique,
  stripe_payment_intent_id text unique,
  customer_email text,
  customer_name text,
  status text not null default 'pending' check (status in ('pending', 'paid', 'cancelled', 'refunded')),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid', 'paid', 'failed', 'refunded')),
  fulfillment_status text not null default 'unfulfilled' check (fulfillment_status in ('unfulfilled', 'packed', 'shipped', 'delivered', 'returned')),
  currency text not null default 'usd',
  subtotal_cents integer not null default 0 check (subtotal_cents >= 0),
  shipping_cents integer not null default 0 check (shipping_cents >= 0),
  tax_cents integer not null default 0 check (tax_cents >= 0),
  total_cents integer not null default 0 check (total_cents >= 0),
  shipping_address jsonb,
  billing_address jsonb,
  metadata jsonb not null default '{}'::jsonb
);

-- ============================================================================
-- ORDER ITEMS TABLE
-- ============================================================================
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id text references public.products(id),
  variant_id uuid references public.product_variants(id),
  product_name text not null,
  size text,
  color text,
  quantity integer not null check (quantity > 0),
  unit_price_cents integer not null check (unit_price_cents >= 0),
  total_price_cents integer not null check (total_price_cents >= 0)
);

-- ============================================================================
-- ENABLE ROW LEVEL SECURITY
-- ============================================================================
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.contact_messages enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- ============================================================================
-- GRANT PERMISSIONS (Essential for API access!)
-- ============================================================================
grant usage on schema public to anon, authenticated;
grant select on public.products to anon, authenticated;
grant select on public.product_variants to anon, authenticated;
grant insert on public.contact_messages to anon, authenticated;

-- ============================================================================
-- ROW LEVEL SECURITY POLICIES
-- ============================================================================

-- Products: Public can read active products
drop policy if exists "Public can read active products" on public.products;
create policy "Public can read active products"
on public.products
for select
to anon, authenticated
using (status = 'active');

-- Product Variants: Public can read active variants
drop policy if exists "Public can read active variants" on public.product_variants;
create policy "Public can read active variants"
on public.product_variants
for select
to anon, authenticated
using (
  active = true
  and exists (
    select 1
    from public.products
    where products.id = product_variants.product_id
      and products.status = 'active'
  )
);

-- Contact Messages: Allow submissions with validation
drop policy if exists "Anyone can submit contact messages" on public.contact_messages;
create policy "Anyone can submit contact messages"
on public.contact_messages
for insert
to anon, authenticated
with check (
  consent = true
  and length(trim(name)) between 2 and 120
  and length(trim(email)) between 5 and 254
  and position('@' in email) > 1
  and length(trim(message)) between 5 and 4000
);

-- Contact Messages: Block reads from anon users
drop policy if exists "No public read access" on public.contact_messages;
create policy "No public read access"
on public.contact_messages
for select
to anon, authenticated
using (false);

-- Orders: No anon policies (use service role for server-side operations)
-- Order Items: No anon policies (use service role for server-side operations)

-- ============================================================================
-- SEED DATA
-- ============================================================================

insert into public.products (id, slug, name, description, price_cents, currency, image_url, status)
values
  ('hoodie', 'heavy-oversized-hoodie', 'Heavy Oversized Hoodie', 'Heavyweight pullover hoodie with a boxy slightly cropped fit.', 8800, 'usd', 'assets/hoodie-product.png', 'active'),
  ('jacket', 'zip-hooded-jacket', 'Zip Hooded Jacket', 'Boxy zip hooded jacket with structured hood and metal zipper.', 11200, 'usd', 'assets/zip-hoodie-product.png', 'active'),
  ('tee', 'core-structured-tee', 'Core Structured Tee', 'Heavyweight structured tee with dropped shoulders.', 4800, 'usd', 'assets/tee-product.png', 'active')
on conflict (id) do update
set
  slug = excluded.slug,
  name = excluded.name,
  description = excluded.description,
  price_cents = excluded.price_cents,
  currency = excluded.currency,
  image_url = excluded.image_url,
  status = excluded.status,
  updated_at = now();

insert into public.product_variants (product_id, sku, size, color, stock, active)
values
  ('hoodie', 'JUV-HOODIE-BLK-S', 'S', 'Black', 0, true),
  ('hoodie', 'JUV-HOODIE-BLK-M', 'M', 'Black', 0, true),
  ('hoodie', 'JUV-HOODIE-BLK-L', 'L', 'Black', 0, true),
  ('hoodie', 'JUV-HOODIE-BLK-XL', 'XL', 'Black', 0, true),
  ('jacket', 'JUV-ZIP-BLK-S', 'S', 'Black', 0, true),
  ('jacket', 'JUV-ZIP-BLK-M', 'M', 'Black', 0, true),
  ('jacket', 'JUV-ZIP-BLK-L', 'L', 'Black', 0, true),
  ('jacket', 'JUV-ZIP-BLK-XL', 'XL', 'Black', 0, true),
  ('tee', 'JUV-TEE-BLK-S', 'S', 'Black', 0, true),
  ('tee', 'JUV-TEE-BLK-M', 'M', 'Black', 0, true),
  ('tee', 'JUV-TEE-BLK-L', 'L', 'Black', 0, true),
  ('tee', 'JUV-TEE-BLK-XL', 'XL', 'Black', 0, true)
on conflict (sku) do nothing;
