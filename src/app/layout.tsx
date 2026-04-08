import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "NeuroFit - Entrenamiento Cognitivo",
  description: "Ejercicios diseñados para mejorar funciones cognitivas: memoria, atención, velocidad de procesamiento, cálculo y percepción visual.",
  keywords: ["NeuroFit", "Cognitivo", "Memoria", "Atención", "Entrenamiento Mental", "Neurología"],
  authors: [{ name: "NeuroFit Team" }],
  icons: {
    icon: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg",
  },
  openGraph: {
    title: "NeuroFit - Entrenamiento Cognitivo",
    description: "Ejercicios diseñados para mejorar funciones cognitivas",
    url: "https://chat.z.ai",
    siteName: "NeuroFit",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "NeuroFit - Entrenamiento Cognitivo",
    description: "Ejercicios diseñados para mejorar funciones cognitivas",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
