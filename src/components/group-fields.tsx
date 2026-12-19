"use client";
import { CurrencySelect } from "./ui";
export type GroupSettings = {
  title: string;
  eventDate: string;
  budget: string;
  currency: string;
  rules: string;
};
export const emptySettings: GroupSettings = {
  title: "",
  eventDate: "",
  budget: "",
  currency: "ARS",
  rules: "",
};
export const settingsPayload = (settings: GroupSettings) => ({
  ...settings,
  eventDate: settings.eventDate || null,
  budget: settings.budget === "" ? null : Number(settings.budget),
});
export function GroupFields({
  value,
  onChange,
}: {
  value: GroupSettings;
  onChange: (v: GroupSettings) => void;
}) {
  const set = (key: keyof GroupSettings, text: string) =>
    onChange({ ...value, [key]: text });
  return (
    <>
      <label>
        Nombre del grupo
        <input
          required
          maxLength={100}
          value={value.title}
          onChange={(e) => set("title", e.target.value)}
          placeholder="Ej. Los de siempre"
          autoComplete="off"
        />
      </label>
      <div className="form-row">
        <label>
          Fecha del intercambio <span className="optional">opcional</span>
          <input
            type="date"
            value={value.eventDate}
            onChange={(e) => set("eventDate", e.target.value)}
          />
        </label>
        <label>
          Presupuesto <span className="optional">opcional</span>
          <input
            type="number"
            min="0"
            max="9999999999"
            step="0.01"
            value={value.budget}
            onChange={(e) => set("budget", e.target.value)}
            placeholder="A elección"
          />
        </label>
        <CurrencySelect
          value={value.currency}
          onChange={(v) => set("currency", v)}
        />
      </div>
      <label>
        Las reglas del juego <span className="optional">opcional</span>
        <textarea
          maxLength={2000}
          rows={3}
          value={value.rules}
          onChange={(e) => set("rules", e.target.value)}
          placeholder="¿Regalos hechos a mano? ¿Una temática? Contales la idea."
        />
      </label>
    </>
  );
}
