"use client";
import { useState, type FormEvent } from "react";
import { Avatar } from "@/components/avatar";
import { Icon } from "@/components/icons";
import { api, AvatarPicker, ErrorMessage } from "@/components/ui";
import {
  GroupFields,
  emptySettings,
  settingsPayload,
} from "@/components/group-fields";
import { AccessSuccess, type AccessResult } from "@/components/access-success";
export function CreateForm() {
  const [settings, setSettings] = useState(emptySettings);
  const [name, setName] = useState("");
  const [avatarKey, setAvatar] = useState("frutilla-gatito");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<AccessResult>();
  async function submit(e: FormEvent) {
    e.preventDefault();
    setPending(true);
    setError("");
    try {
      setResult(
        await api<AccessResult>("groups", {
          method: "POST",
          body: JSON.stringify({
            ...settingsPayload(settings),
            name,
            avatarKey,
          }),
        }),
      );
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setPending(false);
    }
  }
  if (result) return <AccessSuccess result={result} />;
  return (
    <div className="form-layout">
      <aside className="form-aside">
        <span className="eyebrow">EL PRIMER PASO</span>
        <h1>
          Tu gente.
          <br />
          Tus reglas.
          <br />
          <span className="pink-mark">Su sorpresa.</span>
        </h1>
        <p>
          Armá un espacio para compartir, imaginar regalos y guardar un lindo
          secreto.
        </p>
        <div className="aside-avatar pink">
          <Avatar avatarKey={avatarKey} size={230} />
          <span>todo empieza con vos ✳</span>
        </div>
        <p className="privacy-note">
          <Icon name="lock" size={18} /> Sin cuenta ni correo. Tu acceso es
          privado.
        </p>
      </aside>
      <form className="form-card" onSubmit={submit}>
        <div className="form-section">
          <span className="section-index">01 / EL INTERCAMBIO</span>
          <h2>Contanos la idea</h2>
          <GroupFields value={settings} onChange={setSettings} />
        </div>
        <div className="form-section">
          <span className="section-index">02 / VOS TAMBIÉN JUGÁS</span>
          <h2>Presentate al grupo</h2>
          <label>
            Tu nombre o apodo
            <input
              required
              maxLength={60}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Como te conoce tu gente"
              autoComplete="nickname"
            />
          </label>
          <AvatarPicker value={avatarKey} onChange={setAvatar} />
        </div>
        <ErrorMessage message={error} />
        <button className="button dark full" disabled={pending}>
          {pending ? "Creando tu grupo…" : "Crear grupo gratis"}
          <Icon name="arrow" />
        </button>
        <p className="field-help center">
          Necesitan al menos 3 personas para hacer el sorteo.
        </p>
      </form>
    </div>
  );
}
