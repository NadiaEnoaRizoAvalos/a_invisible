"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { api, Loading } from "./ui";
import { Icon } from "./icons";
export type Person = { id: string; name: string; avatarKey: string };
export type GroupData = {
  id: string;
  title: string;
  status: "OPEN" | "DRAWN";
  eventDate: string | null;
  budget: string | null;
  currency: string;
  rules: string;
  inviteCode: string;
  ownerParticipantId: string;
  participants: Person[];
  me: Person;
};
export type Wish = {
  id: string;
  participantId: string;
  title: string;
  url: string | null;
  notes: string;
  approximatePrice: string | null;
  currency: string;
  priority: number;
};
const Context = createContext<{
  group: GroupData;
  refresh: () => Promise<void>;
} | null>(null);
export function useGroup() {
  const context = useContext(Context);
  if (!context) throw new Error("Falta el grupo.");
  return context;
}
export function GroupProvider({
  groupId,
  children,
}: {
  groupId: string;
  children: ReactNode;
}) {
  const [group, setGroup] = useState<GroupData>();
  const [error, setError] = useState("");
  const path = usePathname();
  const refresh = useCallback(async () => {
    const data = await api<GroupData>(`groups/${groupId}`);
    setGroup(data);
    setError("");
  }, [groupId]);
  useEffect(() => {
    let active = true;
    api<GroupData>(`groups/${groupId}`)
      .then((data) => {
        if (active) setGroup(data);
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, [groupId]);
  useEffect(() => {
    const interval = setInterval(() => {
      if (document.visibilityState === "visible")
        refresh().catch((e) => setError(e.message));
    }, 15000);
    return () => clearInterval(interval);
  }, [refresh]);
  if (error)
    return (
      <main id="contenido" className="wrap access-error">
        <Icon name="lock" size={46} />
        <h1>
          Tu intercambio
          <br />
          es privado.
        </h1>
        <p role="alert">{error}</p>
        <div className="button-row">
          <Link href="/unirse?recuperar=1" className="button dark">
            Recuperar mi acceso
          </Link>
          <Link href="/unirse" className="button outline">
            Tengo una invitación
          </Link>
        </div>
      </main>
    );
  if (!group)
    return (
      <main id="contenido">
        <Loading />
      </main>
    );
  const base = `/grupo/${groupId}`;
  const tabs = [
    { href: base, label: "El grupo" },
    { href: `${base}/deseos`, label: "Mis deseos" },
    { href: `${base}/resultado`, label: "Mi resultado" },
    { href: `${base}/perfil`, label: "Mi perfil" },
  ];
  return (
    <Context.Provider value={{ group, refresh }}>
      <main id="contenido" className="wrap group-page">
        <div className="group-heading">
          <div>
            <Link href="/mis-grupos" className="back-link">
              ← Mis grupos
            </Link>
            <h1>{group.title}</h1>
          </div>
          <span
            className={`badge ${group.status === "DRAWN" ? "lavender" : "lime"}`}
          >
            <span className="status-dot" />
            {group.status === "DRAWN"
              ? "Sorteo realizado"
              : group.participants.length >= 3
                ? "Listo para sortear"
                : "Esperando participantes"}
          </span>
        </div>
        <nav className="group-tabs" aria-label="Tu intercambio">
          {tabs.map((tab) => (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={path === tab.href ? "page" : undefined}
            >
              {tab.label}
            </Link>
          ))}
        </nav>
        {children}
      </main>
    </Context.Provider>
  );
}
