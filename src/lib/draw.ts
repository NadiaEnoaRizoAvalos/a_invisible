import { randomInt } from "node:crypto";

// Rechazo de permutaciones con puntos fijos: cada resultado válido tiene igual probabilidad.
// Un fallo agotando intentos no cambia el intercambio ni usa un algoritmo sesgado.
export function drawRecipients(
  ids: readonly string[],
  attempts = 256,
): Map<string, string> {
  if (ids.length < 3) throw new Error("Se necesitan al menos 3 participantes.");
  if (new Set(ids).size !== ids.length)
    throw new Error("Los participantes deben ser únicos.");
  for (let attempt = 0; attempt < attempts; attempt++) {
    const recipients = [...ids];
    for (let i = recipients.length - 1; i > 0; i--) {
      const j = randomInt(i + 1);
      [recipients[i], recipients[j]] = [recipients[j], recipients[i]];
    }
    if (recipients.every((id, i) => id !== ids[i]))
      return new Map(ids.map((id, i) => [id, recipients[i]]));
  }
  throw new Error(
    "No se pudo completar el sorteo. El grupo sigue abierto; intentá otra vez.",
  );
}
