const PRODUCTION_SITE_URL = "https://volsabeauty.com";

export function getSiteUrl() {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (fromEnv) {
    return fromEnv.replace(/\/$/, "");
  }

  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.replace(/\/$/, "")}`;
  }

  if (process.env.NODE_ENV !== "production") {
    return "http://localhost:3000";
  }

  return PRODUCTION_SITE_URL;
}

export const siteConfig = {
  name: "Volsa",
  tagline: "Up and at 'em.",
  description:
    "Volsa Beauty makes under-eye patches for a fresher start. Clean, easy, and ready when you are.",
};
