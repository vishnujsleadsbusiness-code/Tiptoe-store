"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Lock, Mail, Phone, User } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Checkbox, Input, PasswordInput } from "@/components/ui/Input";
import { registerSchema, type RegisterValues } from "@/features/authentication/schemas";
import { sleep } from "@/lib/utils";
import { useAuthStore } from "@/store/auth-store";
import { toast } from "@/store/toast-store";
import { AuthHeading, PasswordStrength } from "./AuthBits";

export function RegisterForm() {
  const router = useRouter();
  const registerUser = useAuthStore((s) => s.register);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", phone: "", password: "", confirmPassword: "", acceptTerms: false },
  });

  const password = watch("password");

  const onSubmit = async (values: RegisterValues) => {
    setFormError(null);
    await sleep(600);
    const res = registerUser({ name: values.name, email: values.email, phone: values.phone, password: values.password });
    if (!res.ok) return setFormError(res.message);
    toast.success(res.message);
    // Keep any ?redirect= so the user lands where they started after verifying.
    router.push(`/verify-otp${window.location.search}`);
  };

  return (
    <div>
      <AuthHeading eyebrow="Join the club" title="Create your account" description="It takes less than a minute — we'll verify your email with a code." />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <Input label="Full name" autoComplete="name" placeholder="Aarav Mehta" icon={<User className="h-4 w-4" />} error={errors.name?.message} required {...register("name")} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            icon={<Mail className="h-4 w-4" />}
            error={errors.email?.message}
            required
            {...register("email")}
          />
          <Input
            label="Mobile number"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            maxLength={10}
            placeholder="98765 43210"
            icon={<Phone className="h-4 w-4" />}
            error={errors.phone?.message}
            required
            {...register("phone")}
          />
        </div>
        <div className="space-y-2">
          <PasswordInput
            label="Password"
            autoComplete="new-password"
            placeholder="Create a strong password"
            icon={<Lock className="h-4 w-4" />}
            error={errors.password?.message}
            required
            {...register("password")}
          />
          <PasswordStrength value={password} />
        </div>
        <PasswordInput
          label="Confirm password"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          icon={<Lock className="h-4 w-4" />}
          error={errors.confirmPassword?.message}
          required
          {...register("confirmPassword")}
        />
        <div>
          <Checkbox
            label={
              <>
                I agree to the{" "}
                <Link href="/policies/terms" className="text-lime hover:underline">
                  Terms
                </Link>{" "}
                and{" "}
                <Link href="/policies/privacy" className="text-lime hover:underline">
                  Privacy Policy
                </Link>
              </>
            }
            {...register("acceptTerms")}
          />
          {errors.acceptTerms && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-danger">
              {errors.acceptTerms.message}
            </p>
          )}
        </div>

        {formError && (
          <p role="alert" className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
            {formError}{" "}
            {formError.includes("exists") && (
              <Link href="/login" className="font-semibold underline">
                Sign in instead
              </Link>
            )}
          </p>
        )}

        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          Create account
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-lime hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
