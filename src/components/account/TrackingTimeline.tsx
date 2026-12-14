"use client";

import { motion } from "framer-motion";
import { Check, CircleX, ClipboardCheck, Cog, House, Package, Truck } from "lucide-react";
import { TRACKING_STEPS, getStepTime, statusIndex } from "@/lib/order-status";
import { cn, formatDateTime } from "@/lib/utils";
import type { Order, OrderStatus } from "@/types";

const stepIcons = [Package, ClipboardCheck, Cog, Truck, Truck, House];

export function TrackingTimeline({ order, status }: { order: Order; status: OrderStatus }) {
  if (status === "cancelled") {
    return (
      <div className="flex items-start gap-4 rounded-2xl border border-danger/30 bg-danger/10 p-5">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-danger/20 text-danger">
          <CircleX className="h-5 w-5" />
        </span>
        <div>
          <p className="font-semibold text-danger">Order cancelled</p>
          <p className="mt-1 text-sm text-muted">
            {order.cancelledAt && <>Cancelled on {formatDateTime(order.cancelledAt)}. </>}
            {order.cancelReason && <>Reason: “{order.cancelReason}”. </>}
            {order.payment.method === "card" ? "A refund to your card has been initiated (demo)." : "No payment was collected."}
          </p>
        </div>
      </div>
    );
  }

  const current = statusIndex(status);
  const pct = (current / (TRACKING_STEPS.length - 1)) * 100;

  return (
    <div>
      {/* Desktop: horizontal progress */}
      <div className="relative hidden md:block">
        <div className="absolute left-[8.33%] right-[8.33%] top-6 h-1 rounded-full bg-white/10">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-lime-deep to-lime shadow-[0_0_20px_rgb(198_255_0/0.5)]"
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
        <ol className="relative grid grid-cols-6">
          {TRACKING_STEPS.map((step, i) => {
            const Icon = stepIcons[i];
            const done = i < current;
            const active = i === current;
            return (
              <li key={step.status} className="flex flex-col items-center px-1 text-center">
                <motion.span
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.15 * i }}
                  className={cn(
                    "relative flex h-12 w-12 items-center justify-center rounded-2xl border-2 transition",
                    done && "border-lime bg-lime text-onlime",
                    active && "border-lime bg-ink text-lime",
                    !done && !active && "border-line bg-surface text-subtle",
                  )}
                >
                  {active && <span className="absolute inset-0 animate-ping rounded-2xl border-2 border-lime/60" aria-hidden />}
                  {done ? <Check className="h-5 w-5" strokeWidth={3} /> : <Icon className="h-5 w-5" />}
                </motion.span>
                <p className={cn("mt-3 text-sm font-semibold", i <= current ? "text-white" : "text-subtle")}>{step.label}</p>
                <p className="mt-1 text-[11px] text-subtle">
                  {i <= current ? formatDateTime(getStepTime(order, step.status)) : "Pending"}
                </p>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Mobile: vertical timeline */}
      <ol className="relative space-y-6 md:hidden">
        <span className="absolute bottom-6 left-[19px] top-6 w-0.5 bg-white/10" aria-hidden />
        <motion.span
          className="absolute left-[19px] top-6 w-0.5 origin-top bg-lime"
          initial={{ height: 0 }}
          animate={{ height: `calc((100% - 3rem) * ${current / (TRACKING_STEPS.length - 1)})` }}
          transition={{ duration: 1.2 }}
          aria-hidden
        />
        {TRACKING_STEPS.map((step, i) => {
          const Icon = stepIcons[i];
          const done = i < current;
          const active = i === current;
          return (
            <li key={step.status} className="relative flex gap-4">
              <span
                className={cn(
                  "relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2",
                  done && "border-lime bg-lime text-onlime",
                  active && "border-lime bg-ink text-lime",
                  !done && !active && "border-line bg-surface text-subtle",
                )}
              >
                {done ? <Check className="h-4 w-4" strokeWidth={3} /> : <Icon className="h-4 w-4" />}
              </span>
              <div className="pt-1">
                <p className={cn("text-sm font-semibold", i <= current ? "text-white" : "text-subtle")}>{step.label}</p>
                <p className="text-xs text-muted">{step.description}</p>
                {i <= current && <p className="mt-0.5 text-[11px] text-subtle">{formatDateTime(getStepTime(order, step.status))}</p>}
              </div>
            </li>
          );
        })}
      </ol>

      <p className="mt-6 rounded-2xl bg-white/5 px-4 py-3 text-sm text-muted md:text-center">
        <span className="font-semibold text-lime">{TRACKING_STEPS[current].label}:</span> {TRACKING_STEPS[current].description}
      </p>
    </div>
  );
}
