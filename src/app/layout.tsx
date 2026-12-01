import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Carta de Bebidas Navideñas",
  description: "Descubre la bebida del día y explora recetas para las fiestas.",
  icons: { icon: "/navidad.svg" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
