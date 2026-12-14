import Link from "next/link";
import { siteConfig } from "@/data/site";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("h-8 w-8", className)} aria-hidden>
      <rect width="32" height="32" rx="9" className="fill-lime" />
      <path
        d="M7 20.5c3.2.6 6.4-.2 9.2-2.2l3.6-2.6c1.6-1.1 3.6-1.3 5.2-.4l.6.3c.4.2.4.8 0 1l-7.4 4.6c-2.6 1.6-5.6 2.4-8.6 2.2L7 23.2v-2.7Z"
        className="fill-onlime"
      />
      <path d="M9 13.5 14.5 9l2.2 2.6-4.4 3.6L9 13.5Z" className="fill-onlime" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("group flex items-center gap-2.5", className)} aria-label={`${siteConfig.name} home`}>
      <LogoMark className="transition-transform duration-300 group-hover:-rotate-12" />
      <span className="font-display text-lg font-bold tracking-[0.18em]">{siteConfig.name}</span>
    </Link>
  );
}
