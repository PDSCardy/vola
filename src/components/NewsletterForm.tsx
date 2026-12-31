"use client";

import { FormEvent, useState } from "react";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
  }

  return (
    <form
      onSubmit={onSubmit}
      className="mt-6 flex flex-col gap-3 sm:flex-row"
      data-newsletter-provider="unwired"
    >
      {/* Wire a provider later: Klaviyo, Shopify Email, Mailchimp, or similar. */}
      <label className="sr-only" htmlFor="newsletter-email">
        Email
      </label>
      <input
        id="newsletter-email"
        type="email"
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="Your email"
        className="h-12 flex-1 rounded-full border border-volsa-line bg-white px-5 text-sm outline-none ring-volsa-sky focus:ring-2"
      />
      <button
        type="submit"
        className="h-12 rounded-full bg-volsa-blue px-6 text-sm font-semibold text-white transition hover:bg-[#3266c2]"
      >
        Notify me
      </button>
      {submitted ? (
        <p className="basis-full text-sm text-volsa-ink/80">
          Thanks. Newsletter delivery is not connected yet.
        </p>
      ) : null}
    </form>
  );
}
