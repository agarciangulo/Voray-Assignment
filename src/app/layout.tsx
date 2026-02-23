import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Voray TDABC Analyzer",
  description:
    "Time-Driven Activity-Based Costing analysis for Voray SmartGatherings",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
