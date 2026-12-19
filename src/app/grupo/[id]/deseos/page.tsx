"use client";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { useGroup, type Wish } from "@/components/group-context";
import { Avatar } from "@/components/avatar";
import { Icon } from "@/components/icons";
import {
  api,
  Confirm,
  CurrencySelect,
  ErrorMessage,
  Loading,
} from "@/components/ui";
import { WishCard } from "@/components/wish-card";
type Draft = {
  title: string;
  url: string;
  notes: string;
  approximatePrice: string;
  currency: string;
  priority: number;
};
export default function WishesPage() {
  const { group } = useGroup();
  const base = `groups/${group.id}/wishes`;
  const blank: Draft = {
    title: "",
    url: "",
    notes: "",
    approximatePrice: "",
    currency: group.currency,
    priority: 0,
  };
  const [wishes, setWishes] = useState<Wish[]>();
  const [draft, setDraft] = useState<Draft>(blank);
  const [editingId, setEditing] = useState<string>();
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<Wish>();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const titleRef = useRef<HTMLInputElement>(null);
  const load = useCallback(async () => {
    setWishes(await api<Wish[]>(base));
  }, [base]);
  useEffect(() => {
    let active = true;
    api<Wish[]>(base)
      .then((data) => {
        if (active) setWishes(data);
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, [base]);
  useEffect(() => {
    if (adding) titleRef.current?.focus();
  }, [adding]);
  const set = (key: keyof Draft, value: string | number) =>
    setDraft((d) => ({ ...d, [key]: value }));
  async function save(e: FormEvent) {
    e.preventDefault();
    setError("");
    setPending(true);
    setNotice("");
    try {
      await api(editingId ? `${base}/${editingId}` : base, {
        method: editingId ? "PATCH" : "POST",
        body: JSON.stringify({
          ...draft,
          url: draft.url.trim() || null,
          approximatePrice:
            draft.approximatePrice === ""
              ? null
              : Number(draft.approximatePrice),
        }),
      });
      await load();
      setAdding(false);
      setEditing(undefined);
      setDraft(blank);
      setNotice("Tu idea quedó guardada.");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setPending(false);
    }
  }
  async function remove() {
    if (!removing) return;
    setPending(true);
    try {
      await api(`${base}/${removing.id}`, { method: "DELETE" });
      await load();
      setRemoving(undefined);
      setNotice("Idea eliminada.");
    } catch (e) {
      setError((e as Error).message);
      setRemoving(undefined);
    } finally {
      setPending(false);
    }
  }
  return (
    <>
      <div className="page-intro">
        <div>
          <span className="eyebrow">PISTAS PARA QUIEN TE REGALA</span>
          <h2>Tu lista de pequeños deseos.</h2>
          <p>
            Un libro, un antojo, algo que viste por ahí. Dale una ayudita a la
            sorpresa.
          </p>
        </div>
        <Avatar avatarKey={group.me.avatarKey} size={115} />
      </div>
      <div className="wishes-layout">
        <section>
          <ErrorMessage message={error} />
          <p role="status" className="save-notice">
            {notice}
          </p>
          {!wishes ? (
            <Loading />
          ) : wishes.length ? (
            <div className="wish-list">
              {wishes.map((w) => (
                <WishCard
                  key={w.id}
                  wish={w}
                  onEdit={() => {
                    setDraft({
                      title: w.title,
                      url: w.url || "",
                      notes: w.notes,
                      approximatePrice: w.approximatePrice || "",
                      currency: w.currency,
                      priority: w.priority,
                    });
                    setEditing(w.id);
                    setAdding(true);
                    setError("");
                    setTimeout(() => titleRef.current?.focus(), 0);
                  }}
                  onDelete={() => setRemoving(w)}
                />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <Icon name="gift" size={48} />
              <h3>Los buenos regalos empiezan con una idea.</h3>
              <p>
                Tu lista todavía está en blanco. Agregá algo que te saque una
                sonrisa.
              </p>
            </div>
          )}
          {!adding && (
            <button
              className="button dark space-top"
              onClick={() => {
                setDraft(blank);
                setEditing(undefined);
                setAdding(true);
                setError("");
              }}
            >
              <Icon name="plus" size={18} />
              Agregar una idea
            </button>
          )}
          {adding && (
            <form className="form-card wish-form" onSubmit={save}>
              <h3>
                {editingId ? "Afinemos esa idea" : "¿Qué te gustaría recibir?"}
              </h3>
              <label>
                Nombre de la idea
                <input
                  ref={titleRef}
                  required
                  maxLength={140}
                  value={draft.title}
                  onChange={(e) => set("title", e.target.value)}
                  placeholder="Ej. Un libro para el verano"
                />
              </label>
              <label>
                Enlace <span className="optional">opcional</span>
                <input
                  type="url"
                  maxLength={2048}
                  value={draft.url}
                  onChange={(e) => set("url", e.target.value)}
                  placeholder="https://..."
                />
              </label>
              <label>
                Alguna pista más <span className="optional">opcional</span>
                <textarea
                  rows={3}
                  maxLength={1000}
                  value={draft.notes}
                  onChange={(e) => set("notes", e.target.value)}
                  placeholder="Color, talle, gustos… lo que ayude."
                />
              </label>
              <div className="form-row">
                <label>
                  Precio aproximado
                  <input
                    type="number"
                    min="0"
                    max="9999999999"
                    step="0.01"
                    value={draft.approximatePrice}
                    onChange={(e) => set("approximatePrice", e.target.value)}
                    placeholder="Opcional"
                  />
                </label>
                <CurrencySelect
                  value={draft.currency}
                  onChange={(v) => set("currency", v)}
                />
              </div>
              <label>
                ¿Cuánto te gusta?
                <select
                  value={draft.priority}
                  onChange={(e) => set("priority", Number(e.target.value))}
                >
                  <option value={0}>Es una idea</option>
                  <option value={1}>Me gusta mucho</option>
                  <option value={2}>Me encantaría</option>
                </select>
              </label>
              <ErrorMessage message={error} />
              <div className="button-row">
                <button className="button dark" disabled={pending}>
                  {pending ? "Guardando…" : "Guardar idea"}
                </button>
                <button
                  className="button outline"
                  type="button"
                  disabled={pending}
                  onClick={() => {
                    setAdding(false);
                    setError("");
                  }}
                >
                  Cancelar
                </button>
              </div>
            </form>
          )}
        </section>
        <aside className="wish-tips lavender">
          <Icon name="star" size={34} />
          <h3>La inspiración está por ahí.</h3>
          <p>
            Buscá lo que te gusta y pegá el enlace en tu lista. No hace falta
            que sea un producto: también valen las experiencias.
          </p>
          <a
            href="https://www.pinterest.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-link"
          >
            Explorar Pinterest ↗
          </a>
          <a
            href="https://www.mercadolibre.com.ar/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-link"
          >
            Mirar Mercado Libre ↗
          </a>
          <p className="privacy-note">
            <Icon name="lock" size={17} /> Solo vos y quien te regala después
            del sorteo pueden ver tu lista.
          </p>
        </aside>
      </div>
      <Confirm
        open={!!removing}
        title="¿Sacar esta idea de tu lista?"
        onCancel={() => setRemoving(undefined)}
        onConfirm={remove}
        pending={pending}
        label="Eliminar idea"
      >
        <p>{removing?.title}</p>
      </Confirm>
    </>
  );
}
