import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderDetail, OrderDetailSkeleton } from "@/components/account/OrderDetail";

export const metadata: Metadata = { title: "Order details" };

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<OrderDetailSkeleton />}>
      <OrderDetail params={params} />
    </Suspense>
  );
}
