"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CircleCheck, LoaderCircle, Mail } from "lucide-react";
import { toast } from "@/store/toast-store";

const schema = z.object({
  email: z.email("Enter a valid email address"),
});

/** "Stay in the loop" signup band at the top of the footer. Saves to LocalStorage (demo only). */
export function FooterNewsletter() {
  const [done, setDone] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });

  const onSubmit = async ({ email }: { email: string }) => {
    await new Promise((r) => setTimeout(r, 600));
    try {
      const list: string[] = JSON.parse(localStorage.getItem("tiptoe-newsletter") ?? "[]");
      if (!list.includes(email)) localStorage.setItem("tiptoe-newsletter", JSON.stringify([...list, email]));
    } catch {
      /* ignore */
    }
    setDone(true);
    toast.success("You're on the list!", { description: "Watch your inbox for drops and member-only offers." });
  };

  return (
    <div className="container-x pt-12">
     
    </div>
  );
}
