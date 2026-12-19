import Image from "next/image";
import type { ReactNode } from "react";
import create from "../../public/images/interiores/crear-grupo.png";
import invitation from "../../public/images/interiores/invitacion.png";
import groups from "../../public/images/interiores/grupos.png";
import wishes from "../../public/images/interiores/deseos.png";
import reveal from "../../public/images/interiores/revelacion.png";
import recovery from "../../public/images/interiores/recuperar-acceso.png";

const illustrations = {
  crear: create,
  invitacion: invitation,
  grupos: groups,
  deseos: wishes,
  revelacion: reveal,
  recuperar: recovery,
};
type Illustration = keyof typeof illustrations;

export function InteriorArt({
  kind,
  className = "",
}: {
  kind: Illustration;
  className?: string;
}) {
  return (
    <div className={`interior-art ${className}`} aria-hidden="true">
      <Image
        src={illustrations[kind]}
        alt=""
        sizes="(max-width: 768px) 180px, 360px"
        loading="eager"
      />
    </div>
  );
}

export function InteriorHeading({
  title,
  description,
  art,
  children,
}: {
  title: string;
  description?: string;
  art: Illustration;
  children?: ReactNode;
}) {
  return (
    <div className="page-intro">
      <div>
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {children}
      <InteriorArt kind={art} className="heading-art" />
    </div>
  );
}
