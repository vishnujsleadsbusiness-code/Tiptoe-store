"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Lock, LogOut, ShieldCheck } from "lucide-react";
import { PasswordStrength } from "@/components/auth/AuthBits";
import { Button } from "@/components/ui/Button";
import { PasswordInput } from "@/components/ui/Input";
import { changePasswordSchema, type ChangePasswordValues } from "@/features/authentication/schemas";
import { sleep } from "@/lib/utils";
import { useAuthStore } from "@/store/auth-store";
import { toast } from "@/store/toast-store";
import { AccountSectionTitle, useLogout } from "./AccountShell";

export function SecurityView() {
  const changePassword = useAuthStore((s) => s.changePassword);
  const onLogout = useLogout();
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  const onSubmit = async (v: ChangePasswordValues) => {
    await sleep(500);
    const res = changePassword(v.currentPassword, v.newPassword);
    if (!res.ok) {
      setError(res.message.includes("current") ? "currentPassword" : "newPassword", { message: res.message });
      return;
    }
    toast.success(res.message);
    reset();
  };

  return (
    <div className="space-y-6">
      <AccountSectionTitle title="Security" description="Manage your password and active session." />

      <section className="rounded-3xl border border-line bg-card p-6 sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-lime/10 text-lime">
            <Lock className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-display text-lg font-semibold">Change password</h2>
            <p className="text-sm text-muted">Demo only — passwords are stored in this browser&apos;s LocalStorage.</p>
          </div>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="max-w-lg space-y-5" noValidate>
          <PasswordInput label="Current password" autoComplete="current-password" error={errors.currentPassword?.message} required {...register("currentPassword")} />
          <div className="space-y-2">
            <PasswordInput label="New password" autoComplete="new-password" error={errors.newPassword?.message} required {...register("newPassword")} />
            <PasswordStrength value={watch("newPassword")} />
          </div>
          <PasswordInput label="Confirm new password" autoComplete="new-password" error={errors.confirmPassword?.message} required {...register("confirmPassword")} />
          <Button type="submit" loading={isSubmitting}>
            Update password
          </Button>
        </form>
      </section>

      <section className="flex flex-col gap-4 rounded-3xl border border-line bg-card p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/5 text-lime">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-display text-lg font-semibold">Active session</h2>
            <p className="text-sm text-muted">You&apos;re signed in on this browser.</p>
          </div>
        </div>
        <Button variant="danger" onClick={onLogout} icon={<LogOut className="h-4 w-4" />}>
          Sign out
        </Button>
      </section>
    </div>
  );
}
