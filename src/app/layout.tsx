import type { Metadata } from "next";
import "@/styles/globals.css";
import { RootLayoutClient } from "./root-layout-client";

export const metadata: Metadata = {
  title: "Cejack - Tu Aplicación",
  description: "Una aplicación fullStack moderna con Next.js",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body>
        <RootLayoutClient>{children}</RootLayoutClient>
      </body>
    </html>
  );
}
