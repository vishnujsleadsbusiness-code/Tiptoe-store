import type { Metadata } from "next";
import { WishlistView } from "@/components/account/WishlistView";
import { PageHeader } from "@/components/ui/misc";

export const metadata: Metadata = {
  title: "Wishlist",
  description: "Your saved TIPTOE pairs — move them to your bag whenever you're ready.",
};

export default function WishlistPage() {
  return (
    <>
      <PageHeader eyebrow="Saved for later" title="Your wishlist" description="Pairs you love, all in one place. Pick a size and move them to your bag in one tap." />
      <div className="container-x py-12">
        <WishlistView />
      </div>
    </>
  );
}
