import "./globals.css";
import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "UnionLinkWare | Everyone. Everywhere. Connected.",
  description: "A connected workspace for organizations, people, and communities."
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
