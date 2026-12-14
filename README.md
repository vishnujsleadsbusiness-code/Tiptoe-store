# TIPTOE — Customer Storefront

**STEP INTO THE FUTURE.** A premium, futuristic footwear shop built with Next.js, featuring real-time 3D sneakers.

This project is the customer-facing website only. It has no admin dashboard and no backend. All data is mock data, and everything you do (account, bag, wishlist, orders) is saved in your browser's LocalStorage.

---

## Quick start

```bash
npm install
npm run dev
```

Open **http://localhost:3000**.

To make a production build:

```bash
npm run build
npm start
```

Requires Node.js **22.13+** (or 20.19+).

## Demo login

| Email               | Password   |
| ------------------- | ---------- |
| `demo@tiptoe.in` | `Demo@123` |

You can also click **"Use demo account"** on the login page.

The demo account already has saved addresses and a short order history: one order shipped, one delivered and one cancelled.

### Other demo flows

- **Registering a new account:** after you sign up you're asked for an email code. No email is sent; the code appears in a **"Demo inbox"** card on the verify page.
- **Forgot password:** works the same way. Enter the code from the Demo inbox, then set a new password.
- **Coupons:**

  | Code         | Discount                                   |
  | ------------ | ------------------------------------------ |
  | `SOLE10`     | 10% off (up to ₹1,500)                     |
  | `LIME20`     | 20% off orders over ₹9,999 (up to ₹3,000)  |
  | `WELCOME500` | ₹500 off orders over ₹3,999                |
  | `FREESHIP`   | Free shipping, including express           |

- **Test card:** `4242 4242 4242 4242`, any future expiry date, any CVV. No payment is processed, and only the card's last 4 digits are stored.
- **Order tracking:** an order's status moves forward with time. It is confirmed after 1 minute, processing after 5 minutes, shipped after 2 hours, out for delivery after 1 day and delivered after 2 days. You can cancel an order until it ships.

## Tech stack

Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS v4 · Three.js · React Three Fiber · @react-three/drei · Framer Motion · Zustand · React Hook Form · Zod · Lucide React

## 3D experience

- **Real GLB model:** `public/models/sneakers/variants-shoe.glb` contains three built-in material variants (midnight, beach and street). They are read from the model's `KHR_materials_variants` extension.
- **`src/three/HeroShoe.tsx`:** the floating hero sneaker. It rotates on its own, tilts as you move the mouse, has soft lighting and a contact shadow, and stays still if your system has reduced motion turned on.
- **`src/three/ShoeViewer.tsx`:** the product viewer. You can drag to rotate 360°, pinch or scroll to zoom, and use buttons to zoom, toggle auto-rotate, reset the camera and go fullscreen. It works with touch and shows a loading percentage while the model loads.
- **`src/three/ShoeCustomizer.tsx`:** a colour customiser (material variants, tint, finish, neon glow). It is not shown on any page right now; to bring it back, render `<LazyShoeCustomizer product={product} />` from `src/components/three/LazyThree.tsx` on the product page.
- **`src/components/products/Product3DCard.tsx`:** product cards that start a live 3D spin only when you hover over them or tap them. This keeps the number of active WebGL views low.
- **Loading:** all Three.js code loads only in the browser, through `next/dynamic` with `ssr: false` (see `src/components/three/LazyThree.tsx`).
- **Fallbacks:** if a product has no 3D model, your browser doesn't support WebGL, or the model fails to load, the page shows the product photo with a clear note. A photo is never presented as an interactive 3D model.
- **3D product photos:** the product images for the Vertex One line (`public/images/products/vertex-*.png`) are renders of the same GLB model.

## Features

- **Home page:** a hero slider. Slide one is the live 3D Vertex One; the others show a product in a circle with large outlined words behind it. The slider has arrows, a counter and autoplay that pauses on hover. Below it come:
  - a brand marquee and "Find the perfect pair for every step" category icons
  - a "Shop by sport" list whose images change on hover
  - a best-sellers carousel with a counter
  - a drag-to-compare slider (Midnight vs Street) and the 3D Lab
  - a weekly countdown offer (code LIME20)
  - a new-arrivals split section and a "Fresh drops" carousel
  - a features strip, a statement band and a shoppable lookbook with a brand strip
  - customer reviews

  The layout borrows ideas from a modern footwear storefront template but keeps TIPTOE's own colours and 3D.
