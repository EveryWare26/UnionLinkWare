import "./globals.css";
import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "UnionLinkWare | Connecting Companies to Communities.",
  description: "Connecting companies, people, schools, talent, and communities through one shared platform."
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
