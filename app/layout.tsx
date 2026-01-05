import type { Metadata } from "next";
import "./globals.css";
import { ClientWalletProvider } from "@/components/ClientWalletProvider";

export const metadata: Metadata = {
  title: "NFT Mint UI",
  description: "UI de mint pour Candy Machine devnet",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <ClientWalletProvider>
          {children}
        </ClientWalletProvider>
      </body>
    </html>
  );
}
