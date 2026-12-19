"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useGroup, type Person } from "@/components/group-context";
import { Avatar } from "@/components/avatar";
import { InteriorArt } from "@/components/interior-art";
import { Icon } from "@/components/icons";
import {
  api,
  Confirm,
  CopyText,
  DateLabel,
  ErrorMessage,
  Money,
} from "@/components/ui";
import {
  GroupFields,
  settingsPayload,
  type GroupSettings,
} from "@/components/group-fields";
export default function RoomPage() {
  const { group, refresh } = useGroup();
  const owner = group.ownerParticipantId === group.me.id;
  const open = group.status === "OPEN";
  const [confirmation, setConfirmation] = useState<"draw" | Person>();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [settings, setSettings] = useState<GroupSettings>({
    title: group.title,
    eventDate: group.eventDate || "",
    budget: group.budget || "",
    currency: group.currency,
    rules: group.rules,
  });
  const inviteUrl = `${typeof window !== "undefined" ? window.location.origin : ""}/unirse?codigo=${group.inviteCode}`;
  async function confirm() {
    setPending(true);
    setError("");
    try {
      if (confirmation === "draw")
        await api(`groups/${group.id}/draw`, { method: "POST" });
      else if (confirmation)
        await api(`groups/${group.id}/participants/${confirmation.id}`, {
          method: "DELETE",
        });
      await refresh();
      setConfirmation(undefined);
    } catch (e) {
      setError((e as Error).message);
      setConfirmation(undefined);
    } finally {
      setPending(false);
    }
  }
  async function save(e: FormEvent) {
    e.preventDefault();
    setPending(true);
    setError("");
    try {
      await api(`groups/${group.id}`, {
        method: "PATCH",
        body: JSON.stringify(settingsPayload(settings)),
      });
      await refresh();
      setEditing(false);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setPending(false);
    }
  }
  return (
    <>
      <ErrorMessage message={error} />
      <div className="room-layout">
        <div>
          <section className="group-details">
            <div>
              <span className="eyebrow">Fecha</span>
              <p>
                <DateLabel value={group.eventDate} />
              </p>
            </div>
            <div>
              <span className="eyebrow">Presupuesto</span>
              <p>
                <Money amount={group.budget} currency={group.currency} />
              </p>
            </div>
            {group.rules && (
              <div className="rules-block">
                <span className="eyebrow">Reglas</span>
                <p className="preserve-lines">{group.rules}</p>
              </div>
            )}
          </section>
          <div className="participants-title">
            <h2>
              Participantes{" "}
              <span className="count">{group.participants.length}</span>
            </h2>
          </div>
          <div className="participants-grid">
            {group.participants.map((p) => (
              <article className="participant" key={p.id}>
                <Avatar avatarKey={p.avatarKey} size={115} />
                <h3>
                  {p.name}
                  {p.id === group.me.id && (
                    <span className="you-label">vos</span>
                  )}
                </h3>
                {p.id === group.ownerParticipantId && (
                  <p className="organizer-label">Organiza</p>
                )}
                {owner && open && p.id !== group.me.id && (
                  <button
                    className="remove-person"
                    onClick={() => setConfirmation(p)}
                    aria-label={`Eliminar a ${p.name}`}
                  >
                    <Icon name="close" size={16} />
                  </button>
                )}
              </article>
            ))}
          </div>
          <Link className="list-prompt" href={`/grupo/${group.id}/deseos`}>
            <Icon name="gift" size={30} />
            <div>
              <strong>Mi lista de deseos</strong>
              <span>Agregar o editar ideas de regalo.</span>
            </div>
            <Icon name="arrow" />
          </Link>
        </div>
        <aside className="room-aside">
          <InteriorArt
            kind={open ? "grupos" : "revelacion"}
            className="room-art"
          />
          {open ? (
            <section className="invite-card lime">
              <h2>Invitar al grupo</h2>
              <p>Compartí el enlace con quienes se suman al intercambio.</p>
              <CopyText value={inviteUrl} />
              <details>
                <summary>Ver enlace y código del grupo</summary>
                <label>
                  Enlace de invitación
                  <input
                    readOnly
                    value={inviteUrl}
                    onFocus={(e) => e.target.select()}
                  />
                </label>
                <code className="break-code">{group.inviteCode}</code>
                <CopyText
                  value={group.inviteCode}
                  label="Copiar código del grupo"
                />
              </details>
            </section>
          ) : (
            <section className="invite-card lavender">
              <h2>Tu resultado</h2>
              <p>Solo vos podés ver a quién te tocó.</p>
              <Link
                className="button dark full"
                href={`/grupo/${group.id}/resultado`}
              >
                Ver a quién me tocó <Icon name="arrow" />
              </Link>
            </section>
          )}
          {owner && open && (
            <section className="organizer-card">
              <h3>Administrar grupo</h3>
              <p>
                {group.participants.length < 3
                  ? `Falta${3 - group.participants.length === 1 ? "" : "n"} ${3 - group.participants.length} persona${3 - group.participants.length === 1 ? "" : "s"} para poder sortear.`
                  : "Confirmá que estén todos antes de sortear."}
              </p>
              <button
                className="button dark full"
                disabled={group.participants.length < 3 || pending}
                onClick={() => setConfirmation("draw")}
              >
                Hacer el sorteo <Icon name="star" size={18} />
              </button>
              <button
                className="text-link space-top"
                onClick={() => {
                  setSettings({
                    title: group.title,
                    eventDate: group.eventDate || "",
                    budget: group.budget || "",
                    currency: group.currency,
                    rules: group.rules,
                  });
                  setEditing(!editing);
                }}
              >
                Editar detalles del grupo
              </button>
            </section>
          )}
          {!open && (
            <p className="privacy-note">
              <Icon name="lock" size={20} /> El sorteo está cerrado. Nadie, ni
              siquiera quien organiza, puede ver resultados ajenos.
            </p>
          )}
          <Link href="/crear" className="text-link space-top">
            Crear otro intercambio <Icon name="plus" size={17} />
          </Link>
        </aside>
      </div>
      {editing && owner && open && (
        <form className="form-card settings-card" onSubmit={save}>
          <h2>Editar grupo</h2>
          <GroupFields value={settings} onChange={setSettings} />
          <ErrorMessage message={error} />
          <div className="button-row">
            <button className="button dark" disabled={pending}>
              {pending ? "Guardando…" : "Guardar cambios"}
            </button>
            <button
              className="button outline"
              type="button"
              onClick={() => setEditing(false)}
            >
              Cancelar
            </button>
          </div>
        </form>
      )}
      <Confirm
        open={!!confirmation}
        title={
          confirmation === "draw"
            ? "¿Repartimos las sorpresas?"
            : `¿Eliminar a ${typeof confirmation === "object" ? confirmation.name : ""}?`
        }
        onCancel={() => setConfirmation(undefined)}
        onConfirm={confirm}
        pending={pending}
        label={
          confirmation === "draw"
            ? "Sí, hacer el sorteo"
            : "Eliminar participante"
        }
      >
        {confirmation === "draw" ? (
          <p>
            Van a participar las {group.participants.length} personas del grupo.
            Después no se pueden agregar o eliminar participantes ni cambiar las
            reglas. Cada persona verá únicamente su destinatario. El sorteo se
            hace una sola vez.
          </p>
        ) : (
          <p>
            Se eliminarán su acceso y su lista de deseos. Podrá volver a unirse
            mientras el grupo esté abierto.
          </p>
        )}
      </Confirm>
    </>
  );
}
