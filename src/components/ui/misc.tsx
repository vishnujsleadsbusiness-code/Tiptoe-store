import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronRight, Minus, Plus, Star } from "lucide-react";
import { cn, discountPercent, formatINR } from "@/lib/utils";

export function Rating({ value, count, size = "sm", className }: { value: number; count?: number; size?: "sm" | "md"; className?: string }) {
  const px = size === "sm" ? "h-3.5 w-3.5" : "h-4.5 w-4.5";
  return (
    <div className={cn("flex items-center gap-1.5", className)} aria-label={`Rated ${value} out of 5`}>
      <div className="flex">
        {[1, 2, 3, 4, 5].map((i) => {
          const fill = Math.max(0, Math.min(1, value - (i - 1)));
          return (
            <span key={i} className={cn("relative", px)}>
              <Star className={cn("absolute inset-0 text-white/15", px)} fill="currentColor" strokeWidth={0} />
              <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
                <Star className={cn("text-lime", px)} fill="currentColor" strokeWidth={0} />
              </span>
            </span>
          );
        })}
      </div>
      <span className={cn("font-medium text-white", size === "sm" ? "text-xs" : "text-sm")}>{value.toFixed(1)}</span>
      {count !== undefined && <span className={cn("text-subtle", size === "sm" ? "text-xs" : "text-sm")}>({count})</span>}
    </div>
  );
}

export function Price({ price, originalPrice, size = "md", className }: { price: number; originalPrice?: number; size?: "sm" | "md" | "lg"; className?: string }) {
  const off = originalPrice ? discountPercent(price, originalPrice) : 0;
  return (
    <div className={cn("flex flex-wrap items-baseline gap-x-2 gap-y-0.5", className)}>
      <span className={cn("font-display font-semibold text-white", size === "lg" ? "text-3xl" : size === "md" ? "text-lg" : "text-base")}>
        {formatINR(price)}
      </span>
      {off > 0 && originalPrice && (
        <>
          <span className={cn("text-subtle line-through", size === "lg" ? "text-lg" : "text-sm")}>{formatINR(originalPrice)}</span>
          <span className={cn("font-semibold text-lime", size === "lg" ? "text-base" : "text-xs")}>{off}% off</span>
        </>
      )}
    </div>
  );
}

export function Badge({ children, tone = "default", className }: { children: ReactNode; tone?: "default" | "lime" | "danger" | "outline" | "violet"; className?: string }) {
  const tones = {
    violet: "bg-violet text-snow",
    default: "bg-white/10 text-white",
    lime: "bg-lime text-onlime",
    danger: "bg-danger text-snow",
    outline: "border border-white/20 text-white",
  };
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider", tones[tone], className)}>
      {children}
    </span>
  );
}

export function QuantitySelector({
  value,
  onChange,
  min = 1,
  max = 10,
  size = "md",
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  size?: "sm" | "md";
}) {
  const h = size === "sm" ? "h-9" : "h-12";
  const w = size === "sm" ? "w-9" : "w-11";
  return (
    <div className={cn("inline-flex items-center rounded-full border border-line bg-surface", h)}>
      <button
        type="button"
        className={cn("flex h-full items-center justify-center rounded-l-full text-muted transition hover:text-white disabled:opacity-30", w)}
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label="Decrease quantity"
      >
        <Minus className="h-4 w-4" />
      </button>
      <span className="min-w-8 text-center text-sm font-semibold tabular-nums" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        className={cn("flex h-full items-center justify-center rounded-r-full text-muted transition hover:text-white disabled:opacity-30", w)}
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label="Increase quantity"
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  className,
  dot,
}: {
  eyebrow?: string;
  title: ReactNode;
  /** Adds an accent full stop after the title (home page style). */
  dot?: boolean;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-8 flex flex-col gap-4 sm:mb-10 sm:flex-row sm:items-end sm:justify-between", className)}>
      <div className="max-w-2xl">
        {eyebrow && (
          <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-lime">
            <span aria-hidden className="flex items-center">
              <span className="h-2.5 w-0.5 rounded-full bg-current" />
              <span className="h-0.5 w-4 rounded-full bg-current" />
            </span>
            {eyebrow}
          </p>
        )}
        <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
          {title}
          {dot && <span className="text-lime">.</span>}
        </h2>
        {description && <p className="mt-3 text-base text-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6 text-sm text-subtle">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, i) => (
          <li key={item.label} className="flex items-center gap-1.5">
            {i > 0 && <ChevronRight className="h-3.5 w-3.5" />}
            {item.href ? (
              <Link href={item.href} className="transition hover:text-white">
                {item.label}
              </Link>
            ) : (
              <span className="text-muted" aria-current="page">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function EmptyState({ icon, title, description, action }: { icon: ReactNode; title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-line bg-card/40 px-6 py-16 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-lime/10 text-lime">{icon}</div>
      <h3 className="font-display text-xl font-semibold">{title}</h3>
      {description && <p className="mt-2 max-w-sm text-sm text-muted">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton rounded-xl", className)} />;
}

export function PageHeader({ eyebrow, title, description, children }: { eyebrow?: string; title: string; description?: string; children?: ReactNode }) {
  return (
    <section className="relative overflow-hidden border-b border-line bg-surface">
      <div className="grid-bg absolute inset-0 opacity-60" aria-hidden />
      <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-lime/10 blur-3xl" aria-hidden />
      <div className="container-x relative py-12 sm:py-16">
        {children}
        {eyebrow && <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-lime">{eyebrow}</p>}
        <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">{title}</h1>
        {description && <p className="mt-3 max-w-2xl text-muted">{description}</p>}
      </div>
    </section>
  );
}
