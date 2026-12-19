import Link from "next/link";
import { InteriorArt } from "@/components/interior-art";
export default function NotFound() {
  return (
    <main id="contenido" className="wrap access-error">
      <InteriorArt kind="recuperar" className="auxiliary-art" />
      <h1>Página no encontrada</h1>
      <p>No encontramos esa página. Volvé al inicio para encontrar tu grupo.</p>
      <Link href="/" className="button dark">
        Volver al inicio
      </Link>
    </main>
  );
}
