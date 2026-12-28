import type { Metadata } from "next";
import SettingsView from "@/components/settings/settings-view";

export const metadata: Metadata = {
  title: "Settings",
  description:
    "Configure Workbench appearance, AI provider credentials, default prompts, export resolution, and local Chrome storage.",
  alternates: {
    canonical: "/settings",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function SettingsPage() {
  return (
    <main className="flex-1 w-full min-h-dvh flex flex-col">
      <SettingsView />
    </main>
  );
}
