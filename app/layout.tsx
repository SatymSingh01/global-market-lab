import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Global Market Lab",
  description:
    "A readable dashboard of US stocks, metals, oil, commodities and world indices. Educational, not investment advice.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
