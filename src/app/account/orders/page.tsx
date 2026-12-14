import type { Metadata } from "next";
import { OrdersView } from "@/components/account/OrdersView";

export const metadata: Metadata = { title: "My orders" };

export default function Page() {
  return <OrdersView />;
}
