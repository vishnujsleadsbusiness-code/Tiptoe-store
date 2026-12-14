"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { useCurrentUser } from "@/store/auth-store";
import { useHydrated } from "@/store/hydration-store";
import type { User } from "@/types";

/**
 * Client-side guard for demo auth. Waits for LocalStorage hydration,
 * then redirects guests to /login?redirect=<current path>.
 */
export function RequireAuth({ children, fallback }: { children: (user: User) => ReactNode; fallback?: ReactNode }) {
  const hydrated = useHydrated();
  const user = useCurrentUser();
  const router = useRouter();

  useEffect(() => {
    if (hydrated && !user) {
      const redirect = window.location.pathname + window.location.search;
      router.replace(`/login?redirect=${encodeURIComponent(redirect)}`);
    }
  }, [hydrated, user, router]);

  if (!hydrated || !user) {
    return (
      fallback ?? (
        <div className="flex min-h-[50vh] items-center justify-center text-muted" role="status">
          <LoaderCircle className="mr-2 h-5 w-5 animate-spin text-lime" /> Loading your account…
        </div>
      )
    );
  }
  return <>{children(user)}</>;
}
