# PHARMACIE BOURICHE EL-HABIB

Bilingual (Arabic/French) pharmacy catalogue and order-request site built with Next.js and Supabase.

## Important before launch
This is a deployable starter implementation, not a claim that a live production service has already been provisioned. You must connect your own Supabase project and Netlify site, configure secrets, create the administrator account, test orders and verify applicable Algerian pharmacy/e-commerce rules. The site is an order-request catalogue; it does not process payments or dispense prescription-only medicines online.

## 1. Create Supabase backend
1. Create a project at https://supabase.com.
2. In SQL Editor, run `supabase/schema.sql`.
3. In Authentication > Users, create the administrator user with `Zenaguiabdelrahim@gmail.com` and a strong unique password. Confirm the email if required.
4. In Project Settings > API, copy Project URL and anon/public key.
5. The SQL creates a public `product-images` bucket. Public visitors can view product images; only the authenticated admin can upload/update/delete.
6. Keep the service-role key private. This starter does not need it in the browser.

## 2. Run locally
```bash
npm install
cp .env.example .env.local
# Fill NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY
npm run dev
```
Open http://localhost:3000. Visit `/admin` to sign in.

## 3. Deploy to Netlify
1. Push this folder to a private GitHub repository.
2. In Netlify choose Add new site > Import an existing project and connect the repository.
3. Build command: `npm run build`. Publish directory: `.next`. Install the Netlify Next.js Runtime/plugin if Netlify does not add it automatically; current Netlify Next.js integration normally detects Next.js.
4. Add environment variables in Site configuration > Environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_WHATSAPP_NUMBER` = `213655221965`
   - `NEXT_PUBLIC_ADMIN_EMAIL` = `Zenaguiabdelrahim@gmail.com`
5. Trigger a new deploy.
6. In Supabase Authentication URL Configuration, add your deployed Netlify URL to Site URL and Redirect URLs.

## 4. Add products
Sign in at `https://YOUR-SITE.netlify.app/admin`. Add French and Arabic names, descriptions, price in DA, category and upload a product image.

## 5. Production hardening checklist
- Use a unique strong admin password and enable MFA in Supabase.
- Add rate limiting / CAPTCHA to public order submission and server-side validation before accepting high-volume traffic.
- Add privacy notice and retention policy for customer name, phone and address.
- Restrict product catalogue to non-prescription products that are legally permitted for online promotion/order requests. Have the pharmacy's responsible pharmacist review categories and product claims.
- Test RLS with anonymous and admin accounts; never expose the service-role key.
- Test Arabic layout, mobile checkout, WhatsApp handoff, image uploads, and order status updates.
- Add custom domain and HTTPS through Netlify when ready.

## Logo
Place the approved pharmacy logo in the project and update the header component to use it. A text monogram placeholder is used until the actual image file is supplied in this project.
