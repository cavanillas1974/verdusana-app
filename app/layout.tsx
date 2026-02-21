import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Diseñador de Empaques | Ilumina Alimentos",
  description: "Diseña visualmente el empaque de tu propia marca con IA. Maquila de botanas vegetales premium — Hecho en México.",
  keywords: "maquila botanas, chips vegetales, empaque personalizado, México",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className={`${geistSans.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
