import type { Metadata, Viewport } from "next";
import { Archivo, IBM_Plex_Mono, Noto_Naskh_Arabic } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { StoreHydrator } from "@/components/app/store-hydrator";
import "./globals.css";

const archivo = Archivo({ variable: "--font-sans", subsets: ["latin"], axes: ["wdth"] });
const plexMono = IBM_Plex_Mono({ variable: "--font-plex-mono", subsets: ["latin"], weight: ["400", "500", "600"] });
const naskh = Noto_Naskh_Arabic({ variable: "--font-naskh", subsets: ["arabic"], weight: ["700"] });

export const metadata: Metadata = {
  title: "Tagaza · your collections agent",
  description: "The AI collections agent for Pakistani shopkeepers, tutors and academies.",
};

export const viewport: Viewport = { themeColor: "#FBF6EA", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${plexMono.variable} ${naskh.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <StoreHydrator />
        {children}
        <Toaster />
      </body>
    </html>
  );
}
