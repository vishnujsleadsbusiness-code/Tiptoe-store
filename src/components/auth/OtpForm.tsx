"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, Inbox, LoaderCircle, MailCheck } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { otpSchema } from "@/features/authentication/schemas";
import { cn, maskEmail, sleep } from "@/lib/utils";
import { useAuthStore } from "@/store/auth-store";
import { useHydrated } from "@/store/hydration-store";
import { toast } from "@/store/toast-store";
import { AuthHeading, getRedirectTarget } from "./AuthBits";

const LENGTH = 6;
const COOLDOWN = 30;

function OtpBoxes({ value, onChange, invalid, disabled }: { value: string[]; onChange: (v: string[]) => void; invalid: boolean; disabled?: boolean }) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  const setAt = (i: number, digit: string) => {
    const next = [...value];
    next[i] = digit;
    onChange(next);
  };

  const fill = (text: string, start = 0) => {
    const digits = text.replace(/\D/g, "").slice(0, LENGTH - start).split("");
    if (!digits.length) return;
    const next = [...value];
    digits.forEach((d, k) => (next[start + k] = d));
    onChange(next);
    refs.current[Math.min(LENGTH - 1, start + digits.length)]?.focus();
  };

  return (
    <div className="flex justify-between gap-2 sm:gap-3" role="group" aria-label="Verification code">
      {Array.from({ length: LENGTH }, (_, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          value={value[i] ?? ""}
          disabled={disabled}
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          maxLength={LENGTH}
          aria-label={`Digit ${i + 1}`}
          aria-invalid={invalid || undefined}
          onFocus={(e) => e.target.select()}
          onChange={(e) => {
            const v = e.target.value.replace(/\D/g, "");
            if (v.length > 1) return fill(v, i);
            setAt(i, v);
            if (v && i < LENGTH - 1) refs.current[i + 1]?.focus();
          }}
          onKeyDown={(e) => {
            if (e.key === "Backspace" && !value[i] && i > 0) refs.current[i - 1]?.focus();
            if (e.key === "ArrowLeft" && i > 0) refs.current[i - 1]?.focus();
            if (e.key === "ArrowRight" && i < LENGTH - 1) refs.current[i + 1]?.focus();
          }}
          onPaste={(e) => {
            e.preventDefault();
            fill(e.clipboardData.getData("text"), i);
          }}
          className={cn(
            "h-14 w-full min-w-0 rounded-2xl border bg-surface text-center font-display text-2xl font-semibold outline-none transition focus:border-lime focus:ring-2 focus:ring-lime/20 sm:h-16",
            invalid ? "border-danger/70" : value[i] ? "border-lime/50" : "border-line",
          )}
        />
      ))}
    </div>
  );
}

export function OtpForm() {
  const router = useRouter();
  const hydrated = useHydrated();
  const pending = useAuthStore((s) => s.pendingOtp);
  const verifyOtp = useAuthStore((s) => s.verifyOtp);
  const sendOtp = useAuthStore((s) => s.sendOtp);

  const [digits, setDigits] = useState<string[]>(Array(LENGTH).fill(""));
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [cooldown, setCooldown] = useState(COOLDOWN);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const first = setTimeout(() => setNow(Date.now()), 0);
    const t = setInterval(() => {
      setNow(Date.now());
      setCooldown((c) => (c > 0 ? c - 1 : 0));
    }, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(t);
    };
  }, []);

  if (!hydrated) {
    return (
      <div className="flex items-center justify-center py-20 text-muted" role="status">
        <LoaderCircle className="mr-2 h-5 w-5 animate-spin text-lime" /> Loading…
      </div>
    );
  }

  if (!pending) {
    return (
      <div>
        <AuthHeading eyebrow="Verification" title="No code requested" description="Start by creating an account or requesting a password reset." />
        <div className="grid gap-3 sm:grid-cols-2">
          <ButtonLink href="/register" size="lg">
            Create account
          </ButtonLink>
          <ButtonLink href="/forgot-password" size="lg" variant="secondary">
            Reset password
          </ButtonLink>
        </div>
        <Link href="/login" className="mt-8 inline-flex items-center gap-2 text-sm text-muted hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Back to sign in
        </Link>
      </div>
    );
  }

  const secondsLeft = now ? Math.max(0, Math.round((pending.expiresAt - now) / 1000)) : null;
  const expiry = secondsLeft === null ? "" : `${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, "0")}`;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = otpSchema.safeParse({ code: digits.join("") });
    if (!parsed.success) return setError(parsed.error.issues[0]?.message ?? "Enter the 6-digit code");
    setError(null);
    setSubmitting(true);
    await sleep(500);
    const res = verifyOtp(parsed.data.code);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.message);
      return;
    }
    toast.success(res.message);
    router.push(res.purpose === "reset" ? "/reset-password" : getRedirectTarget());
  };

  const resend = () => {
    const res = sendOtp(pending.email, pending.purpose);
    if (!res.ok) return toast.error(res.message);
    setDigits(Array(LENGTH).fill(""));
    setError(null);
    setCooldown(COOLDOWN);
    toast.info("A new code has been sent", { description: "See the demo inbox below." });
  };

  return (
    <div>
      <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-lime/10 text-lime">
        <MailCheck className="h-6 w-6" />
      </div>
      <AuthHeading
        eyebrow={pending.purpose === "register" ? "Verify your email" : "Password reset"}
        title="Enter verification code"
        description={
          <>
            We sent a 6-digit code to <span className="font-medium text-white">{maskEmail(pending.email)}</span>.
          </>
        }
      />

      <motion.div
        key={pending.code}
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 rounded-2xl border border-dashed border-lime/40 bg-lime/[0.05] p-4"
      >
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-lime">
          <Inbox className="h-4 w-4" /> Demo inbox
        </div>
        <p className="mt-2 text-sm text-muted">
          No real email is sent in this demo. Your code is:
        </p>
        <div className="mt-2 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setDigits(pending.code.split(""))}
            className="font-mono text-3xl font-bold tracking-[0.35em] text-white transition hover:text-lime"
            title="Click to fill"
          >
            {pending.code}
          </button>
          {expiry && <span className="text-xs text-subtle">Expires in {expiry}</span>}
        </div>
      </motion.div>

      <form onSubmit={submit} className="space-y-5" noValidate>
        <OtpBoxes
          value={digits}
          onChange={(v) => {
            setDigits(v);
            if (error) setError(null);
          }}
          invalid={!!error}
          disabled={submitting}
        />
        {error && (
          <p role="alert" className="text-sm font-medium text-danger">
            {error}
          </p>
        )}
        <Button type="submit" size="lg" className="w-full" loading={submitting}>
          Verify code
        </Button>
      </form>

      <div className="mt-6 flex items-center justify-between text-sm">
        <Link href={pending.purpose === "reset" ? "/forgot-password" : "/register"} className="inline-flex items-center gap-2 text-muted hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Change email
        </Link>
        {cooldown > 0 ? (
          <span className="text-subtle">Resend in {cooldown}s</span>
        ) : (
          <button type="button" onClick={resend} className="font-semibold text-lime hover:underline">
            Resend code
          </button>
        )}
      </div>
    </div>
  );
}
