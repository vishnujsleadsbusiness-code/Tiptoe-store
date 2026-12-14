"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Banknote,
  Check,
  CreditCard,
  Info,
  LoaderCircle,
  Lock,
  MapPin,
  Plus,
  ShoppingBag,
  Truck,
  Zap,
} from "lucide-react";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Checkbox, Input, Select } from "@/components/ui/Input";
import { EmptyState } from "@/components/ui/misc";
import { indianStates, siteConfig } from "@/data/site";
import {
  checkoutSchema,
  detectCardBrand,
  digitsOnly,
  formatCardNumber,
  formatExpiry,
  type CheckoutValues,
} from "@/features/checkout/schemas";
import { shippingFor } from "@/lib/pricing";
import { cn, formatINR, sleep } from "@/lib/utils";
import { useAuthStore } from "@/store/auth-store";
import { useCartStore, useCartTotals } from "@/store/cart-store";
import { useHydrated } from "@/store/hydration-store";
import { useOrderStore } from "@/store/order-store";
import { toast } from "@/store/toast-store";
import type { Address, User } from "@/types";
import { OrderSummary } from "./OrderSummary";

function Section({ step, title, description, children }: { step: number; title: string; description?: string; children: ReactNode }) {
  return (
    <section className="rounded-3xl border border-line bg-surface p-5 sm:p-7">
      <div className="mb-6 flex items-start gap-4">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-lime font-display text-sm font-bold text-onlime">
          {step}
        </span>
        <div>
          <h2 className="font-display text-xl font-semibold">{title}</h2>
          {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

function OptionCard({
  selected,
  onSelect,
  icon,
  title,
  subtitle,
  aside,
  name,
  value,
}: {
  selected: boolean;
  onSelect: () => void;
  icon: ReactNode;
  title: string;
  subtitle: string;
  aside?: ReactNode;
  name: string;
  value: string;
}) {
  return (
    <label
      className={cn(
        "relative flex cursor-pointer items-center gap-4 rounded-2xl border p-4 transition",
        selected ? "border-lime bg-lime/[0.06] shadow-glow" : "border-line bg-card hover:border-line-strong",
      )}
    >
      <input type="radio" name={name} value={value} checked={selected} onChange={onSelect} className="sr-only" />
      <span className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-xl", selected ? "bg-lime text-onlime" : "bg-white/5 text-muted")}>
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{title}</span>
        <span className="block text-xs text-muted">{subtitle}</span>
      </span>
      {aside && <span className="text-sm font-semibold">{aside}</span>}
      <span
        className={cn(
          "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2",
          selected ? "border-lime bg-lime text-onlime" : "border-line-strong",
        )}
        aria-hidden
      >
        {selected && <Check className="h-3 w-3" strokeWidth={4} />}
      </span>
    </label>
  );
}

function StepIndicator() {
  const steps = ["Bag", "Details", "Payment", "Done"];
  return (
    <ol className="flex items-center gap-2 text-xs font-semibold sm:gap-3 sm:text-sm">
      {steps.map((s, i) => (
        <li key={s} className="flex items-center gap-2 sm:gap-3">
          <span
            className={cn(
              "flex items-center gap-2 rounded-full px-3 py-1.5",
              i === 0 ? "bg-lime/15 text-lime" : i < 3 ? "bg-white/10 text-white" : "text-subtle",
            )}
          >
            {i === 0 && <Check className="h-3.5 w-3.5" />}
            {s}
          </span>
          {i < steps.length - 1 && <span className="h-px w-4 bg-line-strong sm:w-8" />}
        </li>
      ))}
    </ol>
  );
}

function addressValues(a: Address) {
  return {
    fullName: a.fullName,
    phone: a.phone,
    line1: a.line1,
    line2: a.line2 ?? "",
    city: a.city,
    state: a.state,
    pincode: a.pincode,
  };
}

function CheckoutForm({ user }: { user: User }) {
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const couponCode = useCartStore((s) => s.couponCode);
  const clearCart = useCartStore((s) => s.clearCart);
  const addAddress = useAuthStore((s) => s.addAddress);
  const placeOrder = useOrderStore((s) => s.placeOrder);

  const defaultAddress = user.addresses.find((a) => a.isDefault) ?? user.addresses[0];
  const [selectedAddressId, setSelectedAddressId] = useState<string | "new">(defaultAddress?.id ?? "new");
  const [placing, setPlacing] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    control,
    reset,
    getValues,
    formState: { errors },
  } = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    mode: "onTouched",
    defaultValues: {
      fullName: defaultAddress?.fullName ?? user.name,
      email: user.email,
      phone: defaultAddress?.phone ?? user.phone,
      line1: defaultAddress?.line1 ?? "",
      line2: defaultAddress?.line2 ?? "",
      city: defaultAddress?.city ?? "",
      state: defaultAddress?.state ?? "",
      pincode: defaultAddress?.pincode ?? "",
      saveAddress: !defaultAddress,
      delivery: "standard",
      payment: "cod",
      cardNumber: "",
      cardName: "",
      cardExpiry: "",
      cardCvv: "",
    },
  });

  const delivery = useWatch({ control, name: "delivery" });
  const payment = useWatch({ control, name: "payment" });
  const cardNumber = useWatch({ control, name: "cardNumber" }) ?? "";
  const totals = useCartTotals(delivery, payment);

  const pickAddress = (a: Address | "new") => {
    if (a === "new") {
      setSelectedAddressId("new");
      reset({
        ...getValues(),
        fullName: user.name,
        phone: user.phone,
        line1: "",
        line2: "",
        city: "",
        state: "",
        pincode: "",
        saveAddress: true,
      });
      return;
    }
    setSelectedAddressId(a.id);
    reset({ ...getValues(), ...addressValues(a), saveAddress: false });
  };

  const onSubmit = async (values: CheckoutValues) => {
    if (!items.length) return;
    setPlacing(true);
    await sleep(1200);
    const last4 = values.payment === "card" ? digitsOnly(values.cardNumber ?? "").slice(-4) : undefined;
    const order = placeOrder({
      userId: user.id,
      items,
      shippingAddress: {
        fullName: values.fullName,
        email: values.email,
        phone: values.phone,
        line1: values.line1,
        line2: values.line2 || undefined,
        city: values.city,
        state: values.state,
        pincode: values.pincode,
      },
      delivery: values.delivery,
      payment:
        values.payment === "card"
          ? { method: "card", cardLast4: last4, cardBrand: detectCardBrand(values.cardNumber ?? "") }
          : { method: "cod" },
      coupon: couponCode,
    });
    if (selectedAddressId === "new" && values.saveAddress) {
      addAddress({
        label: user.addresses.length ? "Other" : "Home",
        fullName: values.fullName,
        phone: values.phone,
        line1: values.line1,
        line2: values.line2 || undefined,
        city: values.city,
        state: values.state,
        pincode: values.pincode,
        isDefault: user.addresses.length === 0,
      });
    }
    router.replace(`/order-success/${order.id}`);
    clearCart();
    toast.success("Order placed successfully!", { description: `Order ${order.number}` });
  };

  if (placing) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center" role="status">
        <div className="relative mb-6 flex h-20 w-20 items-center justify-center">
          <span className="absolute inset-0 animate-ping rounded-full bg-lime/20" />
          <LoaderCircle className="h-10 w-10 animate-spin text-lime" />
        </div>
        <h2 className="font-display text-2xl font-semibold">Placing your order…</h2>
        <p className="mt-2 text-sm text-muted">Please don&apos;t close this tab. This is a demo — no payment is taken.</p>
      </div>
    );
  }

  if (!items.length) {
    return (
      <EmptyState
        icon={<ShoppingBag className="h-7 w-7" />}
        title="Your bag is empty"
        description="Add a pair or two to your bag before checking out."
        action={<ButtonLink href="/shop">Browse shoes</ButtonLink>}
      />
    );
  }

  const standardShip = shippingFor(totals.subtotal, "standard");
  const brand = detectCardBrand(cardNumber);

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-8 lg:grid-cols-[1fr_400px] lg:items-start">
      <div className="space-y-6">
        <Section step={1} title="Contact details" description="We'll send order updates here.">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Full name" required autoComplete="name" {...register("fullName")} error={errors.fullName?.message} wrapperClassName="sm:col-span-2" />
            <Input label="Email" type="email" required autoComplete="email" {...register("email")} error={errors.email?.message} />
            <Input
              label="Phone"
              type="tel"
              inputMode="numeric"
              required
              autoComplete="tel-national"
              maxLength={10}
              icon={<span className="text-xs font-semibold">+91</span>}
              {...register("phone", { onChange: (e) => setValue("phone", digitsOnly(e.target.value).slice(0, 10)) })}
              error={errors.phone?.message}
            />
          </div>
        </Section>

        <Section step={2} title="Shipping address" description="Choose a saved address or add a new one.">
          {user.addresses.length > 0 && (
            <div className="mb-6 grid gap-3 sm:grid-cols-2">
              {user.addresses.map((a) => (
                <button
                  type="button"
                  key={a.id}
                  onClick={() => pickAddress(a)}
                  aria-pressed={selectedAddressId === a.id}
                  className={cn(
                    "rounded-2xl border p-4 text-left transition",
                    selectedAddressId === a.id ? "border-lime bg-lime/[0.06]" : "border-line bg-card hover:border-line-strong",
                  )}
                >
                  <span className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-sm font-semibold">
                      <MapPin className="h-4 w-4 text-lime" /> {a.label}
                      {a.isDefault && <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] uppercase tracking-wider text-muted">Default</span>}
                    </span>
                    {selectedAddressId === a.id && <Check className="h-4 w-4 text-lime" />}
                  </span>
                  <span className="mt-2 block text-xs leading-relaxed text-muted">
                    {a.fullName}, {a.line1}
                    {a.line2 ? `, ${a.line2}` : ""}, {a.city}, {a.state} – {a.pincode}
                  </span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => pickAddress("new")}
                aria-pressed={selectedAddressId === "new"}
                className={cn(
                  "flex min-h-24 items-center justify-center gap-2 rounded-2xl border border-dashed p-4 text-sm font-semibold transition",
                  selectedAddressId === "new" ? "border-lime text-lime" : "border-line-strong text-muted hover:text-white",
                )}
              >
                <Plus className="h-4 w-4" /> New address
              </button>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Address line 1" required placeholder="House / flat no., building, street" autoComplete="address-line1" {...register("line1")} error={errors.line1?.message} wrapperClassName="sm:col-span-2" />
            <Input label="Address line 2" placeholder="Area, landmark (optional)" autoComplete="address-line2" {...register("line2")} error={errors.line2?.message} wrapperClassName="sm:col-span-2" />
            <Input label="City" required autoComplete="address-level2" {...register("city")} error={errors.city?.message} />
            <Select
              label="State"
              required
              placeholder="Select state"
              options={indianStates.map((s) => ({ value: s, label: s }))}
              {...register("state")}
              error={errors.state?.message}
            />
            <Input
              label="PIN code"
              required
              inputMode="numeric"
              autoComplete="postal-code"
              maxLength={6}
              {...register("pincode", { onChange: (e) => setValue("pincode", digitsOnly(e.target.value).slice(0, 6)) })}
              error={errors.pincode?.message}
            />
            {selectedAddressId === "new" && (
              <div className="flex items-end pb-3">
                <Checkbox label="Save this address to my account" {...register("saveAddress")} />
              </div>
            )}
          </div>
        </Section>

        <Section step={3} title="Delivery option">
          <div className="grid gap-3">
            <OptionCard
              name="delivery"
              value="standard"
              selected={delivery === "standard"}
              onSelect={() => setValue("delivery", "standard")}
              icon={<Truck className="h-5 w-5" />}
              title="Standard delivery"
              subtitle={`4–6 business days · free above ${formatINR(siteConfig.freeShippingThreshold)}`}
              aside={standardShip === 0 ? <span className="text-lime">Free</span> : formatINR(standardShip)}
            />
            <OptionCard
              name="delivery"
              value="express"
              selected={delivery === "express"}
              onSelect={() => setValue("delivery", "express")}
              icon={<Zap className="h-5 w-5" />}
              title="Express delivery"
              subtitle="1–2 business days · priority dispatch"
              aside={totals.shipping === 0 && delivery === "express" ? <span className="text-lime">Free</span> : formatINR(siteConfig.expressShipping)}
            />
          </div>
        </Section>

        <Section step={4} title="Payment" description="Choose how you'd like to pay.">
          <div className="mb-5 flex items-start gap-3 rounded-2xl border border-warning/30 bg-warning/10 p-4 text-sm text-warning">
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              <span className="font-semibold">Demo checkout —</span> no real payment is processed and card details are never stored. Only the last 4 digits are kept for your order record.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <OptionCard
              name="payment"
              value="cod"
              selected={payment === "cod"}
              onSelect={() => setValue("payment", "cod")}
              icon={<Banknote className="h-5 w-5" />}
              title="Cash on delivery"
              subtitle={`Pay when it arrives · +${formatINR(siteConfig.codFee)} fee`}
            />
            <OptionCard
              name="payment"
              value="card"
              selected={payment === "card"}
              onSelect={() => setValue("payment", "card")}
              icon={<CreditCard className="h-5 w-5" />}
              title="Credit / debit card"
              subtitle="Visa, Mastercard, RuPay (demo)"
            />
          </div>

          <AnimatePresence initial={false}>
            {payment === "card" && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Card number"
                    required
                    inputMode="numeric"
                    autoComplete="cc-number"
                    placeholder="1234 5678 9012 3456"
                    icon={<CreditCard className="h-4 w-4" />}
                    rightSlot={cardNumber ? <span className="px-2 text-xs font-semibold text-muted">{brand}</span> : undefined}
                    hint="Test card: 4242 4242 4242 4242"
                    {...register("cardNumber", { onChange: (e) => setValue("cardNumber", formatCardNumber(e.target.value)) })}
                    error={errors.cardNumber?.message}
                    wrapperClassName="sm:col-span-2"
                  />
                  <Input label="Name on card" required autoComplete="cc-name" {...register("cardName")} error={errors.cardName?.message} wrapperClassName="sm:col-span-2" />
                  <Input
                    label="Expiry (MM/YY)"
                    required
                    inputMode="numeric"
                    autoComplete="cc-exp"
                    placeholder="MM/YY"
                    maxLength={5}
                    {...register("cardExpiry", { onChange: (e) => setValue("cardExpiry", formatExpiry(e.target.value)) })}
                    error={errors.cardExpiry?.message}
                  />
                  <Input
                    label="CVV"
                    required
                    type="password"
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder="•••"
                    maxLength={4}
                    {...register("cardCvv", { onChange: (e) => setValue("cardCvv", digitsOnly(e.target.value).slice(0, 4)) })}
                    error={errors.cardCvv?.message}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </Section>

        <Link href="/cart" className="inline-flex items-center gap-2 text-sm text-muted transition hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Back to bag
        </Link>
      </div>

      <OrderSummary
        items={items}
        totals={totals}
        footer={
          <Button type="submit" size="lg" className="w-full" icon={<Lock className="h-4 w-4" />}>
            Place order · {formatINR(totals.total)}
          </Button>
        }
      />
    </form>
  );
}

export function CheckoutView() {
  const hydrated = useHydrated();
  return (
    <div className="container-x py-10 sm:py-14">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-lime">Secure checkout</p>
          <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">Checkout</h1>
        </div>
        <StepIndicator />
      </div>
      {hydrated ? (
        <RequireAuth>{(user) => <CheckoutForm user={user} />}</RequireAuth>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1fr_400px]">
          <div className="space-y-6">
            <div className="skeleton h-64 rounded-3xl" />
            <div className="skeleton h-80 rounded-3xl" />
          </div>
          <div className="skeleton h-96 rounded-3xl" />
        </div>
      )}
    </div>
  );
}
