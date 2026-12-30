import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy",
  description: "Placeholder privacy policy for Vola.",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <h1 className="font-brand text-4xl text-vola-navy">Privacy</h1>
      <div className="mt-6 space-y-4 text-sm leading-7 text-vola-ink/80">
        <p>
          This is a placeholder privacy page. Replace it with the live policy before
          launch.
        </p>
        <p>
          When the store is connected, this page should explain what customer
          information is collected at checkout, how newsletter signups are stored, and
          how to request a data update or deletion.
        </p>
      </div>
    </div>
  );
}
