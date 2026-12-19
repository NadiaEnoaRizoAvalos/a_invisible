import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import {
  AppError,
  cookieName,
  hash,
  rateLimit,
  setSessionCookie,
  verifyOrigin,
} from "@/lib/security";
import {
  createInput,
  groupInput,
  profileInput,
  recoveryInput,
  wishInput,
} from "@/lib/validation";
import * as groups from "@/server/groups";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const respond = (data: unknown, status = 200) =>
  NextResponse.json(data, {
    status,
    headers: {
      "Cache-Control": "private, no-store, max-age=0",
      Vary: "Cookie",
      Pragma: "no-cache",
    },
  });
async function body(request: NextRequest) {
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    throw new AppError(415, "Enviá los datos como JSON.");
  // Acotar el cuerpo también cuando no se proporciona Content-Length.
  const reader = request.body?.getReader();
  if (!reader) throw new AppError(400, "Faltan los datos.");
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > 16_384) {
      await reader.cancel();
      throw new AppError(413, "Los datos son demasiado largos.");
    }
    chunks.push(value);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new AppError(400, "No pudimos leer los datos.");
  }
}
async function dispatch(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  try {
    const { path } = await context.params;
    const [resource, id, action, itemId] = path;
    const method = request.method;
    if (method !== "GET") verifyOrigin(request);
    if (resource === "my-groups" && path.length === 1 && method === "GET") {
      const sessions = request.cookies
        .getAll()
        .filter(
          (c) =>
            c.name.startsWith("ai_") && /^[A-Za-z0-9_-]{43}$/.test(c.value),
        )
        .slice(0, 100);
      const memberships = await db.session.findMany({
        where: {
          tokenHash: { in: sessions.map((c) => hash(c.value)) },
          expiresAt: { gt: new Date() },
        },
        select: {
          participant: {
            select: {
              id: true,
              name: true,
              avatarKey: true,
              group: {
                select: {
                  id: true,
                  title: true,
                  status: true,
                  eventDate: true,
                },
              },
            },
          },
        },
        orderBy: { expiresAt: "desc" },
      });
      return respond(memberships.map((m) => m.participant));
    }
    if (resource === "groups" && !id && method === "POST") {
      await rateLimit(request, "create", 15);
      const { sessionToken, ...result } = await groups.createGroup(
        createInput.parse(await body(request)),
      );
      const response = respond(result, 201);
      setSessionCookie(response, result.groupId, sessionToken);
      return response;
    }
    if (resource === "invitations" && id && path.length <= 3) {
      if (!/^[A-Za-z0-9_-]{43}$/.test(id))
        throw new AppError(404, "Revisá el código de invitación.");
      if (method === "GET" && !action) {
        await rateLimit(request, "preview", 120);
        return respond(await groups.invitation(id));
      }
      if (method === "POST" && (action === "join" || action === "recover")) {
        await rateLimit(request, action, action === "recover" ? 15 : 40);
        await rateLimit(request, `${action}-group`, 30, id);
        const parsed = await body(request);
        const result =
          action === "join"
            ? await groups.joinGroup(id, profileInput.parse(parsed))
            : await groups.recover(
                id,
                recoveryInput.parse(parsed).recoveryCode,
              );
        const { sessionToken, ...data } = result;
        const response = respond(data, action === "join" ? 201 : 200);
        setSessionCookie(response, data.groupId, sessionToken);
        return response;
      }
    }
    if (resource === "groups" && id && path.length <= 4) {
      const sessionToken = request.cookies.get(cookieName(id))?.value;
      const actor = await groups.actorFor(id, sessionToken);
      if (method !== "GET")
        await rateLimit(request, "member-write", 180, actor.id);
      if (!action && method === "GET")
        return respond(await groups.room(id, actor.id));
      if (!action && method === "PATCH") {
        await groups.editGroup(
          id,
          actor.id,
          groupInput.parse(await body(request)),
        );
        return respond({ ok: true });
      }
      if (action === "profile" && !itemId && method === "PATCH") {
        await groups.editProfile(
          id,
          actor.id,
          profileInput.parse(await body(request)),
        );
        return respond({ ok: true });
      }
      if (action === "draw" && !itemId && method === "POST") {
        await rateLimit(request, "draw", 10, id);
        await groups.performDraw(id, actor.id);
        return respond({ status: "DRAWN" });
      }
      if (action === "participants" && itemId && method === "DELETE") {
        await groups.removeParticipant(id, actor.id, itemId);
        return respond({ ok: true });
      }
      if (action === "wishes") {
        if (method === "GET" && !itemId)
          return respond(await groups.ownWishes(actor.id));
        if ((method === "POST" && !itemId) || (method === "PATCH" && itemId)) {
          await groups.saveWish(
            id,
            actor.id,
            wishInput.parse(await body(request)),
            itemId,
          );
          return respond({ ok: true });
        }
        if (method === "DELETE" && itemId) {
          await groups.deleteWish(actor.id, itemId);
          return respond({ ok: true });
        }
      }
      if (action === "result" && !itemId && method === "GET") {
        if (request.nextUrl.search)
          throw new AppError(
            400,
            "El resultado corresponde únicamente a tu sesión.",
          );
        return respond(await groups.ownResult(id, actor.id));
      }
      if (action === "session" && !itemId && method === "DELETE") {
        await db.session.deleteMany({
          where: { tokenHash: hash(sessionToken!) },
        });
        const response = respond({ ok: true });
        response.cookies.delete(cookieName(id));
        return response;
      }
    }
    throw new AppError(404, "No encontramos esa página.");
  } catch (error) {
    if (error instanceof AppError)
      return respond({ error: error.message }, error.status);
    if (error instanceof ZodError)
      return respond(
        { error: error.issues[0]?.message || "Revisá los campos." },
        400,
      );
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      ["P2002", "P2025", "P2003"].includes(error.code)
    )
      return respond(
        { error: "Los datos cambiaron. Recargá la página e intentá otra vez." },
        409,
      );
    // No registrar requests, cookies, datos privados ni mapas de asignaciones.
    console.error(
      "Error de operación",
      error instanceof Prisma.PrismaClientKnownRequestError
        ? error.code
        : error instanceof Error
          ? error.name
          : "Unknown",
    );
    return respond(
      {
        error:
          "No pudimos completar la operación. Intentá nuevamente en unos momentos.",
      },
      503,
    );
  }
}
export const GET = dispatch;
export const POST = dispatch;
export const PATCH = dispatch;
export const DELETE = dispatch;
