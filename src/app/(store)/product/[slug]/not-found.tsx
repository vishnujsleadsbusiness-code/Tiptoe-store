import { SearchX } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/misc";

export default function ProductNotFound() {
  return (
    <div className="container-x py-24">
      <EmptyState
        icon={<SearchX className="h-7 w-7" />}
        title="We couldn't find that shoe"
        description="It may have sold out or the link might be incorrect."
        action={<ButtonLink href="/shop">Browse all shoes</ButtonLink>}
      />
    </div>
  );
}
