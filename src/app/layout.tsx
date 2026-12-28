import type { Metadata, Viewport } from "next";
import "./globals.css";
import { baseMetadata } from "@/lib/site-metadata";
import { STORAGE_KEYS } from "@/lib/storage-keys";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { PreferencesProvider } from "@/components/providers/preferences-provider";
import { UsageHistoryProvider } from "@/components/providers/usage-history-provider";
import { PromptLibraryProvider } from "@/components/providers/prompt-library-provider";

export const metadata: Metadata = baseMetadata;

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('${STORAGE_KEYS.THEME}') || 'system';
    var isDark = stored === 'dark' || (stored === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', isDark);
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className="h-full antialiased">
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        {/* App Router font stylesheet link for offline-safe build */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Host+Grotesk:wght@400;500&family=Atkinson+Hyperlegible+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-dvh flex flex-col font-sans bg-paper text-ink">
        <ThemeProvider>
          <PreferencesProvider>
            <PromptLibraryProvider>
              <UsageHistoryProvider>{children}</UsageHistoryProvider>
            </PromptLibraryProvider>
          </PreferencesProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
