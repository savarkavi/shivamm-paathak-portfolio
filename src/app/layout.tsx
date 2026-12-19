import type { Metadata } from "next";
import {
  akatab,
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
        className={`${akatab.className} ${akatab.variable} ${switzer.variable} ${anton.variable} ${archivoBlack.variable} ${unbounded.variable} ${bbhHegarty.variable} ${galada.variable} ${reenieBeanie.variable}`}
      >
        {children}
      </body>
    </html>
  );
}
