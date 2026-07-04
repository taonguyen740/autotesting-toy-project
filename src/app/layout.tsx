import type { Metadata } from "next";
import "../styles/globals.css";
import { Providers } from "@/components/Providers/Providers";

export const metadata: Metadata = {
  title: "TaskFlow — Task Management App",
  description: "A toy project built for learning automated testing with Next.js & Playwright",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
