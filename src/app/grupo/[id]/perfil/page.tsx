"use client";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useGroup } from "@/components/group-context";
import { Avatar } from "@/components/avatar";
import { InteriorArt } from "@/components/interior-art";
import { api, AvatarPicker, Confirm, ErrorMessage } from "@/components/ui";
export default function ProfilePage() {
  const { group, refresh } = useGroup();
  const router = useRouter();
  const [name, setName] = useState(group.me.name);
  const [avatarKey, setAvatar] = useState(group.me.avatarKey);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [leaving, setLeaving] = useState(false);
  async function save(e: FormEvent) {
    e.preventDefault();
    setPending(true);
    setError("");
    setNotice("");
    try {
      await api(`groups/${group.id}/profile`, {
        method: "PATCH",
        body: JSON.stringify({ name, avatarKey }),
      });
      await refresh();
      setNotice("Tu perfil quedó guardado.");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setPending(false);
    }
  }
  async function logout() {
    setPending(true);
    try {
      await api(`groups/${group.id}/session`, { method: "DELETE" });
      router.push("/mis-grupos");
    } catch (e) {
      setError((e as Error).message);
      setLeaving(false);
      setPending(false);
    }
  }
  return (
    <div className="profile-layout">
      <div className="profile-intro">
        <InteriorArt kind="deseos" />
        <div className="profile-preview">
          <Avatar avatarKey={avatarKey} size={86} />
          <span>Tu avatar</span>
        </div>
        <p>
          Podés cambiar tu nombre y avatar. Tu lugar en el intercambio sigue
          siendo el mismo.
        </p>
      </div>
      <form className="form-card" onSubmit={save}>
        <h2>Mi perfil</h2>
        <label>
          Nombre o apodo
          <input
            required
            maxLength={60}
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="nickname"
          />
        </label>
        <AvatarPicker value={avatarKey} onChange={setAvatar} />
        <ErrorMessage message={error} />
        <p role="status" className="save-notice">
          {notice}
        </p>
        <button className="button dark full" disabled={pending}>
          {pending ? "Guardando…" : "Guardar mi perfil"}
        </button>
        <div className="logout-area">
          <p>
            Tu acceso se guarda en este navegador. Si cerrás la sesión, vas a
            necesitar tu código privado para volver.
          </p>
          <button
            className="text-link berry-text"
            type="button"
            onClick={() => setLeaving(true)}
          >
            Cerrar mi sesión en este grupo
          </button>
        </div>
      </form>
      <Confirm
        open={leaving}
        title="¿Tenés tu código privado a mano?"
        onCancel={() => setLeaving(false)}
        onConfirm={logout}
        pending={pending}
        label="Cerrar sesión"
      >
        <p>
          Vas a necesitar el código del grupo y tu código privado de
          recuperación para volver a entrar. Tu participación y tu resultado se
          conservan.
        </p>
      </Confirm>
    </div>
  );
}
