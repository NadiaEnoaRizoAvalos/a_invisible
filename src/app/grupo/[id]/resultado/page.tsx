"use client";
import Link from "next/link";
import { useState } from "react";
import { useGroup, type Person, type Wish } from "@/components/group-context";
import { Avatar } from "@/components/avatar";
import { Icon } from "@/components/icons";
import { api, ErrorMessage } from "@/components/ui";
import { WishCard } from "@/components/wish-card";
import Image from "next/image";
import { InteriorArt } from "@/components/interior-art";
export default function ResultPage() {
  const { group } = useGroup();
  const [recipient, setRecipient] = useState<Person & { wishes: Wish[] }>();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  async function reveal() {
    setPending(true);
    setError("");
    try {
      setRecipient(await api(`groups/${group.id}/result`));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setPending(false);
    }
  }
  if (group.status !== "DRAWN")
    return (
      <div className="result-wait">
        <InteriorArt kind="revelacion" className="auxiliary-art" />
        <h2>Sorteo pendiente</h2>
        <p>
          Cuando la persona organizadora haga el sorteo, vas a poder descubrir
          tu destinatario acá.
        </p>
        <Link className="button dark" href={`/grupo/${group.id}`}>
          Volver al grupo <Icon name="arrow" />
        </Link>
      </div>
    );
  return (
    <div className="result-page">
      {!recipient ? (
        <section className="reveal-section">
          <InteriorArt kind="revelacion" className="result-illustration" />
          <div className="reveal-panel">
            <h2>Tu amigo invisible</h2>
            <button
              className={`envelope${pending ? " is-opening" : ""}`}
              onClick={reveal}
              disabled={pending}
              aria-label="Revelar mi destinatario"
            >
              <Image
                className="envelope-art"
                src="/images/hero/sobre-corazon.png"
                alt=""
                width={320}
                height={252}
                sizes="(max-width: 768px) 180px, 240px"
                loading="eager"
              />
              <span className="envelope-label">para: {group.me.name}</span>
              <span className="envelope-cta">
                {pending ? "Abriendo…" : "Ver a quién me tocó"}{" "}
                <Icon name="arrow" size={19} />
              </span>
            </button>
            <ErrorMessage message={error} />
            <p className="privacy-note">
              <Icon name="lock" size={17} /> Este sobre contiene únicamente tu
              resultado.
            </p>
          </div>
        </section>
      ) : (
        <section className="revealed-result">
          <div className="recipient-hero">
            <span className="eyebrow">TE TOCÓ…</span>
            <div className="recipient-avatar">
              <Image
                src="/images/hero/flores.png"
                alt=""
                width={55}
                height={52}
              />
              <Avatar avatarKey={recipient.avatarKey} size={230} />
            </div>
            <h2>{recipient.name}</h2>
            <div className="badge pink">
              <Icon name="lock" size={15} /> Guardá el secreto. No compartas tu
              resultado.
            </div>
            <button
              className="text-link space-top"
              onClick={() => setRecipient(undefined)}
            >
              Volver a cerrar el sobre
            </button>
          </div>
          <div className="recipient-wishes">
            <div className="section-heading">
              <div>
                <h3>Los deseos de {recipient.name}</h3>
              </div>
              <Icon name="gift" size={33} />
            </div>
            {recipient.wishes.length ? (
              <div className="wish-list">
                {recipient.wishes.map((w) => (
                  <WishCard key={w.id} wish={w} />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <p>
                  Todavía no agregó ideas. Volvé más adelante: su lista puede
                  seguir creciendo.
                </p>
              </div>
            )}
            <button
              className="button outline space-top"
              onClick={reveal}
              disabled={pending}
            >
              {pending ? "Actualizando…" : "Actualizar sus deseos"}
            </button>
            <ErrorMessage message={error} />
          </div>
        </section>
      )}
    </div>
  );
}
