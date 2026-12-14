"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Lock, Mail } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Checkbox, Input, PasswordInput } from "@/components/ui/Input";
import { loginSchema, type LoginValues } from "@/features/authentication/schemas";
import { sleep } from "@/lib/utils";
import { useAuthStore, useCurrentUser } from "@/store/auth-store";
import { useHydrated } from "@/store/hydration-store";
import { toast } from "@/store/toast-store";
import { AuthHeading, DemoCredentials, Divider, getRedirectTarget } from "./AuthBits";

export function LoginForm() {
  const router = useRouter();
  const hydrated = useHydrated();
  const user = useCurrentUser();
  const login = useAuthStore((s) => s.login);
  const demoLogin = useAuthStore((s) => s.demoLogin);
  const logout = useAuthStore((s) => s.logout);
  const [formError, setFormError] = useState<string | null>(null);
  const [demoLoading, setDemoLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", remember: true },
  });

  const onSubmit = async (values: LoginValues) => {
    setFormError(null);
    await sleep(500);
    const res = login(values.email, values.password, values.remember);
    if (!res.ok) {
      if (useAuthStore.getState().pendingOtp?.purpose === "register") {
        toast.info(res.message);
        router.push(`/verify-otp${window.location.search}`);
        return;
      }
      setFormError(res.message);
      return;
    }
    toast.success(res.message);
    router.push(getRedirectTarget());
  };

  const onDemo = async () => {
    setDemoLoading(true);
    await sleep(400);
    const res = demoLogin();
    setDemoLoading(false);
    if (res.ok) {
      toast.success(res.message, { description: "Signed in with the demo account." });
      router.push(getRedirectTarget());
    } else toast.error(res.message);
  };

  if (hydrated && user) {
    return (
      <div>
        <AuthHeading eyebrow="Signed in" title={`Hi, ${user.name.split(" ")[0]}`} description={`You're already signed in as ${user.email}.`} />
        <div className="flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/account" size="lg" className="flex-1" icon={<ArrowRight className="h-4 w-4" />}>
            Go to my account
          </ButtonLink>
          <Button
            size="lg"
            variant="secondary"
            onClick={() => {
              logout();
              toast.info("You've been signed out.");
            }}
          >
            Sign out
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <AuthHeading eyebrow="Welcome back" title="Sign in to your account" description="Access your orders, wishlist and saved addresses." />

      <DemoCredentials onUse={onDemo} loading={demoLoading} />
      <Divider label="or sign in with email" />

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
        <PasswordInput
          label="Password"
          autoComplete="current-password"
          placeholder="Your password"
          icon={<Lock className="h-4 w-4" />}
          error={errors.password?.message}
          required
          {...register("password")}
        />
        <div className="flex items-center justify-between">
          <Checkbox label="Remember me" {...register("remember")} />
          <Link href="/forgot-password" className="text-sm font-medium text-lime hover:underline">
            Forgot password?
          </Link>
        </div>

        {formError && (
          <p role="alert" className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
            {formError}
          </p>
        )}

        <Button type="submit" size="lg" className="w-full" loading={isSubmitting || demoLoading}>
          Sign in
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-muted">
        New to the store?{" "}
        <Link href="/register" className="font-semibold text-lime hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
