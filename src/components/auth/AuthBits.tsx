"use client";

import { Check, Copy, Sparkles } from "lucide-react";
import { useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { DEMO_USER } from "@/data/site";
import { PASSWORD_RULES } from "@/features/authentication/schemas";
import { cn } from "@/lib/utils";

export function AuthHeading({ eyebrow, title, description }: { eyebrow?: string; title: string; description?: ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="mb-8">
      {eyebrow && <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-lime">{eyebrow}</p>}
      <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
      {description && <p className="mt-2 text-sm text-muted">{description}</p>}
    </motion.div>
  );
}

/** Reads ?redirect= from the URL at call time (event handlers only) – keeps pages free of useSearchParams. */
export function getRedirectTarget(fallback = "/account") {
  if (typeof window === "undefined") return fallback;
  const r = new URLSearchParams(window.location.search).get("redirect");
  return r && r.startsWith("/") && !r.startsWith("//") ? r : fallback;
}

export function DemoCredentials({ onUse, loading }: { onUse: () => void; loading?: boolean }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${DEMO_USER.email} / ${DEMO_USER.password}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };
  return (
    <div className="rounded-2xl border border-lime/25 bg-lime/[0.06] p-4">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-lime text-onlime">
          <Sparkles className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">Demo account</p>
          <p className="mt-1 truncate font-mono text-xs text-muted">
            {DEMO_USER.email} · {DEMO_USER.password}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onUse}
              disabled={loading}
              className="rounded-full bg-lime px-4 py-1.5 text-xs font-bold text-onlime transition hover:bg-lime-soft disabled:opacity-60"
            >
              Use demo account
            </button>
            <button
              type="button"
              onClick={copy}
              className="inline-flex items-center gap-1.5 rounded-full border border-line-strong px-3 py-1.5 text-xs text-muted transition hover:text-white"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-lime" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PasswordStrength({ value }: { value: string }) {
  const passed = PASSWORD_RULES.filter((r) => r.test(value)).length;
  const tones = ["bg-danger", "bg-danger", "bg-warning", "bg-warning", "bg-lime-deep", "bg-lime"];
  const labels = ["Too weak", "Weak", "Fair", "Good", "Strong", "Excellent"];
  if (!value) return null;
  return (
    <div className="space-y-2" aria-live="polite">
      <div className="flex gap-1">
        {PASSWORD_RULES.map((_, i) => (
          <span key={i} className={cn("h-1 flex-1 rounded-full bg-white/10 transition-colors", i < passed && tones[passed])} />
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
        <span className="font-semibold text-white">{labels[passed]}</span>
        {PASSWORD_RULES.map((r) => (
          <span key={r.label} className={cn("inline-flex items-center gap-1", r.test(value) ? "text-lime" : "text-subtle")}>
            <Check className="h-3 w-3" /> {r.label}
          </span>
        ))}
      </div>
    </div>
  );
}

export function Divider({ label }: { label: string }) {
  return (
    <div className="my-6 flex items-center gap-4 text-xs uppercase tracking-[0.2em] text-subtle">
      <span className="h-px flex-1 bg-line" />
      {label}
      <span className="h-px flex-1 bg-line" />
    </div>
  );
}
