import Link from "next/link";
import Image from "next/image";
import { Icon } from "./icons";
export function Brand() {
  return (
    <Link href="/" className="brand" aria-label="Amigo Invisible, inicio">
      <Image
        className="brand-fruit"
        src="/images/interiores/frutilla-tierna.png"
        alt=""
        width={46}
        height={50}
        loading="eager"
      />
      <span>
        amigo
        <br />
        invisible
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
    <footer className="site-footer">
      <Image
        className="footer-foliage footer-left"
        src="/images/hero/rama-inferior.png"
        alt=""
        width={414}
        height={179}
        sizes="(max-width: 768px) 120px, 210px"
        loading="eager"
      />
      <Image
        className="footer-foliage footer-right"
        src="/images/hero/rama-inferior.png"
        alt=""
        width={414}
        height={179}
        sizes="(max-width: 768px) 120px, 210px"
        loading="eager"
      />
      <div className="wrap footer-content">
        <Brand />
        <nav aria-label="Ayuda y acceso">
          <Link href="/">Inicio</Link>
          <Link href="/unirse?recuperar=1">Recuperar acceso</Link>
        </nav>
      </div>
    </footer>
  );
}
