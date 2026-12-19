"use client";
import Link from "next/link";
import { CopyText } from "./ui";
import { Icon } from "./icons";
import { InteriorArt } from "./interior-art";
export type AccessResult = {
  groupId: string;
  inviteCode?: string;
  recoveryCode: string;
};
export function AccessSuccess({ result }: { result: AccessResult }) {
  return (
    <section className="success-card">
      <InteriorArt kind="recuperar" className="success-art" />
      <h1>Tu acceso está listo</h1>
      <p>
        Tu lugar está guardado. Antes de seguir, conservá tu código privado.
      </p>
      <div className="recovery-box">
        <div className="inline-label">
          <Icon name="lock" size={18} />
          <strong>Tu código de recuperación</strong>
        </div>
        <code>{result.recoveryCode}</code>
        <CopyText
          value={result.recoveryCode}
          label="Copiar mi código privado"
          secret
        />
        <p>
          Se muestra una sola vez. Guardalo en un lugar seguro para recuperar tu
          acceso en otro dispositivo. No lo compartas: permite entrar como vos.
        </p>
      </div>
      {result.inviteCode && (
        <div className="invite-success">
          <h2>Invitá a tu gente</h2>
          <p>Este enlace sí se comparte. Solo permite unirse al grupo.</p>
          <CopyText
            value={`${typeof window !== "undefined" ? window.location.origin : ""}/unirse?codigo=${result.inviteCode}`}
          />
          <details>
            <summary>Ver código del grupo</summary>
            <code className="break-code">{result.inviteCode}</code>
            <CopyText
              value={result.inviteCode}
              label="Copiar código del grupo"
            />
          </details>
        </div>
      )}
      <Link className="button dark full" href={`/grupo/${result.groupId}`}>
        Ya guardé mi código. Entrar <Icon name="arrow" />
      </Link>
    </section>
  );
}
