"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Mail } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { forgotPasswordSchema, type ForgotPasswordValues } from "@/features/authentication/schemas";
import { sleep } from "@/lib/utils";
import { useAuthStore } from "@/store/auth-store";
import { toast } from "@/store/toast-store";
import { AuthHeading } from "./AuthBits";

export function ForgotPasswordForm() {
  const router = useRouter();
  const sendOtp = useAuthStore((s) => s.sendOtp);
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordValues>({ resolver: zodResolver(forgotPasswordSchema), defaultValues: { email: "" } });

  const onSubmit = async ({ email }: ForgotPasswordValues) => {
    setFormError(null);
    await sleep(500);
    const res = sendOtp(email, "reset");
    if (!res.ok) return setFormError(res.message);
    toast.success("Reset code sent", { description: "Check the demo inbox on the next screen." });
    router.push("/verify-otp");
  };

  return (
    <div>
      <AuthHeading
        eyebrow="Account recovery"
        title="Forgot your password?"
        description="Enter the email linked to your account and we'll send a 6-digit verification code."
      />
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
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
        {formError && (
          <p role="alert" className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
            {formError}
          </p>
        )}
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          Send verification code
        </Button>
      </form>
      <Link href="/login" className="mt-8 inline-flex items-center gap-2 text-sm text-muted transition hover:text-white">
        <ArrowLeft className="h-4 w-4" /> Back to sign in
      </Link>
    </div>
  );
}
