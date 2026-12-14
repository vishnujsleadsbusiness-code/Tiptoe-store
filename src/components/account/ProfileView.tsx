"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import { BadgeCheck, Mail, Pencil, Phone, User } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { profileSchema, type ProfileValues } from "@/features/authentication/schemas";
import { formatDate, sleep } from "@/lib/utils";
import { useAuthStore, useCurrentUser } from "@/store/auth-store";
import { toast } from "@/store/toast-store";
import type { User as UserT } from "@/types";
import { AccountSectionTitle } from "./AccountShell";

function ProfileForm({ user, onDone }: { user: UserT; onDone: () => void }) {
  const updateProfile = useAuthStore((s) => s.updateProfile);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user.name, email: user.email, phone: user.phone },
  });

  const onSubmit = async (values: ProfileValues) => {
    await sleep(400);
    const res = updateProfile(values);
    if (!res.ok) {
      setError("email", { message: res.message });
      return;
    }
    toast.success(res.message);
    onDone();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <Input label="Full name" autoComplete="name" icon={<User className="h-4 w-4" />} error={errors.name?.message} required {...register("name")} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Input label="Email" type="email" autoComplete="email" icon={<Mail className="h-4 w-4" />} error={errors.email?.message} required {...register("email")} />
        <Input
          label="Mobile number"
          type="tel"
          inputMode="numeric"
          maxLength={10}
          autoComplete="tel-national"
          icon={<Phone className="h-4 w-4" />}
          error={errors.phone?.message}
          required
          {...register("phone")}
        />
      </div>
      <div className="flex flex-wrap gap-3 pt-2">
        <Button type="submit" loading={isSubmitting} disabled={!isDirty}>
          Save changes
        </Button>
        <Button variant="secondary" onClick={onDone}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

export function ProfileView() {
  const user = useCurrentUser();
  const [editing, setEditing] = useState(false);
  if (!user) return null;

  const rows = [
    { label: "Full name", value: user.name, icon: User },
    { label: "Email", value: user.email, icon: Mail },
    { label: "Mobile", value: `+91 ${user.phone.replace(/(\d{5})(\d{5})/, "$1 $2")}`, icon: Phone },
  ];

  return (
    <div>
      <AccountSectionTitle
        title="Profile"
        description="Your personal details used for orders and delivery updates."
        action={
          !editing && (
            <Button variant="secondary" onClick={() => setEditing(true)} icon={<Pencil className="h-4 w-4" />}>
              Edit profile
            </Button>
          )
        }
      />
      <div className="rounded-3xl border border-line bg-card p-6 sm:p-8">
        <AnimatePresence mode="wait" initial={false}>
          {editing ? (
            <motion.div key="form" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
              <ProfileForm user={user} onDone={() => setEditing(false)} />
            </motion.div>
          ) : (
            <motion.dl key="view" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="divide-y divide-line">
              {rows.map(({ label, value, icon: Icon }) => (
                <div key={label} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 text-lime">
                    <Icon className="h-4.5 w-4.5" />
                  </span>
                  <div className="min-w-0">
                    <dt className="text-xs text-subtle">{label}</dt>
                    <dd className="truncate font-medium">{value}</dd>
                  </div>
                </div>
              ))}
            </motion.dl>
          )}
        </AnimatePresence>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-3xl border border-line bg-surface px-6 py-4 text-sm text-muted">
        <span className="inline-flex items-center gap-2">
          <BadgeCheck className="h-4 w-4 text-lime" /> {user.verified ? "Email verified" : "Email not verified"}
        </span>
        <span>Member since {formatDate(user.createdAt)}</span>
      </div>
    </div>
  );
}
