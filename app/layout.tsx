import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "react-hot-toast";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "ONEMISSION OS — Brand Command Center",
  description:
    "Internal operating system of ONEMISSION. Inventory, finance, AI insights, and strategic planning — calmly unified.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={inter.variable} suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <ThemeProvider>{children}</ThemeProvider>
        <Toaster
          position="bottom-right"
          toastOptions={{
            duration: 3500,
            style: {
              background: "var(--bg-elevated)",
              color: "var(--text-primary)",
              border: "1px solid var(--border-strong)",
              borderRadius: "12px",
              fontSize: "13px",
              padding: "10px 14px",
            },
            error: {
              iconTheme: { primary: "var(--danger)", secondary: "var(--bg-elevated)" },
            },
            success: {
              iconTheme: { primary: "var(--success)", secondary: "var(--bg-elevated)" },
            },
          }}
        />
      </body>
    </html>
  );
}
