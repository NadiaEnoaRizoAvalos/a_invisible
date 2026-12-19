import Link from "next/link";
import { Icon } from "./icons";
export function Brand() {
  return (
    <Link href="/" className="brand" aria-label="Amigo Invisible, inicio">
      <span className="brand-mark">
        <Icon name="fruit" size={23} />
      </span>
      <span>
        amigo
        <br />
        invisible<span className="brand-dot">✳</span>
      </span>
    </Link>
  );
}
export function Header() {
  return (
    <header className="site-header wrap">
      <Brand />
      <nav aria-label="Navegación principal">
        <Link className="nav-text" href="/mis-grupos">
          Mis grupos
        </Link>
        <Link className="nav-text" href="/unirse">
          Unirme a un grupo
        </Link>
        <Link className="button button-small dark" href="/crear">
          Crear grupo <Icon name="plus" size={17} />
        </Link>
      </nav>
    </header>
  );
}
export function Footer() {
  return (
    <footer className="site-footer wrap">
      <Brand />
      <p>Un secreto compartido. Un regalo con cariño.</p>
      <span>Hecho para estar más cerca.</span>
    </footer>
  );
}
