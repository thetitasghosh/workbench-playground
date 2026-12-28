import type { Metadata } from "next";
import LandingView from "@/components/landing/landing-view";
import { SITE_NAME, SITE_DESCRIPTION, SITE_OG_IMAGE } from "@/lib/site-metadata";

export const metadata: Metadata = {
  title: `${SITE_NAME} — AI Catalog Asset Studio`,
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: `${SITE_NAME} — AI Catalog Asset Studio`,
    description: SITE_DESCRIPTION,
    url: "/",
    images: [{ url: SITE_OG_IMAGE, width: 256, height: 256, alt: "Workbench icon" }],
  },
};

export default function Home() {
  return <LandingView />;
}
