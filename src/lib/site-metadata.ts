import type { Metadata } from "next";

export const SITE_NAME = "Workbench";
export const SITE_DESCRIPTION =
  "Node-based AI product photography and 1:1 catalog asset studio supporting Pollinations.ai, Cloudflare Workers AI, Google Gemini, OpenAI, and custom endpoints.";
export const SITE_OG_IMAGE = "/workbench-logo.png";

export function getSiteUrl(): URL {
  const explicitUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicitUrl) {
    try {
      return new URL(explicitUrl);
    } catch {
      // Fallback below
    }
  }
  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl) {
    return new URL(`https://${vercelUrl}`);
  }
  return new URL("http://localhost:3000");
}

export const baseMetadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: {
    default: `${SITE_NAME} — AI Catalog Asset Studio`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "Workbench",
    "AI product photography",
    "catalog asset generator",
    "Cloudflare Workers AI",
    "Pollinations.ai",
    "1:1 PNG export",
  ],
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: `${SITE_NAME} — AI Catalog Asset Studio`,
    description: SITE_DESCRIPTION,
    url: "/",
    images: [
      {
        url: SITE_OG_IMAGE,
        width: 256,
        height: 256,
        alt: "Workbench icon",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — AI Catalog Asset Studio`,
    description: SITE_DESCRIPTION,
    images: [SITE_OG_IMAGE],
  },
  robots: {
    index: true,
    follow: true,
  },
};
