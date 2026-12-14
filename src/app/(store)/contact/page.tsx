import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Headphones, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { ContactForm } from "@/components/layout/ContactForm";
import { PageHeader } from "@/components/ui/misc";
import { siteConfig } from "@/data/site";

export const metadata: Metadata = {
  title: "Contact us",
  description: "Get in touch with the TIPTOE care team about orders, sizing, returns or our 3D viewer.",
};

const channels = [
  { icon: Phone, title: "Call us", value: siteConfig.phone, href: `tel:${siteConfig.phone.replace(/\s/g, "")}`, note: "Mon–Sat, 9am–9pm IST" },
  { icon: Mail, title: "Email", value: siteConfig.email, href: `mailto:${siteConfig.email}`, note: "Replies within 24 hours" },
  { icon: MessageCircle, title: "Help centre", value: "Browse FAQs", href: "/faq", note: "Instant answers, 24/7" },
];

const hours = [
  { day: "Monday – Friday", time: "9:00 am – 9:00 pm" },
  { day: "Saturday", time: "10:00 am – 8:00 pm" },
  { day: "Sunday", time: "10:00 am – 6:00 pm (store only)" },
];

export default function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="We're here to help"
        title="Contact us"
        description="Questions about an order, sizing or the 3D viewer? Our care team is just a message away."
      />
      <div className="container-x grid gap-8 py-12 lg:grid-cols-[1fr_1.3fr]">
        <div className="space-y-5">
          {channels.map(({ icon: Icon, title, value, href, note }) => (
            <Link
              key={title}
              href={href}
              className="group flex items-center gap-5 rounded-3xl border border-line bg-card p-5 transition hover:border-lime/40"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-lime/10 text-lime transition group-hover:bg-lime group-hover:text-onlime">
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-subtle">{title}</p>
                <p className="mt-0.5 font-semibold">{value}</p>
                <p className="text-xs text-muted">{note}</p>
              </div>
            </Link>
          ))}

          <div className="rounded-3xl border border-line bg-card p-6">
            <h2 className="flex items-center gap-2 font-semibold">
              <MapPin className="h-4 w-4 text-lime" /> Flagship experience store
            </h2>
            <p className="mt-2 text-sm text-muted">{siteConfig.address}</p>
            <h3 className="mt-6 flex items-center gap-2 font-semibold">
              <Clock className="h-4 w-4 text-lime" /> Opening hours
            </h3>
            <dl className="mt-3 space-y-2 text-sm">
              {hours.map((h) => (
                <div key={h.day} className="flex justify-between gap-4">
                  <dt className="text-muted">{h.day}</dt>
                  <dd>{h.time}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="flex items-start gap-3 rounded-3xl border border-lime/20 bg-lime/[0.06] p-5 text-sm">
            <Headphones className="mt-0.5 h-5 w-5 shrink-0 text-lime" />
            <p className="text-muted">
              Need help with an existing order? Sign in and open <Link href="/account/orders" className="font-semibold text-lime hover:underline">My orders</Link> to
              track it, cancel it or view details instantly.
            </p>
          </div>
        </div>
        <ContactForm />
      </div>
    </>
  );
}
