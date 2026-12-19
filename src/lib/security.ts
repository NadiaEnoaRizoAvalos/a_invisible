import { createHash, randomBytes } from "node:crypto";
import type { NextRequest, NextResponse } from "next/server";
import { db } from "./db";

export class AppError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export const token = () => randomBytes(32).toString("base64url");
export const hash = (value: string) =>
  createHash("sha256").update(value).digest("hex");
export const cookieName = (groupId: string) => `ai_${groupId}`;
export const sessionLifetime = 60 * 60 * 24 * 90;
export function setSessionCookie(
  response: NextResponse,
  groupId: string,
  value: string,
) {
  response.cookies.set(cookieName(groupId), value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: sessionLifetime,
  });
}
export function verifyOrigin(request: NextRequest) {
  const expected = process.env.APP_URL;
  if (process.env.NODE_ENV === "production" && !expected)
    throw new AppError(503, "Falta configurar la dirección del sitio.");
  if (request.headers.get("origin") !== new URL(expected || request.url).origin)
    throw new AppError(403, "Recargá la página y volvé a intentar.");
  const site = request.headers.get("sec-fetch-site");
  if (site === "cross-site") throw new AppError(403, "Solicitud no permitida.");
}
export async function rateLimit(
  request: NextRequest,
  action: string,
  maximum = 30,
  scope = "",
) {
  // En instalaciones directas se aplica un límite compartido. Confiar en la cabecera
  // únicamente si el proxy de despliegue la reemplaza y TRUST_PROXY está habilitado.
  const ip =
    process.env.TRUST_PROXY === "true"
      ? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
        "shared"
      : "shared";
  const key = hash(`${action}:${ip}:${scope}`);
  const rows = await db.$queryRaw<{ count: number }[]>`
    INSERT INTO "RateLimit" ("key", "count", "expiresAt") VALUES (${key}, 1, NOW() + INTERVAL '15 minutes')
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "RateLimit"."expiresAt" < NOW() THEN 1 ELSE "RateLimit"."count" + 1 END,
      "expiresAt" = CASE WHEN "RateLimit"."expiresAt" < NOW() THEN NOW() + INTERVAL '15 minutes' ELSE "RateLimit"."expiresAt" END
    RETURNING "count"`;
  if (rows[0].count > maximum)
    throw new AppError(
      429,
      "Demasiados intentos. Esperá 15 minutos antes de volver a intentar.",
    );
}
