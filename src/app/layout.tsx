import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Calendario de Metas 2027",
  description:
    "Planificador anual de metas 2027 con exportación vectorial lista para imprimir (Póster A3 y Pack 12 meses).",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="antialiased">{children}</body>
    </html>
  );
}
