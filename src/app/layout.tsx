import "./globals.css";
import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "UnionLinkWare | Connecting Companies to Communities.",
  description: "Connecting companies, people, schools, talent, and communities through one shared platform. The more companies that participate, the more people and young people we can impact—building stronger communities and a brighter future for everyone."
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
