import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms",
  description: "Placeholder terms of use for Volsa.",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <h1 className="font-brand text-4xl text-volsa-navy">Terms</h1>
      <div className="mt-6 space-y-4 text-sm leading-7 text-volsa-ink/80">
        <p>
          This is a placeholder terms page. Replace it with the live terms before
          launch.
        </p>
        <p>
          Product availability, pricing, shipping, and returns will follow the
          connected Shopify store once checkout is live.
        </p>
      </div>
    </div>
  );
}
