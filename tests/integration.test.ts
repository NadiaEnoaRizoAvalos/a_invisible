import { test } from "node:test";
import assert from "node:assert/strict";

const testUrl = process.env.TEST_DATABASE_URL;
test(
  "Persistencia, permisos, concurrencia y recuperación en PostgreSQL real",
  { skip: !testUrl },
  async (t) => {
    // Nunca usar DATABASE_URL de desarrollo o producción como base de pruebas.
    process.env.DATABASE_URL = testUrl;
    const { db } = await import("../src/lib/db");
    const groups = await import("../src/server/groups");
    const { hash } = await import("../src/lib/security");
    const created: string[] = [];
    try {
      const first = await groups.createGroup({
        title: "Prueba A",
        name: "Ana",
        avatarKey: "pera-gatito",
        currency: "ARS",
        rules: "",
      });
      created.push(first.groupId);
      const other = await groups.createGroup({
        title: "Prueba B",
        name: "Bea",
        avatarKey: "limon-perrito",
        currency: "USD",
        rules: "",
      });
      created.push(other.groupId);
      const owner = await groups.actorFor(first.groupId, first.sessionToken);
      const otherOwner = await groups.actorFor(
        other.groupId,
        other.sessionToken,
      );
      await t.test(
        "La sesión exige token, grupo y vigencia; solo persiste hashes",
        async () => {
          await assert.rejects(groups.actorFor(first.groupId));
          await assert.rejects(
            groups.actorFor(first.groupId, other.sessionToken),
          );
          assert.equal(owner.recoveryCodeHash, hash(first.recoveryCode));
          assert.notEqual(owner.recoveryCodeHash, first.recoveryCode);
          assert.ok(
            await db.session.findUnique({
              where: { tokenHash: hash(first.sessionToken) },
            }),
          );
        },
      );
      await t.test("No permite sortear con menos de tres", async () => {
        await assert.rejects(groups.performDraw(first.groupId, owner.id));
        assert.equal(
          await db.assignment.count({ where: { groupId: first.groupId } }),
          0,
        );
      });
      const access = await Promise.all(
        ["Beto", "Caro", "Dani"].map((name, i) =>
          groups.joinGroup(first.inviteCode, {
            name,
            avatarKey: ["kiwi-perrito", "ciruela-gatito", "frutilla-gatito"][i],
          }),
        ),
      );
      const people = [
        owner,
        ...(await Promise.all(
          access.map((a) => groups.actorFor(first.groupId, a.sessionToken)),
        )),
      ];
      await t.test(
        "Los nombres similares no crean identidades ambiguas",
        async () => {
          await assert.rejects(
            groups.joinGroup(first.inviteCode, {
              name: "Ána",
              avatarKey: "pera-gatito",
            }),
          );
        },
      );
      await t.test(
        "Los deseos persisten y solo su dueño puede modificarlos",
        async () => {
          for (const p of people)
            await groups.saveWish(first.groupId, p.id, {
              title: `Libro de ${p.name}`,
              url: "https://example.com/libro",
              notes: "Edición de bolsillo",
              approximatePrice: 20000,
              currency: "ARS",
              priority: 2,
            });
          const [wish] = await groups.ownWishes(owner.id);
          assert.equal(wish.title, "Libro de Ana");
          await assert.rejects(
            groups.saveWish(
              first.groupId,
              people[1].id,
              { title: "Intruso", currency: "ARS", notes: "", priority: 0 },
              wish.id,
            ),
          );
          await assert.rejects(groups.deleteWish(otherOwner.id, wish.id));
          await db.$disconnect();
          assert.equal(
            (await groups.ownWishes(owner.id))[0].notes,
            "Edición de bolsillo",
          );
        },
      );
      await t.test(
        "Un miembro no puede administrar ni sortear; no se cruzan participantes entre grupos",
        async () => {
          await assert.rejects(groups.performDraw(first.groupId, people[1].id));
          await assert.rejects(
            groups.editGroup(first.groupId, people[1].id, {
              title: "Intruso",
              currency: "ARS",
              rules: "",
            }),
          );
          await assert.rejects(
            groups.removeParticipant(first.groupId, owner.id, otherOwner.id),
          );
          await assert.rejects(groups.room(first.groupId, otherOwner.id));
          await assert.rejects(
            db.assignment.create({
              data: {
                groupId: first.groupId,
                giverParticipantId: owner.id,
                receiverParticipantId: otherOwner.id,
              },
            }),
          );
          await assert.rejects(
            db.assignment.create({
              data: {
                groupId: first.groupId,
                giverParticipantId: owner.id,
                receiverParticipantId: owner.id,
              },
            }),
          );
        },
      );
      await t.test(
        "Dos sorteos concurrentes producen un único resultado completo",
        async () => {
          const results = await Promise.allSettled([
            groups.performDraw(first.groupId, owner.id),
            groups.performDraw(first.groupId, owner.id),
          ]);
          assert.equal(
            results.filter((r) => r.status === "fulfilled").length,
            1,
          );
          assert.equal(
            results.filter((r) => r.status === "rejected").length,
            1,
          );
          const assignments = await db.assignment.findMany({
            where: { groupId: first.groupId },
          });
          assert.equal(assignments.length, 4);
          assert.equal(
            new Set(assignments.map((a) => a.receiverParticipantId)).size,
            4,
          );
          for (const a of assignments)
            assert.notEqual(a.giverParticipantId, a.receiverParticipantId);
        },
      );
      await t.test(
        "El sorteo bloquea altas, bajas y reglas; el DTO de sala no expone secretos",
        async () => {
          await assert.rejects(
            groups.joinGroup(first.inviteCode, {
              name: "Eva",
              avatarKey: "pera-gatito",
            }),
          );
          await assert.rejects(
            groups.removeParticipant(first.groupId, owner.id, people[1].id),
          );
          await assert.rejects(
            groups.editGroup(first.groupId, owner.id, {
              title: "Otro",
              currency: "ARS",
              rules: "",
            }),
          );
          const data = JSON.stringify(
            await groups.room(first.groupId, owner.id),
          );
          for (const secret of [
            "recoveryCodeHash",
            "tokenHash",
            "assignments",
            "receiverParticipantId",
          ])
            assert.equal(data.includes(secret), false);
        },
      );
      await t.test(
        "Recuperar conserva identidad, destinatario y deseos; no vale el nombre",
        async () => {
          const before = await groups.ownResult(first.groupId, owner.id);
          const recovered = await groups.recover(
            first.inviteCode,
            first.recoveryCode,
          );
          const actor = await groups.actorFor(
            first.groupId,
            recovered.sessionToken,
          );
          assert.equal(actor.id, owner.id);
          const after = await groups.ownResult(first.groupId, actor.id);
          assert.equal(after.id, before.id);
          assert.equal(after.wishes.length, 1);
          await assert.rejects(
            groups.recover(other.inviteCode, first.recoveryCode),
          );
          await assert.rejects(groups.recover(first.inviteCode, "Ana"));
          const all = await Promise.all(
            people.map((p) => groups.ownResult(first.groupId, p.id)),
          );
          assert.equal(new Set(all.map((p) => p.id)).size, 4);
        },
      );
      await t.test(
        "Sesiones vencidas o eliminadas pierden acceso",
        async () => {
          await db.session.update({
            where: { tokenHash: hash(access[0].sessionToken) },
            data: { expiresAt: new Date(0) },
          });
          await assert.rejects(
            groups.actorFor(first.groupId, access[0].sessionToken),
          );
          const temporary = await groups.joinGroup(other.inviteCode, {
            name: "Temporal",
            avatarKey: "pera-gatito",
          });
          const actor = await groups.actorFor(
            other.groupId,
            temporary.sessionToken,
          );
          await groups.removeParticipant(
            other.groupId,
            otherOwner.id,
            actor.id,
          );
          await assert.rejects(
            groups.actorFor(other.groupId, temporary.sessionToken),
          );
        },
      );
    } finally {
      await db.group.deleteMany({ where: { id: { in: created } } });
      await db.$disconnect();
    }
  },
);
