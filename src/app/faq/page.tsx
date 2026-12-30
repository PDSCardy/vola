import type { Metadata } from "next";
import { faqs } from "@/data/content";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Answers to common questions about Vola under-eye patches.",
};

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <h1 className="font-brand text-4xl text-vola-navy">FAQ</h1>
      <div className="mt-8 divide-y divide-vola-line rounded-[28px] border border-vola-line bg-white">
        {faqs.map((item) => (
          <details key={item.question} className="px-6 py-5">
            <summary className="cursor-pointer font-brand text-lg text-vola-navy">
              {item.question}
            </summary>
            <p className="mt-3 text-sm leading-6 text-vola-ink/75">{item.answer}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
