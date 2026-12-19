"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, DateLabel, ErrorMessage, Loading } from "@/components/ui";
import { Avatar } from "@/components/avatar";
import { Icon } from "@/components/icons";
type Membership = {
  id: string;
  name: string;
  avatarKey: string;
  group: {
    id: string;
    title: string;
    status: string;
    eventDate: string | null;
  };
};
export default function MyGroups() {
  const [memberships, setMemberships] = useState<Membership[]>();
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    api<Membership[]>("my-groups")
      .then((data) => {
        if (active) setMemberships(data);
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, []);
  return (
    <main id="contenido" className="wrap my-groups">
      <div className="page-intro">
        <div>
          <span className="eyebrow">TU GENTE, TUS SORPRESAS</span>
          <h1>Mis grupos.</h1>
          <p>Los intercambios a los que ingresaste en este navegador.</p>
        </div>
        <Link className="button dark" href="/crear">
          Crear grupo <Icon name="plus" size={18} />
        </Link>
      </div>
      <ErrorMessage message={error} />
      {!memberships && !error ? (
        <Loading />
      ) : memberships?.length ? (
        <div className="membership-grid">
          {memberships.map((m) => (
            <Link
              className="membership-card"
              key={m.id}
              href={`/grupo/${m.group.id}`}
            >
              <Avatar avatarKey={m.avatarKey} size={90} />
              <div>
                <span className="eyebrow">
                  {m.group.status === "DRAWN"
                    ? "SORTEO REALIZADO"
                    : "GRUPO ABIERTO"}
                </span>
                <h2>{m.group.title}</h2>
                <p>Participás como {m.name}</p>
                <span className="field-help">
                  <DateLabel value={m.group.eventDate} />
                </span>
              </div>
              <Icon name="arrow" />
            </Link>
          ))}
        </div>
      ) : (
        !error && (
          <div className="empty-state">
            <Avatar avatarKey="durazno-perrito" size={180} />
            <h2>Tu próxima sorpresa empieza acá.</h2>
            <p>Creá un grupo o sumate con el enlace que te compartieron.</p>
            <Link className="button dark" href="/unirse">
              Tengo una invitación <Icon name="arrow" />
            </Link>
          </div>
        )
      )}
      <div className="recovery-prompt">
        <Icon name="lock" size={24} />
        <div>
          <h3>¿Tu grupo está en otro dispositivo?</h3>
          <p>
            Usá el código del grupo y tu código privado para recuperar tu
            acceso.
          </p>
        </div>
        <Link className="text-link" href="/unirse?recuperar=1">
          Recuperar acceso ↗
        </Link>
      </div>
    </main>
  );
}
