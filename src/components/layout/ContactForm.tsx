"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import { CircleCheck, Send } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { contactSchema, type ContactValues } from "@/features/checkout/schemas";
import { sleep } from "@/lib/utils";
import { useCurrentUser } from "@/store/auth-store";
import { toast } from "@/store/toast-store";

const subjects = [
  { value: "order", label: "Order status & tracking" },
  { value: "returns", label: "Returns & exchanges" },
  { value: "sizing", label: "Sizing & fit" },
  { value: "3d", label: "3D viewer" },
  { value: "payment", label: "Payments & refunds" },
  { value: "other", label: "Something else" },
];

export function ContactForm() {
  const user = useCurrentUser();
  const [sent, setSent] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    mode: "onTouched",
    defaultValues: { name: "", email: "", subject: "", orderNumber: "", message: "" },
  });

  const onSubmit = async (values: ContactValues) => {
    await sleep(900);
    setSent(values.name.split(" ")[0]);
    reset();
    toast.success("Message sent", { description: "Our team will reply within 24 hours (demo)." });
  };

  return (
    <div className="rounded-3xl border border-line bg-surface p-6 sm:p-8">
      <AnimatePresence mode="wait">
        {sent ? (
          <motion.div
            key="sent"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="flex min-h-96 flex-col items-center justify-center text-center"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-lime text-onlime">
              <CircleCheck className="h-8 w-8" />
            </span>
            <h2 className="mt-6 font-display text-2xl font-semibold">Thanks, {sent}!</h2>
            <p className="mt-2 max-w-sm text-muted">
              Your message is in. A member of our care team will get back to you within 24 hours. (Demo — no message is actually sent.)
            </p>
            <Button variant="secondary" className="mt-8" onClick={() => setSent(null)}>
              Send another message
            </Button>
          </motion.div>
        ) : (
          <motion.form key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
            <div>
              <h2 className="font-display text-2xl font-semibold">Send us a message</h2>
              <p className="mt-1 text-sm text-muted">We usually reply within a few hours.</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Name" required autoComplete="name" placeholder={user?.name ?? "Your name"} {...register("name")} error={errors.name?.message} />
              <Input label="Email" type="email" required autoComplete="email" placeholder={user?.email ?? "you@example.com"} {...register("email")} error={errors.email?.message} />
              <Select label="Topic" required placeholder="Choose a topic" options={subjects} {...register("subject")} error={errors.subject?.message} />
              <Input label="Order number" placeholder="TT-2026-000000 (optional)" {...register("orderNumber")} />
            </div>
            <Textarea label="Message" required rows={6} placeholder="How can we help?" {...register("message")} error={errors.message?.message} />
            <Button type="submit" size="lg" loading={isSubmitting} icon={<Send className="h-4 w-4" />} className="w-full sm:w-auto">
              Send message
            </Button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
