import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "GitSkin Studio — Drag-and-Drop GitHub Profile Skin Builder & Marketplace",
  description:
    "Design animated GitHub profile README skins with a Canva-style drag-and-drop builder, auto-compile to SVG/Markdown, and publish to the marketplace.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const clerkReady = Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY
  );

  const shell = (
    <>
      <Navbar clerkReady={clerkReady} />
      {children}
    </>
  );

  return (
    <html lang="en" className="dark">
      <body className="antialiased selection:bg-emerald-500/30 selection:text-emerald-200">
        {clerkReady ? (
          <ClerkProvider
            appearance={{
              variables: {
                colorPrimary: "#10b981",
              },
            }}
          >
            {shell}
          </ClerkProvider>
        ) : (
          shell
        )}
      </body>
    </html>
  );
}
