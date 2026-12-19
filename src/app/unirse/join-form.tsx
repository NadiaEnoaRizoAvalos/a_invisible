"use client";
import { useEffect, useState, type FormEvent } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Avatar } from "@/components/avatar";
import { Icon } from "@/components/icons";
import {
  api,
  AvatarPicker,
  DateLabel,
  ErrorMessage,
  Money,
} from "@/components/ui";
import { AccessSuccess, type AccessResult } from "@/components/access-success";
type Preview = {
  id: string;
  title: string;
  status: string;
  rules: string;
  eventDate: string | null;
  budget: string | null;
  currency: string;
  _count: { participants: number };
};
function parseCode(value: string) {
  try {
    return new URL(value.trim()).searchParams.get("codigo") || value.trim();
  } catch {
    return value.trim();
  }
}
export function JoinForm() {
  const search = useSearchParams();
  const router = useRouter();
  const initialCode = search.get("codigo") || "";
  const [code, setCode] = useState(initialCode);
  const [preview, setPreview] = useState<Preview>();
  const [name, setName] = useState("");
  const [avatarKey, setAvatar] = useState("pera-gatito");
  const [recovering, setRecovering] = useState(search.get("recuperar") === "1");
  const [recoveryCode, setRecovery] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<AccessResult>();
  useEffect(() => {
    if (!initialCode) return;
    let active = true;
    api<Preview>(`invitations/${encodeURIComponent(parseCode(initialCode))}`)
      .then((v) => {
        if (active) setPreview(v);
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, [initialCode]);
  async function lookup(e: FormEvent) {
    e.preventDefault();
    setPending(true);
    setError("");
    try {
      const normalized = parseCode(code);
      setPreview(
        await api<Preview>(`invitations/${encodeURIComponent(normalized)}`),
      );
      setCode(normalized);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setPending(false);
    }
  }
  async function join(e: FormEvent) {
    e.preventDefault();
    setPending(true);
    setError("");
    try {
      if (recovering) {
        const access = await api<{ groupId: string }>(
          `invitations/${encodeURIComponent(parseCode(code))}/recover`,
          { method: "POST", body: JSON.stringify({ recoveryCode }) },
        );
        router.push(`/grupo/${access.groupId}`);
      } else
        setResult(
          await api<AccessResult>(
            `invitations/${encodeURIComponent(parseCode(code))}/join`,
            { method: "POST", body: JSON.stringify({ name, avatarKey }) },
          ),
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
        <span className="eyebrow">HAY UN LUGAR PARA VOS</span>
        <h1>
          Una invitación.
          <br />
          <span className="pink-mark">Mil ideas.</span>
        </h1>
        <p>Alguien está armando una sorpresa y quiere compartirla con vos.</p>
        <div className="aside-avatar lime">
          <Avatar avatarKey="pera-gatito" size={230} />
          <span>cuantos más, más sonrisas ✳</span>
        </div>
      </aside>
      <div className="form-card">
        <span className="section-index">
          {recovering ? "VOLVÉ A TU INTERCAMBIO" : "SUMATE AL INTERCAMBIO"}
        </span>
        <h2>{recovering ? "Recuperar mi acceso" : "¿Tenés una invitación?"}</h2>
        {!preview ? (
          <form onSubmit={lookup}>
            <label>
              Enlace o código del grupo
              <input
                required
                maxLength={2048}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Pegá tu invitación acá"
                autoCapitalize="none"
                autoComplete="off"
                spellCheck={false}
              />
            </label>
            <ErrorMessage message={error} />
            <button className="button dark full" disabled={pending}>
              {pending ? "Buscando…" : "Ver grupo"}
              <Icon name="arrow" />
            </button>
            <button
              className="text-link space-top"
              type="button"
              onClick={() => {
                setRecovering(!recovering);
                setError("");
              }}
            >
              {recovering
                ? "Quiero unirme por primera vez"
                : "Ya participé. Recuperar mi acceso"}
            </button>
          </form>
        ) : (
          <>
            <section className="group-preview">
              <span className="badge">
                {preview.status === "OPEN"
                  ? "INVITACIÓN ABIERTA"
                  : "SORTEO REALIZADO"}
              </span>
              <h3>{preview.title}</h3>
              <p>
                {preview._count.participants} participantes ·{" "}
                <DateLabel value={preview.eventDate} />
              </p>
              <p>
                Presupuesto:{" "}
                <Money amount={preview.budget} currency={preview.currency} />
              </p>
              {preview.rules && (
                <p className="preserve-lines">{preview.rules}</p>
              )}
              <button
                type="button"
                className="text-link"
                onClick={() => {
                  setPreview(undefined);
                  setError("");
                }}
              >
                Cambiar de grupo
              </button>
            </section>
            <form onSubmit={join}>
              {recovering ? (
                <>
                  <label>
                    Tu código privado de recuperación
                    <input
                      required
                      value={recoveryCode}
                      onChange={(e) => setRecovery(e.target.value)}
                      autoComplete="off"
                      type="password"
                      autoCapitalize="none"
                      spellCheck={false}
                      placeholder="El que guardaste al ingresar"
                    />
                  </label>
                  <p className="field-help">
                    Es distinto del código de invitación. Te devuelve tu
                    identidad y tu mismo resultado.
                  </p>
                </>
              ) : preview.status === "OPEN" ? (
                <>
                  <label>
                    Tu nombre o apodo
                    <input
                      required
                      maxLength={60}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      autoComplete="nickname"
                      placeholder="Como te conoce tu gente"
                    />
                  </label>
                  <AvatarPicker value={avatarKey} onChange={setAvatar} />
                </>
              ) : (
                <p className="message">
                  Este grupo ya hizo su sorteo y no acepta participantes nuevos.
                  Si ya eras parte, recuperá tu acceso.
                </p>
              )}
              <ErrorMessage message={error} />
              {(recovering || preview.status === "OPEN") && (
                <button className="button dark full" disabled={pending}>
                  {pending
                    ? "Un momento…"
                    : recovering
                      ? "Recuperar mi acceso"
                      : "Sumarme al grupo"}
                  <Icon name="arrow" />
                </button>
              )}
              <button
                type="button"
                className="text-link space-top"
                onClick={() => {
                  setRecovering(!recovering);
                  setError("");
                }}
              >
                {recovering
                  ? "Quiero unirme por primera vez"
                  : "Ya soy parte. Recuperar mi acceso"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
