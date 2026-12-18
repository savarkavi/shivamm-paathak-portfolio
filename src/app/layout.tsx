import type { Metadata } from "next";
import {
  anton,
  archivoBlack,
  bbhHegarty,
  galada,
  reenieBeanie,
  switzer,
  unbounded,
} from "@/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Shivamm Paathak",
  description: "Shivamm Paathak Photographer and Filmmaker",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className={`${switzer.className} ${switzer.variable} ${anton.className} ${anton.variable} ${archivoBlack.className} ${unbounded.className} ${unbounded.variable} ${bbhHegarty.className} ${bbhHegarty.variable} ${galada.className} ${galada.variable} ${reenieBeanie.variable}`}
      >
        {children}
      </body>
    </html>
  );
}
