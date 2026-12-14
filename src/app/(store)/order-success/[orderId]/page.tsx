import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderSuccessView } from "@/components/checkout/OrderSuccessView";

export const metadata: Metadata = {
  title: "Order confirmed",
  description: "Your TIPTOE order has been placed.",
};

function Fallback() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="skeleton mx-auto h-36 w-36 rounded-full" />
      <div className="skeleton mx-auto h-10 w-2/3 rounded-xl" />
      <div className="skeleton h-64 rounded-3xl" />
    </div>
  );
}

export default function OrderSuccessPage({ params }: { params: Promise<{ orderId: string }> }) {
  return (
    <div className="container-x py-12 sm:py-16">
      <Suspense fallback={<Fallback />}>
        <OrderSuccessView params={params} />
      </Suspense>
    </div>
  );
}
