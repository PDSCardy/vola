"use client";

import { FormEvent, useState } from "react";

export function ContactForm() {
  const [sent, setSent] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSent(true);
  }

  return (
    <form
      onSubmit={onSubmit}
      className="mt-8 space-y-4 rounded-[28px] border border-volsa-line bg-white p-6"
      data-contact-provider="unwired"
    >
      {/* Wire a form provider later: Formspree, Shopify, or a custom inbox. */}
      <div>
        <label htmlFor="name" className="text-sm font-medium text-volsa-navy">
          Name
        </label>
        <input
          id="name"
          name="name"
          required
          className="mt-2 h-12 w-full rounded-2xl border border-volsa-line px-4 outline-none ring-volsa-sky focus:ring-2"
        />
      </div>
      <div>
        <label htmlFor="email" className="text-sm font-medium text-volsa-navy">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          className="mt-2 h-12 w-full rounded-2xl border border-volsa-line px-4 outline-none ring-volsa-sky focus:ring-2"
        />
      </div>
      <div>
        <label htmlFor="message" className="text-sm font-medium text-volsa-navy">
          Message
        </label>
        <textarea
          id="message"
          name="message"
          required
          rows={5}
          className="mt-2 w-full rounded-2xl border border-volsa-line px-4 py-3 outline-none ring-volsa-sky focus:ring-2"
        />
      </div>
      <button
        type="submit"
        className="h-12 rounded-full bg-volsa-blue px-6 text-sm font-semibold text-white"
      >
        Send message
      </button>
      {sent ? (
        <p className="text-sm text-volsa-ink/75">
          Thanks. Message delivery is not connected yet.
        </p>
      ) : null}
    </form>
  );
}
