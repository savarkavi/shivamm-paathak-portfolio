import {
  Anton,
  Archivo_Black,
  Unbounded,
  BBH_Hegarty,
  Galada,
} from "next/font/google";
import localFont from "next/font/local";

export const anton = Anton({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-anton",
});

export const archivoBlack = Archivo_Black({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-archivo-black",
});

export const unbounded = Unbounded({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-unbounded",
});

export const bbhHegarty = BBH_Hegarty({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-bbh-hegarty",
});

export const galada = Galada({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-galada",
});

export const switzer = localFont({
  src: "../../public/fonts/Switzer-Variable.ttf",
  weight: "100 900",
  variable: "--font-switzer-family",
});
