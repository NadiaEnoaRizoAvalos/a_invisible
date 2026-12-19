import type { Metadata } from "next";
import { Header, Footer } from "@/components/brand";
import "./globals.css";
export const metadata: Metadata = {
  title: {
    default: "Amigo Invisible · Regalá un poquito de alegría",
    template: "%s · Amigo Invisible",
  },
  description:
    "Organizá un intercambio de regalos con tu gente. Creá un grupo, elegí tu avatar frutal y dejá que empiece la sorpresa. Gratis y sin cuenta.",
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-AR" data-scroll-behavior="smooth">
      <body>
        <a className="skip-link" href="#contenido">
          Saltar al contenido
        </a>
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
