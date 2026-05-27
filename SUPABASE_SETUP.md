# Supabase Setup For Juvies Supply

## 1. Create The Supabase Project

1. Go to Supabase and create a new project.
2. Open the project dashboard.
3. Go to `SQL Editor`.
4. Paste and run the full contents of `supabase-schema.sql`.

This creates:

- `products`
- `product_variants`
- `contact_messages`
- `orders`
- `order_items`

It also enables Row Level Security. Public visitors can read active products and submit contact messages. Public visitors cannot read contact messages or write orders.

## 2. Add Your Project Keys

In Supabase, go to `Project Settings` -> `API`.

Copy:

- Project URL
- anon public key or publishable key

Then edit `supabase-config.js`:

```js
window.JUVIES_SUPABASE = {
  url: "https://YOUR_PROJECT_REF.supabase.co",
  anonKey: "YOUR_SUPABASE_ANON_PUBLIC_KEY",
};
```

Do not put the service-role key in this website. The service-role key belongs only in server/webhook code.

The current local project is already configured with your Supabase URL and publishable key.

## 3. Test The Contact Form

Open `index.html`, scroll to `Contact`, and submit a test message.

If configured correctly, the message will appear in Supabase:

`Table Editor` -> `contact_messages`

If the page says `new row violates row-level security policy`, run `supabase-schema.sql` again in the SQL Editor. That error means the frontend reached Supabase, but the insert policy/grant is not active yet.

## 4. Next Step For Orders

The order tables are ready, but paid orders should be written by a Stripe webhook or Supabase Edge Function after payment succeeds.

Recommended next step:

1. Add Stripe Checkout for the cart.
2. Add a webhook endpoint for `checkout.session.completed`.
3. In that webhook, insert the paid order and order items into Supabase with the service-role key.
