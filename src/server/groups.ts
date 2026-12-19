import { Prisma, type Group } from "@prisma/client";
import { db } from "../lib/db";
import { AppError, hash, sessionLifetime, token } from "../lib/security";
import { drawRecipients } from "../lib/draw";
import {
  createInput,
  groupInput,
  profileInput,
  wishInput,
} from "../lib/validation";
import type { z } from "zod";

type Tx = Prisma.TransactionClient;
const publicPerson = { id: true, name: true, avatarKey: true } as const;
const wishesOrder = [
  { priority: "desc" },
  { createdAt: "asc" },
] satisfies Prisma.WishOrderByWithRelationInput[];

export async function actorFor(groupId: string, sessionToken?: string) {
  if (!sessionToken || !/^[A-Za-z0-9_-]{43}$/.test(sessionToken))
    throw new AppError(401, "Necesitás ingresar o recuperar tu acceso.");
  const session = await db.session.findUnique({
    where: { tokenHash: hash(sessionToken) },
    include: { participant: true },
  });
  if (
    !session ||
    session.expiresAt < new Date() ||
    session.participant.groupId !== groupId
  )
    throw new AppError(401, "Necesitás ingresar o recuperar tu acceso.");
  return session.participant;
}
async function lockGroup(tx: Tx, groupId: string): Promise<Group> {
  await tx.$queryRaw`SELECT "id" FROM "Group" WHERE "id" = ${groupId} FOR UPDATE`;
  const group = await tx.group.findUnique({ where: { id: groupId } });
  if (!group) throw new AppError(404, "No encontramos este grupo.");
  return group;
}
function requireOpen(group: Group) {
  if (group.status !== "OPEN")
    throw new AppError(
      409,
      "El sorteo ya se realizó. Para otro sorteo creá un nuevo grupo.",
    );
}
function requireOwner(group: Group, participantId: string) {
  if (group.ownerParticipantId !== participantId)
    throw new AppError(403, "Solo la persona organizadora puede hacer esto.");
}
async function newSession(tx: Tx, participantId: string) {
  const sessionToken = token();
  await tx.session.create({
    data: {
      tokenHash: hash(sessionToken),
      participantId,
      expiresAt: new Date(Date.now() + sessionLifetime * 1000),
    },
  });
  return sessionToken;
}
export async function createGroup(data: z.infer<typeof createInput>) {
  const recoveryCode = token();
  return db.$transaction(async (tx) => {
    const { name, avatarKey, ...settings } = data;
    const group = await tx.group.create({
      data: { ...settings, inviteCode: token() },
    });
    const participant = await tx.participant.create({
      data: {
        groupId: group.id,
        name,
        avatarKey,
        recoveryCodeHash: hash(recoveryCode),
      },
    });
    await tx.group.update({
      where: { id: group.id },
      data: { ownerParticipantId: participant.id },
    });
    return {
      groupId: group.id,
      inviteCode: group.inviteCode,
      recoveryCode,
      sessionToken: await newSession(tx, participant.id),
    };
  });
}
export async function invitation(code: string) {
  const group = await db.group.findUnique({
    where: { inviteCode: code },
    select: {
      id: true,
      title: true,
      eventDate: true,
      budget: true,
      currency: true,
      rules: true,
      status: true,
      _count: { select: { participants: true } },
    },
  });
  if (!group) throw new AppError(404, "No encontramos ese código de grupo.");
  return group;
}
export async function joinGroup(
  code: string,
  data: z.infer<typeof profileInput>,
) {
  const recoveryCode = token();
  const preview = await invitation(code);
  return db.$transaction(async (tx) => {
    const group = await lockGroup(tx, preview.id);
    requireOpen(group);
    const people = await tx.participant.findMany({
      where: { groupId: group.id },
      select: { name: true },
    });
    if (people.length >= 100)
      throw new AppError(
        409,
        "Este grupo alcanzó el máximo de 100 participantes.",
      );
    if (people.some((p) => normalizeName(p.name) === normalizeName(data.name)))
      throw new AppError(
        409,
        "Ya hay alguien con ese nombre. Agregá un apellido o apodo para distinguirte.",
      );
    const participant = await tx.participant.create({
      data: {
        ...data,
        groupId: group.id,
        recoveryCodeHash: hash(recoveryCode),
      },
    });
    return {
      groupId: group.id,
      recoveryCode,
      sessionToken: await newSession(tx, participant.id),
    };
  });
}
const normalizeName = (name: string) =>
  name
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/\s+/g, " ")
    .toLocaleLowerCase("es");
