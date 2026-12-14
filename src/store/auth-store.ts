"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEMO_USER } from "@/data/site";
import { uid } from "@/lib/utils";
import type { Address, User } from "@/types";
import { SESSION_FLAG, STORAGE_KEYS, localJSONStorage } from "./storage";

export type AuthResult = { ok: true; message: string } | { ok: false; message: string };
export type OtpPurpose = "register" | "reset";

export interface PendingOtp {
  email: string;
  code: string;
  purpose: OtpPurpose;
  expiresAt: number;
}

export const DEMO_USER_ID = "user-demo";

const demoUser: User = {
  id: DEMO_USER_ID,
  name: DEMO_USER.name,
  email: DEMO_USER.email,
  phone: "9876543210",
  password: DEMO_USER.password,
  verified: true,
  createdAt: "2025-08-14T10:00:00.000Z",
  addresses: [
    {
      id: "addr-demo-1",
      label: "Home",
      fullName: DEMO_USER.name,
      phone: "9876543210",
      line1: "Flat 1204, Skyline Residency",
      line2: "100 Feet Road, Indiranagar",
      city: "Bengaluru",
      state: "Karnataka",
      pincode: "560038",
      isDefault: true,
    },
    {
      id: "addr-demo-2",
      label: "Work",
      fullName: DEMO_USER.name,
      phone: "9876543210",
      line1: "Prism Towers, Level 9",
      line2: "Outer Ring Road, Bellandur",
      city: "Bengaluru",
      state: "Karnataka",
      pincode: "560103",
      isDefault: false,
    },
  ],
};

interface AuthState {
  users: User[];
  currentUserId: string | null;
  remember: boolean;
  pendingOtp: PendingOtp | null;
  /** Email allowed to set a new password after a verified reset OTP. */
  resetEmail: string | null;

  login: (email: string, password: string, remember: boolean) => AuthResult;
  demoLogin: () => AuthResult;
  register: (data: { name: string; email: string; phone: string; password: string }) => AuthResult;
  sendOtp: (email: string, purpose: OtpPurpose) => AuthResult;
  verifyOtp: (code: string) => AuthResult & { purpose?: OtpPurpose };
  resetPassword: (password: string) => AuthResult;
  logout: () => void;

  updateProfile: (data: { name: string; email: string; phone: string }) => AuthResult;
  changePassword: (current: string, next: string) => AuthResult;
  addAddress: (address: Omit<Address, "id">) => void;
  updateAddress: (id: string, address: Omit<Address, "id">) => void;
  deleteAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
}

const norm = (email: string) => email.trim().toLowerCase();

