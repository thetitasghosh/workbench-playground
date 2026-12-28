import type { Metadata } from "next";
import CanvasPlayground from "@/components/canvas-playground";
import { SITE_NAME, SITE_DESCRIPTION, SITE_OG_IMAGE } from "@/lib/site-metadata";

export const metadata: Metadata = {
  title: "Studio",
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: "/workbench",
  },
  openGraph: {
    title: `Studio | ${SITE_NAME}`,
    description: SITE_DESCRIPTION,
    url: "/workbench",
    images: [{ url: SITE_OG_IMAGE, width: 256, height: 256, alt: "Workbench icon" }],
  },
};

export default function WorkbenchPage() {
  return (
    <main className="flex-1 w-full min-h-dvh flex flex-col">
      <CanvasPlayground />
    </main>
  );
}
