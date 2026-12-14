"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound, LoaderCircle, Lock } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { PasswordInput } from "@/components/ui/Input";
import { resetPasswordSchema, type ResetPasswordValues } from "@/features/authentication/schemas";
import { maskEmail, sleep } from "@/lib/utils";
import { useAuthStore } from "@/store/auth-store";
import { useHydrated } from "@/store/hydration-store";
import { toast } from "@/store/toast-store";
import { AuthHeading, PasswordStrength } from "./AuthBits";

export function ResetPasswordForm() {
  const router = useRouter();
  const hydrated = useHydrated();
  const resetEmail = useAuthStore((s) => s.resetEmail);
  const resetPassword = useAuthStore((s) => s.resetPassword);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  if (!hydrated) {
    return (
      <div className="flex items-center justify-center py-20 text-muted" role="status">
        <LoaderCircle className="mr-2 h-5 w-5 animate-spin text-lime" /> Loading…
      </div>
    );
  }

  if (!resetEmail) {
    return (
      <div>
        <AuthHeading
          eyebrow="Reset password"
          title="Your reset link has expired"
          description="For your security, verify your email with a fresh code before choosing a new password."
        />
        <ButtonLink href="/forgot-password" size="lg" className="w-full">
          Start again
        </ButtonLink>
        <p className="mt-6 text-center text-sm text-muted">
          Remembered it?{" "}
          <Link href="/login" className="font-semibold text-lime hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    );
  }

  const onSubmit = async (values: ResetPasswordValues) => {
    await sleep(500);
    const res = resetPassword(values.password);
    if (!res.ok) return toast.error(res.message);
    toast.success(res.message);
    router.push("/login");
  };

  return (
    <div>
      <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-lime/10 text-lime">
        <KeyRound className="h-6 w-6" />
      </div>
      <AuthHeading eyebrow="Reset password" title="Choose a new password" description={`For ${maskEmail(resetEmail)}`} />
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <div className="space-y-2">
          <PasswordInput
            label="New password"
            autoComplete="new-password"
            icon={<Lock className="h-4 w-4" />}
            error={errors.password?.message}
            required
            {...register("password")}
          />
          <PasswordStrength value={watch("password")} />
        </div>
        <PasswordInput
          label="Confirm new password"
          autoComplete="new-password"
          icon={<Lock className="h-4 w-4" />}
          error={errors.confirmPassword?.message}
          required
          {...register("confirmPassword")}
        />
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          Update password
        </Button>
      </form>
    </div>
  );
}
