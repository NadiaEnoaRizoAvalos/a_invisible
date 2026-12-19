"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Avatar } from "./avatar";
import { Icon } from "./icons";
import { avatars } from "@/lib/avatars";

export async function api<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`/api/${path}`, {
    ...options,
    cache: "no-store",
    headers: { "Content-Type": "application/json", ...options.headers },
  });
  const data = await response.json();
  if (!response.ok)
    throw new Error(data.error || "No pudimos completar la operación.");
  return data;
}
export function ErrorMessage({ message }: { message: string }) {
  return message ? (
    <div className="message error" role="alert">
      {message}
    </div>
  ) : null;
}
export function AvatarPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <fieldset className="avatar-field">
      <legend>Elegí tu compañero frutal</legend>
      <p className="field-help">Tu avatar para este intercambio.</p>
      <div className="avatar-picker">
        {avatars.map((a) => (
          <label
            key={a.key}
            className={`avatar-option ${value === a.key ? "selected" : ""}`}
          >
            <input
              type="radio"
              name="avatarKey"
              value={a.key}
              checked={value === a.key}
              onChange={() => onChange(a.key)}
            />
            <Avatar avatarKey={a.key} size={74} />
            <span>{a.name}</span>
            {value === a.key && (
              <span className="selection-check">
                <Icon name="check" size={12} />
              </span>
            )}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
export function CopyText({
  value,
  label = "Copiar enlace",
  secret = false,
}: {
  value: string;
  label?: string;
  secret?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const [fallback, setFallback] = useState(false);
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (fallback) {
      ref.current?.focus();
      ref.current?.select();
    }
  }, [fallback]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setFallback(true);
    }
  }
  return (
    <div className="copy-control">
      <button
        className="button outline button-small"
        type="button"
        onClick={copy}
      >
        <Icon name={copied ? "check" : "copy"} size={17} />
        {copied ? "Copiado" : label}
      </button>
      <span className="sr-only" role="status">
        {copied ? "Texto copiado al portapapeles." : ""}
      </span>
      {fallback && (
        <label className="copy-fallback">
          {secret
            ? "Seleccioná y copiá tu código privado:"
            : "Seleccioná y copiá el texto:"}
          <input
            ref={ref}
            value={value}
            readOnly
            onFocus={(e) => e.target.select()}
          />
        </label>
      )}
    </div>
  );
}
export function Confirm({
  open,
  title,
  children,
  onCancel,
  onConfirm,
  pending = false,
  label = "Confirmar",
}: {
  open: boolean;
  title: string;
  children: ReactNode;
  onCancel: () => void;
  onConfirm: () => void;
  pending?: boolean;
  label?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (open && !ref.current?.open) ref.current?.showModal();
    if (!open && ref.current?.open) ref.current.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      className="confirm-dialog"
      onCancel={(e) => {
        e.preventDefault();
        if (!pending) onCancel();
      }}
      aria-labelledby="confirm-title"
    >
      <span className="eyebrow">UN MOMENTITO</span>
      <h2 id="confirm-title">{title}</h2>
      <div>{children}</div>
      <div className="button-row">
        <button
          className="button outline"
          disabled={pending}
          onClick={onCancel}
        >
          Cancelar
        </button>
        <button className="button dark" disabled={pending} onClick={onConfirm}>
          {pending ? "Procesando…" : label}
        </button>
      </div>
    </dialog>
  );
}
export function Loading() {
  return (
    <div className="loading" role="status">
      <span className="loading-flower">✳</span>
      <p>Preparando la sorpresa…</p>
    </div>
  );
}
export function Money({
  amount,
  currency,
}: {
  amount: string | number | null;
  currency: string;
}) {
  return (
    <>
      {amount === null
        ? "A elección"
        : `${currency} ${new Intl.NumberFormat("es-AR", { maximumFractionDigits: 2 }).format(Number(amount))}`}
    </>
  );
}
export const currencies = ["ARS", "USD", "EUR", "UYU", "CLP", "BRL", "MXN"];
export function CurrencySelect({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label>
      Moneda
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {currencies.map((c) => (
          <option key={c}>{c}</option>
        ))}
      </select>
    </label>
  );
}
export function DateLabel({ value }: { value: string | null }) {
  return (
    <>
      {value
        ? new Intl.DateTimeFormat("es-AR", {
            day: "numeric",
            month: "long",
            year: "numeric",
            timeZone: "UTC",
          }).format(new Date(`${value}T12:00:00Z`))
        : "A coordinar"}
    </>
  );
}