export async function recover(code: string, recoveryCode: string) {
  const group = await db.group.findUnique({
    where: { inviteCode: code },
    select: { id: true },
  });
  const participant =
    group &&
    (await db.participant.findFirst({
      where: { groupId: group.id, recoveryCodeHash: hash(recoveryCode) },
    }));
  if (!participant || !group)
    throw new AppError(
      401,
      "El código de grupo o el código privado no es correcto.",
    );
  return db.$transaction(async (tx) => ({
    groupId: group.id,
    sessionToken: await newSession(tx, participant.id),
  }));
}
export async function room(groupId: string, participantId: string) {
  const group = await db.group.findUnique({
    where: { id: groupId },
    include: {
      participants: { select: publicPerson, orderBy: { createdAt: "asc" } },
    },
  });
  if (!group || !group.participants.some((p) => p.id === participantId))
    throw new AppError(403, "No tenés acceso a este grupo.");
  // Nunca incluir sesiones, hashes de recuperación o asignaciones en este DTO.
  return {
    id: group.id,
    title: group.title,
    status: group.status,
    eventDate: group.eventDate,
    budget: group.budget,
    currency: group.currency,
    rules: group.rules,
    inviteCode: group.inviteCode,
    ownerParticipantId: group.ownerParticipantId,
    participants: group.participants,
    me: group.participants.find((p) => p.id === participantId)!,
  };
}
export async function editGroup(
  groupId: string,
  participantId: string,
  data: z.infer<typeof groupInput>,
) {
  await db.$transaction(async (tx) => {
    const group = await lockGroup(tx, groupId);
    requireOwner(group, participantId);
    requireOpen(group);
    await tx.group.update({ where: { id: groupId }, data });
  });
}
export async function editProfile(
  groupId: string,
  participantId: string,
  data: z.infer<typeof profileInput>,
) {
  await db.$transaction(async (tx) => {
    await lockGroup(tx, groupId);
    const people = await tx.participant.findMany({
      where: { groupId, id: { not: participantId } },
      select: { name: true },
    });
    if (people.some((p) => normalizeName(p.name) === normalizeName(data.name)))
      throw new AppError(
        409,
        "Ya hay alguien con ese nombre. Elegí un apodo que te distinga.",
      );
    await tx.participant.update({
      where: { groupId_id: { groupId, id: participantId } },
      data,
    });
  });
}
export async function removeParticipant(
  groupId: string,
  participantId: string,
  targetId: string,
) {
  await db.$transaction(async (tx) => {
    const group = await lockGroup(tx, groupId);
    requireOwner(group, participantId);
    requireOpen(group);
    if (participantId === targetId)
      throw new AppError(
        409,
        "La persona organizadora debe permanecer en el grupo.",
      );
    const removed = await tx.participant.deleteMany({
      where: { id: targetId, groupId },
    });
    if (!removed.count)
      throw new AppError(404, "No encontramos a ese participante.");
  });
}
export async function performDraw(groupId: string, participantId: string) {
  await db.$transaction(async (tx) => {
    const group = await lockGroup(tx, groupId);
    requireOwner(group, participantId);
    requireOpen(group);
    const participants = await tx.participant.findMany({
      where: { groupId },
      select: { id: true },
      orderBy: { id: "asc" },
    });
    if (participants.length < 3)
      throw new AppError(
        409,
        "Se necesitan al menos 3 participantes para sortear.",
      );
    let assignments: Map<string, string>;
    try {
      assignments = drawRecipients(participants.map((p) => p.id));
    } catch {
      throw new AppError(
        503,
        "No se pudo completar el sorteo. El grupo sigue abierto; intentá otra vez.",
      );
    }
    await tx.assignment.createMany({
      data: [...assignments].map(
        ([giverParticipantId, receiverParticipantId]) => ({
          groupId,
          giverParticipantId,
          receiverParticipantId,
        }),
      ),
    });
    await tx.group.update({
      where: { id: groupId },
      data: { status: "DRAWN" },
    });
  });
}
export async function ownWishes(participantId: string) {
  return db.wish.findMany({ where: { participantId }, orderBy: wishesOrder });
}
export async function saveWish(
  groupId: string,
  participantId: string,
  data: z.infer<typeof wishInput>,
  wishId?: string,
) {
  return db.$transaction(async (tx) => {
    await lockGroup(tx, groupId);
    const participant = await tx.participant.findUnique({
      where: { groupId_id: { groupId, id: participantId } },
    });
    if (!participant) throw new AppError(403, "No tenés acceso a este grupo.");
    if (wishId) {
      const updated = await tx.wish.updateMany({
        where: { id: wishId, participantId },
        data,
      });
      if (!updated.count)
        throw new AppError(404, "No encontramos esa idea en tu lista.");
    } else {
      if ((await tx.wish.count({ where: { participantId } })) >= 50)
        throw new AppError(409, "Podés guardar hasta 50 ideas.");
      await tx.wish.create({ data: { ...data, participantId } });
    }
  });
}
export async function deleteWish(participantId: string, wishId: string) {
  const deleted = await db.wish.deleteMany({
    where: { id: wishId, participantId },
  });
  if (!deleted.count)
    throw new AppError(404, "No encontramos esa idea en tu lista.");
}
export async function ownResult(groupId: string, participantId: string) {
  const assignment = await db.assignment.findUnique({
    where: {
      groupId_giverParticipantId: {
        groupId,
        giverParticipantId: participantId,
      },
    },
    select: {
      receiver: {
        select: { ...publicPerson, wishes: { orderBy: wishesOrder } },
      },
    },
  });
  if (!assignment) throw new AppError(409, "El sorteo todavía no se realizó.");
  return assignment.receiver;
}
