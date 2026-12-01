import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cuenta regresiva para Navidad",
  description: "Descubre cuántos días, horas, minutos y segundos faltan para Navidad.",
  icons: { icon: "/navidad.svg" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
