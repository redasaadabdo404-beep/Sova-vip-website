SOVA CAFE — VIP ordering website

WHAT'S NEW
- Video-inspired restaurant layout: cinematic hero, premium image-led product cards, hover motion and animated gold accents.
- Tap any product to open its details, choose a size and optional extras, then add the configured item to the cart.
- Responsive Arabic RTL layout for phones, tablets and desktop.
- Cart, delivery / takeaway / dine-in checkout, and table QR support (?table=7).
- Supabase product loading and order insert are retained for the SOVA cashier workflow.

FILES
- index.html — website page
- styles.css — design and responsive layout
- app.js — menu, customizations, cart and checkout logic
- config.js — Supabase public connection settings

PUBLISH ON GITHUB PAGES
1. Extract this ZIP.
2. Upload ALL FOUR site files (index.html, styles.css, app.js, config.js) to the ROOT of your GitHub repository, replacing the old versions. Keep index.html at the repository root.
3. Open config.js and replace PASTE_SUPABASE_ANON_PUBLIC_KEY_HERE with the project's anon/public key from Supabase > Project Settings > API. Never use the service_role key in a browser.
4. Commit the changes. GitHub Pages should publish automatically if the Pages workflow is enabled.

SUPABASE
- URL is already set to the SOVA project.
- products table is read using: id, name, category, price, image, active.
- orders table receives: order_number, customer, phone, address, order_type, method, table_number, notes, items, total, status.
- Allow anonymous INSERT on public.orders and SELECT of active products on public.products. Enable Realtime on public.orders for cashier notifications.
- Online card processing is not included; Visa means card payment at pickup/delivery.

Until the public anon key is configured, the site runs in preview mode and does not submit orders. Use the final deployed URL to create the QR code.
