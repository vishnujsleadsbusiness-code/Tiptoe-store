"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { CircleCheck, CircleX, Info, X } from "lucide-react";
import { useToastStore } from "@/store/toast-store";
import { cn } from "@/lib/utils";

const icons = {
  success: <CircleCheck className="h-5 w-5 text-lime" />,
  error: <CircleX className="h-5 w-5 text-danger" />,
  info: <Info className="h-5 w-5 text-sky-300" />,
};

export function Toaster() {
  const toasts = useToastStore((s) => s.toasts);
  const dismiss = useToastStore((s) => s.dismiss);

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-28 z-[100] flex flex-col items-center gap-2 px-4 sm:right-6 sm:left-auto sm:items-end lg:bottom-6"
      aria-live="polite"
      role="status"
    >
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 40, scale: 0.96 }}
            transition={{ type: "spring", damping: 26, stiffness: 340 }}
            className={cn(
              "pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border bg-card/95 p-4 shadow-card backdrop-blur",
              t.tone === "error" ? "border-danger/30" : t.tone === "success" ? "border-lime/25" : "border-line",
            )}
          >
            <span className="mt-0.5 shrink-0">{icons[t.tone]}</span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">{t.title}</p>
              {t.description && <p className="mt-0.5 text-sm text-muted">{t.description}</p>}
              {t.action && (
                <Link href={t.action.href} onClick={() => dismiss(t.id)} className="mt-2 inline-block text-sm font-semibold text-lime hover:underline">
                  {t.action.label} →
                </Link>
              )}
            </div>
            <button onClick={() => dismiss(t.id)} className="text-subtle transition hover:text-white" aria-label="Dismiss">
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
