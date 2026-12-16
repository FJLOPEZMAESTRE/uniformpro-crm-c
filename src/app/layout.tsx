import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "UniformPro — CRM B2B & Cotizador Técnico",
  description:
    "Sistema de gestión comercial, embudo Kanban y cotizador de uniformes con curva de tallas.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="antialiased min-h-screen bg-slate-950 text-slate-100">
        {children}
      </body>
    </html>
  );
}
