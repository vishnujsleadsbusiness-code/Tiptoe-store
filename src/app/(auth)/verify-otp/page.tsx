import type { Metadata } from "next";
import { OtpForm } from "@/components/auth/OtpForm";

export const metadata: Metadata = { title: "Verify code" };

export default function Page() {
  return <OtpForm />;
}
