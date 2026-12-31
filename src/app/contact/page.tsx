import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { contactCopy } from "@/data/content";

export const metadata: Metadata = {
  title: "Contact",
  description: contactCopy.body,
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <h1 className="font-brand text-4xl text-volsa-navy">{contactCopy.title}</h1>
      <p className="mt-4 max-w-xl text-base leading-7 text-volsa-ink/80">
        {contactCopy.body}
      </p>
      <p className="mt-3 text-sm text-volsa-ink/75">
        Placeholder inbox: {contactCopy.email}
      </p>
      <ContactForm />
    </div>
  );
}
