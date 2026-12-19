"use client";
import { useState, type FormEvent } from "react";
import { InteriorArt } from "@/components/interior-art";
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
        <InteriorArt kind="crear" />
        <p className="privacy-note">
          <Icon name="lock" size={18} /> Sin cuenta ni correo. Tu acceso es
          privado.
        </p>
      </aside>
      <form className="form-card" onSubmit={submit}>
        <h1>Crear grupo</h1>
        <div className="form-section">
          <GroupFields value={settings} onChange={setSettings} />
        </div>
        <div className="form-section">
          <h2>Organizador</h2>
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
