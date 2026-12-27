import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "PHARMACIE BOURICHE EL-HABIB | Sidi Larbi, Sabra",
  description: "Parapharmacie et produits de santé et bien-être à Sidi Larbi, Sabra, Tlemcen."
};
export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) {
  return <html lang="fr"><body>{children}</body></html>;
}