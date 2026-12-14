"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import { MapPin, Pencil, Phone, Plus, Star, Trash } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Checkbox, Input, Select } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/misc";
import { indianStates } from "@/data/site";
import { addressSchema, type AddressValues } from "@/features/authentication/schemas";
import { cn, sleep } from "@/lib/utils";
import { useAuthStore, useCurrentUser } from "@/store/auth-store";
import { toast } from "@/store/toast-store";
import type { Address } from "@/types";
import { AccountSectionTitle } from "./AccountShell";

const labelPresets = ["Home", "Work", "Other"];

export function AddressForm({
  initial,
  defaults,
  onSubmit,
  onCancel,
  submitLabel = "Save address",
}: {
  initial?: Address;
  defaults?: Partial<AddressValues>;
  onSubmit: (values: AddressValues) => void | Promise<void>;
  onCancel: () => void;
  submitLabel?: string;
}) {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<AddressValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: initial
      ? { ...initial, line2: initial.line2 ?? "" }
      : { label: "Home", fullName: "", phone: "", line1: "", line2: "", city: "", state: "", pincode: "", isDefault: false, ...defaults },
  });
  const label = watch("label");

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 p-6" noValidate>
      <div>
        <p className="mb-2 text-sm font-medium text-white/90">Address label</p>
        <div className="flex flex-wrap gap-2">
          {labelPresets.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setValue("label", p, { shouldDirty: true, shouldValidate: true })}
              className={cn(
                "rounded-full border px-4 py-1.5 text-sm transition",
                label === p ? "border-lime bg-lime text-onlime" : "border-line text-muted hover:text-white",
              )}
            >
              {p}
            </button>
          ))}
        </div>
        {errors.label && <p className="mt-1.5 text-xs text-danger">{errors.label.message}</p>}
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Input label="Full name" autoComplete="name" error={errors.fullName?.message} required {...register("fullName")} />
        <Input label="Mobile number" type="tel" inputMode="numeric" maxLength={10} autoComplete="tel-national" error={errors.phone?.message} required {...register("phone")} />
      </div>
      <Input label="Flat / house no., building, street" autoComplete="address-line1" error={errors.line1?.message} required {...register("line1")} />
      <Input label="Area, landmark (optional)" autoComplete="address-line2" error={errors.line2?.message} {...register("line2")} />
      <div className="grid gap-5 sm:grid-cols-3">
        <Input label="City" autoComplete="address-level2" error={errors.city?.message} required {...register("city")} />
        <Select
          label="State"
          placeholder="Select state"
          options={indianStates.map((s) => ({ value: s, label: s }))}
          error={errors.state?.message}
          required
          {...register("state")}
        />
        <Input label="PIN code" inputMode="numeric" maxLength={6} autoComplete="postal-code" error={errors.pincode?.message} required {...register("pincode")} />
      </div>
      <Checkbox label="Make this my default address" {...register("isDefault")} />
      <div className="flex flex-wrap justify-end gap-3 border-t border-line pt-5">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={isSubmitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}

export function AddressesView() {
  const user = useCurrentUser();
  const addAddress = useAuthStore((s) => s.addAddress);
  const updateAddress = useAuthStore((s) => s.updateAddress);
  const deleteAddress = useAuthStore((s) => s.deleteAddress);
  const setDefaultAddress = useAuthStore((s) => s.setDefaultAddress);

  const [editing, setEditing] = useState<Address | "new" | null>(null);
  const [deleting, setDeleting] = useState<Address | null>(null);
  if (!user) return null;

  const addresses = [...user.addresses].sort((a, b) => Number(b.isDefault) - Number(a.isDefault));

  const save = async (values: AddressValues) => {
    await sleep(300);
    const data = { ...values, line2: values.line2 || undefined, isDefault: values.isDefault || user.addresses.length === 0 };
    if (editing === "new") {
      addAddress(data);
      toast.success("Address added");
    } else if (editing) {
      updateAddress(editing.id, data);
      toast.success("Address updated");
    }
    setEditing(null);
  };

  return (
    <div>
      <AccountSectionTitle
        title="Addresses"
        description="Saved delivery addresses for faster checkout."
        action={
          <Button onClick={() => setEditing("new")} icon={<Plus className="h-4 w-4" />}>
            Add address
          </Button>
        }
      />

      {addresses.length === 0 ? (
        <EmptyState
          icon={<MapPin className="h-7 w-7" />}
          title="No saved addresses"
          description="Add a delivery address to speed through checkout next time."
          action={<Button onClick={() => setEditing("new")}>Add your first address</Button>}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          <AnimatePresence initial={false}>
            {addresses.map((a) => (
              <motion.article
                key={a.id}
                layout
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                className={cn(
                  "flex flex-col rounded-3xl border bg-card p-5",
                  a.isDefault ? "border-lime/40 shadow-glow" : "border-line",
                )}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-wider">
                    <MapPin className="h-3.5 w-3.5 text-lime" /> {a.label}
                  </span>
                  {a.isDefault && <span className="rounded-full bg-lime px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-onlime">Default</span>}
                </div>
                <p className="mt-4 font-semibold">{a.fullName}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted">
                  {a.line1}
                  {a.line2 && <>, {a.line2}</>}
                  <br />
                  {a.city}, {a.state} – {a.pincode}
                </p>
                <p className="mt-2 inline-flex items-center gap-2 text-sm text-muted">
                  <Phone className="h-3.5 w-3.5" /> +91 {a.phone}
                </p>
                <div className="mt-5 flex flex-wrap gap-2 border-t border-line pt-4">
                  <Button size="sm" variant="secondary" onClick={() => setEditing(a)} icon={<Pencil className="h-3.5 w-3.5" />}>
                    Edit
                  </Button>
                  {!a.isDefault && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setDefaultAddress(a.id);
                        toast.success(`${a.label} is now your default address`);
                      }}
                      icon={<Star className="h-3.5 w-3.5" />}
                    >
                      Set default
                    </Button>
                  )}
                  <Button size="sm" variant="ghost" className="ml-auto hover:text-danger" onClick={() => setDeleting(a)} icon={<Trash className="h-3.5 w-3.5" />}>
                    Delete
                  </Button>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </div>
      )}

      <Modal
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing === "new" ? "Add a new address" : "Edit address"}
        size="lg"
      >
        {editing !== null && (
          <AddressForm
            key={editing === "new" ? "new" : editing.id}
            initial={editing === "new" ? undefined : editing}
            defaults={{ fullName: user.name, phone: user.phone }}
            onSubmit={save}
            onCancel={() => setEditing(null)}
          />
        )}
      </Modal>

      <Modal open={!!deleting} onClose={() => setDeleting(null)} title="Delete address?" size="sm">
        {deleting && (
          <div className="p-6">
            <p className="text-sm text-muted">
              <span className="font-semibold text-white">{deleting.label}</span> — {deleting.line1}, {deleting.city} will be removed from your account.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setDeleting(null)}>
                Keep it
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  deleteAddress(deleting.id);
                  toast.info("Address deleted");
                  setDeleting(null);
                }}
              >
                Delete
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
