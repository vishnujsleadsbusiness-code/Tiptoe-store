export interface FaqGroup {
  id: string;
  title: string;
  items: { q: string; a: string }[];
}

export const faqGroups: FaqGroup[] = [
  {
    id: "orders",
    title: "Orders",
    items: [
      {
        q: "How do I place an order?",
        a: "Pick your size and colour on any product page, add it to your bag and head to checkout. You'll need to sign in (or use the one-click demo login) so your order appears in your account.",
      },
      {
        q: "Can I cancel my order?",
        a: "Yes — orders can be cancelled from My Account → Orders until they are shipped. Once shipped, you can refuse delivery or request a return after it arrives.",
      },
      {
        q: "How do I track my order?",
        a: "Go to My Account → Orders and open any order to see a live tracking timeline from Order Placed through to Delivered.",
      },
      {
        q: "Can I change my shipping address after ordering?",
        a: "Contact our care team before the order is shipped and we'll update it for you. After dispatch the courier can only deliver to the original address.",
      },
    ],
  },
  {
    id: "shipping",
    title: "Shipping",
    items: [
      {
        q: "How much does shipping cost?",
        a: "Standard shipping is free on orders above ₹2,999; below that it's ₹149. Express delivery costs ₹299, or is free with the FREESHIP coupon.",
      },
      {
        q: "How long will delivery take?",
        a: "Standard delivery takes 4–6 business days and express delivery 1–2 business days to most pin codes across India. Remote areas may take 2–3 extra days.",
      },
      {
        q: "Do you deliver across India?",
        a: "We deliver to 28,000+ pin codes. Enter your PIN code at checkout to confirm serviceability.",
      },
    ],
  },
  {
    id: "returns",
    title: "Returns & exchanges",
    items: [
      {
        q: "What is your return policy?",
        a: "You can return or exchange unworn shoes in their original box within 30 days of delivery. Return pickup is free for exchanges and size swaps.",
      },
      {
        q: "When will I get my refund?",
        a: "Refunds are issued within 5–7 business days of the returned pair passing our quality check — to the original payment method, or to your bank account for cash-on-delivery orders.",
      },
    ],
  },
  {
    id: "sizing",
    title: "Sizing",
    items: [
      {
        q: "What size system do you use?",
        a: "All sizes are listed in UK sizing. Our size guide converts them to US, EU and foot length in centimetres.",
      },
      {
        q: "I'm between sizes — what should I choose?",
        a: "Go half a size up for running and basketball shoes, and choose your usual or half a size down for leather formal shoes, which stretch slightly with wear.",
      },
      {
        q: "How do kids' sizes work?",
        a: "Kids' sizes ending in C are for younger children (UK 10C–13C) and sizes ending in Y are youth sizes (UK 1Y–2Y). Leave about a thumb's width of room for growing feet.",
      },
    ],
  },
  {
    id: "3d",
    title: "3D viewer",
    items: [
      {
        q: "How does the 3D viewer work?",
        a: "Products marked 3D have a real 3D model. Drag to rotate 360°, scroll or pinch to zoom, toggle auto-rotation, reset the camera or go fullscreen.",
      },
      {
        q: "Why don't all products have a 3D view?",
        a: "We only show 3D for styles where we have an accurate model. Other products show high-resolution photography instead — we never present a photo as a 3D model.",
      },
      {
        q: "Which colours does Vertex One come in?",
        a: "Vertex One comes in three colourways — Midnight, Beach and Street. Each one has its own product page with an interactive 3D view.",
      },
      {
        q: "The 3D viewer isn't loading — what can I do?",
        a: "The viewer needs WebGL. Try updating your browser or enabling hardware acceleration. If 3D isn't supported we automatically show product photos instead.",
      },
    ],
  },
  {
    id: "payments",
    title: "Payments",
    items: [
      {
        q: "Which payment methods do you accept?",
        a: "This is a demo store: you can choose cash on delivery (₹49 fee) or a demo card payment. No real payment is ever processed.",
      },
      {
        q: "Are my card details stored?",
        a: "No. The demo checkout validates card details in your browser and only keeps the last four digits for your order record.",
      },
      {
        q: "How do coupon codes work?",
        a: "Enter a code like SOLE10, WELCOME500, LIME20 or FREESHIP in your bag or at checkout. Some coupons need a minimum order value.",
      },
    ],
  },
];