- **Footer newsletter:** a "Stay in the loop" email signup at the top of the footer on every page (saved to LocalStorage, demo only).
- **Day / night mode:** the sun/moon button at the right end of the header (and in the mobile menu) switches between the dark and light themes. Your choice is saved in LocalStorage (`tiptoe-theme`). A small inline script applies it before the page paints, so the wrong theme never flashes.
- **Product list pages** (Shop, Men, Women, Kids, collections): a title with a live product count, and a left sidebar with a boxed "Sort By" and collapsible +/– filter groups (gender, use, product type, size, price bands plus a custom range, colour, brand). Product cards show colour swatches, a "New Style" / "Best Seller" label, rating, gender, price, "Best for" and colour count, and lift onto a raised panel on hover. A promo tile sits in the grid. There are also removable filter chips, a grid/list toggle, "load more" and a slide-out filter panel on mobile. Links like `?q=`, `?category=` and `?brand=` open the list already filtered.
- **Category pages:** Men, Women and Kids, plus 10 collection pages.
- **Product page:** 3D view and photo gallery with hover-zoom. It also has:
  - size and colour selection, both checked before adding to the bag
  - quantity, add to bag, buy now and wishlist
  - a size guide pop-up and a delivery check by PIN code
  - product details, reviews (you can write one) and related products
  - an add-to-bag bar that stays on screen on mobile
- **Bag:** a slide-out bag and a full bag page with quantity changes, removing items, a free-shipping progress bar, coupons and a price breakdown.
- **Checkout:** signing in is required. You can use a saved address or enter a new one, then pick standard or express delivery and pay by cash on delivery or the demo card. Every field is checked, and placing the order takes you to an animated confirmation page.
- **Account:** overview, profile editing, address book (add, edit, delete, set default), orders with status filters, order details with a tracking timeline, cancelling an order, wishlist, change password and sign out.
- **Other pages:** About, Contact (form), FAQ (searchable), Size guide, the four policy pages and a 404 page.
- **Quality:** layouts for mobile, tablet and desktop, keyboard and screen-reader support, reduced-motion support, Next.js `<Image>` with lazy loading, and Suspense boundaries.

## Project structure

```
src/
  app/
    (store)/     home, shop, men/women/kids, collections, product/[slug], cart, checkout,
                 order-success, wishlist, about, contact, faq, size-guide
    (auth)/      login, register, forgot-password, reset-password, verify-otp
    account/     overview, profile, addresses, orders, orders/[id], wishlist, security
    policies/    privacy, terms, shipping, returns
  components/    layout, home, products, cart, checkout, auth, account, animations, ui, three
  features/      authentication, products, cart, checkout (schemas, filters, hooks)
  three/         HeroShoe, ShoeViewer, ShoeCustomizer, ShoeModel, Scene, Lights, ProductSpinner
  store/         auth-store, cart-store, wishlist-store, product-store, order-store (+ ui, toast)
  data/          products (42 items), site config, reviews, FAQ
  lib/ types/ utils/ hooks/
public/
  models/sneakers/            GLB model
  images/products|banners|categories/
```

## Rebranding

The brand name, tagline, contact details and shipping fees are all set in one place: `siteConfig` in `src/data/site.ts`. To rename the storefront, change `name` and `shortName` there; that is how it went from SOLEVERSE to **TIPTOE**. Theme colours live in `src/app/globals.css`: `@theme` holds the dark defaults and `[data-theme="light"]` the light overrides.

## How data is stored

The stores use Zustand `persist` with `skipHydration`. `<Providers>` reloads them from LocalStorage after the page loads, so the server-rendered page and the browser's first render always match. Everything is saved under keys starting with `tiptoe-*`.

**Demo only:** passwords are stored in plain text in LocalStorage. Never do this in a real app.

## Credits

- **3D model:** "MaterialsVariantsShoe", © 2020 Shopify Inc., licensed **CC BY 4.0**, from the [Khronos glTF Sample Assets](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/MaterialsVariantsShoe). The site footer also credits it.
- **Photography:** placeholder product, banner and category photos are from [Unsplash](https://unsplash.com) under the Unsplash License. Some show real third-party brands, so replace them with your own photography before using this commercially.
- **Brands:** all brand and product names in the mock catalogue are made up.
