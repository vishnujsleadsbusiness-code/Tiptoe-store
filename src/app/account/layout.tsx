import { AccountShell } from "@/components/account/AccountShell";
import { SiteShell } from "@/components/layout/SiteShell";

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return (
    <SiteShell>
      <AccountShell>{children}</AccountShell>
    </SiteShell>
  );
}
