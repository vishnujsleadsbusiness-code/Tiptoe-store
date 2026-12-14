import { z } from "zod";
import { indianStates } from "@/data/site";

export function digitsOnly(value: string) {
  return value.replace(/\D/g, "");
}

/** Luhn checksum for card numbers. */
export function luhnValid(num: string) {
  const digits = digitsOnly(num);
  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = Number(digits[i]);
    if (double) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    double = !double;
  }
  return digits.length > 0 && sum % 10 === 0;
}

export function detectCardBrand(num: string): string {
  const d = digitsOnly(num);
  if (/^4/.test(d)) return "Visa";
  if (/^(5[1-5]|2[2-7])/.test(d)) return "Mastercard";
  if (/^(60|65|81|82|508)/.test(d)) return "RuPay";
  if (/^3[47]/.test(d)) return "Amex";
  return "Card";
}

export function formatCardNumber(value: string) {
  return digitsOnly(value)
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, "$1 ");
}

export function formatExpiry(value: string) {
  const d = digitsOnly(value).slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
}

/** True when an MM/YY expiry is in the current month or later. */
export function expiryValid(value: string, now: Date) {
  const m = /^(\d{2})\/(\d{2})$/.exec(value);
  if (!m) return false;
  const month = Number(m[1]);
  const year = 2000 + Number(m[2]);
  if (month < 1 || month > 12) return false;
  const current = now.getFullYear() * 12 + now.getMonth();
  return year * 12 + (month - 1) >= current;
}

export const checkoutSchema = z
  .object({
    fullName: z.string().trim().min(2, "Enter your full name."),
    email: z.string().trim().min(1, "Email is required.").email("Enter a valid email address."),
    phone: z
      .string()
      .trim()
      .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number."),
    line1: z.string().trim().min(5, "Enter your house / flat and street."),
    line2: z.string().trim().optional(),
    city: z.string().trim().min(2, "Enter your city."),
    state: z
      .string()
      .min(1, "Select your state.")
      .refine((s) => indianStates.includes(s), "Select a valid state."),
    pincode: z
      .string()
      .trim()
      .regex(/^[1-9]\d{5}$/, "Enter a valid 6-digit PIN code."),
    saveAddress: z.boolean().optional(),
    delivery: z.enum(["standard", "express"]),
    payment: z.enum(["cod", "card"]),
    cardNumber: z.string().optional(),
    cardName: z.string().optional(),
    cardExpiry: z.string().optional(),
    cardCvv: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.payment !== "card") return;
    const num = digitsOnly(data.cardNumber ?? "");
    if (num.length !== 16) {
      ctx.addIssue({ code: "custom", path: ["cardNumber"], message: "Card number must be 16 digits." });
    } else if (!luhnValid(num)) {
      ctx.addIssue({ code: "custom", path: ["cardNumber"], message: "This card number is not valid." });
    }
    if (!data.cardName || data.cardName.trim().length < 2) {
      ctx.addIssue({ code: "custom", path: ["cardName"], message: "Enter the name on the card." });
    }
    if (!/^\d{2}\/\d{2}$/.test(data.cardExpiry ?? "")) {
      ctx.addIssue({ code: "custom", path: ["cardExpiry"], message: "Use MM/YY format." });
    } else if (!expiryValid(data.cardExpiry!, new Date())) {
      ctx.addIssue({ code: "custom", path: ["cardExpiry"], message: "This card has expired." });
    }
    if (!/^\d{3,4}$/.test(data.cardCvv ?? "")) {
      ctx.addIssue({ code: "custom", path: ["cardCvv"], message: "CVV must be 3 or 4 digits." });
    }
  });

export type CheckoutValues = z.infer<typeof checkoutSchema>;

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter your name."),
  email: z.string().trim().min(1, "Email is required.").email("Enter a valid email address."),
  subject: z.string().min(1, "Choose a topic."),
  orderNumber: z.string().trim().optional(),
  message: z.string().trim().min(20, "Tell us a little more (at least 20 characters)."),
});

export type ContactValues = z.infer<typeof contactSchema>;
