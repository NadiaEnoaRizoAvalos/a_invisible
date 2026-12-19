import Link from "next/link";
import { Avatar } from "@/components/avatar";
export default function NotFound() {
  return (
    <main id="contenido" className="wrap access-error">
      <Avatar avatarKey="naranja-gatito" size={180} />
      <span className="eyebrow">POR ACÁ NO ERA</span>
      <h1>
        Esta sorpresa
        <br />
        no está acá.
      </h1>
      <p>No encontramos esa página. Volvé al inicio para encontrar tu grupo.</p>
      <Link href="/" className="button dark">
        Volver al inicio
      </Link>
    </main>
  );
}