function markSession() {
  try {
    sessionStorage.setItem(SESSION_FLAG, "1");
  } catch {
    /* ignore */
  }
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => {
      const updateCurrent = (fn: (u: User) => User) => {
        const id = get().currentUserId;
        if (!id) return;
        set({ users: get().users.map((u) => (u.id === id ? fn(u) : u)) });
      };

      const withDefault = (addresses: Address[]): Address[] => {
        if (addresses.length && !addresses.some((a) => a.isDefault)) {
          return addresses.map((a, i) => ({ ...a, isDefault: i === 0 }));
        }
        return addresses;
      };

      return {
        users: [demoUser],
        currentUserId: null,
        remember: true,
        pendingOtp: null,
        resetEmail: null,

        login: (email, password, remember) => {
          const user = get().users.find((u) => u.email === norm(email));
          if (!user || user.password !== password) {
            return { ok: false, message: "Incorrect email or password." };
          }
          if (!user.verified) {
            get().sendOtp(user.email, "register");
            return { ok: false, message: "Please verify your email first — we've sent a new code." };
          }
          markSession();
          set({ currentUserId: user.id, remember });
          return { ok: true, message: `Welcome back, ${user.name.split(" ")[0]}!` };
        },

        demoLogin: () => get().login(DEMO_USER.email, DEMO_USER.password, true),

        register: ({ name, email, phone, password }) => {
          const e = norm(email);
          const existing = get().users.find((u) => u.email === e);
          if (existing?.verified) return { ok: false, message: "An account with this email already exists." };
          const user: User = {
            id: existing?.id ?? uid("user-"),
            name: name.trim(),
            email: e,
            phone,
            password,
            verified: false,
            addresses: [],
            createdAt: new Date().toISOString(),
          };
          set({ users: existing ? get().users.map((u) => (u.id === existing.id ? user : u)) : [...get().users, user] });
          get().sendOtp(e, "register");
          return { ok: true, message: "Account created — verify your email to continue." };
        },

        sendOtp: (email, purpose) => {
          const e = norm(email);
          if (!get().users.some((u) => u.email === e)) {
            return { ok: false, message: "We couldn't find an account with that email." };
          }
          const code = String(Math.floor(100000 + Math.random() * 900000));
          set({ pendingOtp: { email: e, code, purpose, expiresAt: Date.now() + 10 * 60 * 1000 } });
          return { ok: true, message: "Verification code sent." };
        },

        verifyOtp: (code) => {
          const pending = get().pendingOtp;
          if (!pending) return { ok: false, message: "No verification in progress. Please request a new code." };
          if (Date.now() > pending.expiresAt) return { ok: false, message: "This code has expired. Request a new one." };
          if (code.trim() !== pending.code) return { ok: false, message: "Incorrect code. Please try again." };

          if (pending.purpose === "register") {
            const user = get().users.find((u) => u.email === pending.email);
            set({
              users: get().users.map((u) => (u.email === pending.email ? { ...u, verified: true } : u)),
              currentUserId: user?.id ?? null,
              remember: true,
              pendingOtp: null,
            });
            markSession();
            return { ok: true, message: "Email verified — you're signed in!", purpose: "register" };
          }
          set({ resetEmail: pending.email, pendingOtp: null });
          return { ok: true, message: "Code verified. Set your new password.", purpose: "reset" };
        },

        resetPassword: (password) => {
          const email = get().resetEmail;
          if (!email) return { ok: false, message: "Your reset session has expired. Please start again." };
          set({
            users: get().users.map((u) => (u.email === email ? { ...u, password, verified: true } : u)),
            resetEmail: null,
          });
          return { ok: true, message: "Password updated. You can now sign in." };
        },

        logout: () => {
          try {
            sessionStorage.removeItem(SESSION_FLAG);
          } catch {
            /* ignore */
          }
          set({ currentUserId: null });
        },

        updateProfile: ({ name, email, phone }) => {
          const id = get().currentUserId;
          const e = norm(email);
          if (get().users.some((u) => u.email === e && u.id !== id)) {
            return { ok: false, message: "That email is already used by another account." };
          }
          updateCurrent((u) => ({ ...u, name: name.trim(), email: e, phone }));
          return { ok: true, message: "Profile updated." };
        },

        changePassword: (current, next) => {
          const user = get().users.find((u) => u.id === get().currentUserId);
          if (!user) return { ok: false, message: "You need to be signed in." };
          if (user.password !== current) return { ok: false, message: "Your current password is incorrect." };
          if (current === next) return { ok: false, message: "New password must be different." };
          updateCurrent((u) => ({ ...u, password: next }));
          return { ok: true, message: "Password changed successfully." };
        },

        addAddress: (address) =>
          updateCurrent((u) => {
            const a: Address = { ...address, id: uid("addr-") };
            const list = a.isDefault ? u.addresses.map((x) => ({ ...x, isDefault: false })) : u.addresses;
            return { ...u, addresses: withDefault([...list, a]) };
          }),

        updateAddress: (id, address) =>
          updateCurrent((u) => {
            const list = u.addresses.map((x) =>
              x.id === id ? { ...address, id } : address.isDefault ? { ...x, isDefault: false } : x,
            );
            return { ...u, addresses: withDefault(list) };
          }),

        deleteAddress: (id) =>
          updateCurrent((u) => ({ ...u, addresses: withDefault(u.addresses.filter((a) => a.id !== id)) })),

        setDefaultAddress: (id) =>
          updateCurrent((u) => ({ ...u, addresses: u.addresses.map((a) => ({ ...a, isDefault: a.id === id })) })),
      };
    },
    {
      name: STORAGE_KEYS.auth,
      storage: localJSONStorage,
      skipHydration: true,
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<AuthState>;
        const users = p.users?.length ? p.users : current.users;
        const withDemo = users.some((u) => u.id === DEMO_USER_ID) ? users : [demoUser, ...users];
        let currentUserId = p.currentUserId ?? null;
        // "Remember me" off → session ends when the browser session ends.
        if (currentUserId && p.remember === false) {
          let alive = false;
          try {
            alive = sessionStorage.getItem(SESSION_FLAG) === "1";
          } catch {
            alive = false;
          }
          if (!alive) currentUserId = null;
        }
        return { ...current, ...p, users: withDemo, currentUserId };
      },
    },
  ),
);

export function useCurrentUser(): User | null {
  return useAuthStore((s) => s.users.find((u) => u.id === s.currentUserId) ?? null);
}
