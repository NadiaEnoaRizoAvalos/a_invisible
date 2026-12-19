import { test } from "node:test";
import assert from "node:assert/strict";
import { drawRecipients } from "../src/lib/draw";
import {
  createInput,
  profileInput,
  safeUrl,
  wishInput,
} from "../src/lib/validation";

for (const size of [3, 4, 5, 12, 30, 100, 1000]) {
  test(`Sorteo de ${size}: todos dan y reciben una vez, sin autoasignación`, () => {
    const ids = Array.from({ length: size }, (_, i) => `p-${i}`);
    for (let repetition = 0; repetition < 40; repetition++) {
      const result = drawRecipients(ids);
      assert.equal(result.size, size);
      assert.equal(new Set(result.values()).size, size);
      assert.deepEqual([...result.keys()].sort(), [...ids].sort());
      assert.deepEqual([...result.values()].sort(), [...ids].sort());
      for (const [giver, receiver] of result) assert.notEqual(giver, receiver);
    }
  });
}
test("Menos de tres, IDs duplicados o intentos agotados producen un error", () => {
  for (const ids of [[], ["a"], ["a", "b"], ["a", "b", "b"]])
    assert.throws(() => drawRecipients(ids));
  assert.throws(() => drawRecipients(["a", "b", "c"], 0), /No se pudo/);
});
test("Solo acepta enlaces http/https sin credenciales", () => {
  for (const url of [
    "javascript:alert(1)",
    "data:text/html,hi",
    "//tienda.com",
    "ftp://tienda.com",
    "https://u:p@tienda.com",
    "invalido",
  ])
    assert.equal(safeUrl.safeParse(url).success, false);
  for (const url of [
    "https://www.pinterest.com/pin/123",
    "http://example.com/a?x=1",
  ])
    assert.equal(safeUrl.safeParse(url).success, true);
});
test("Valida avatar, fechas, montos y texto antes de persistir", () => {
  const valid = { title: "Amigos", name: "Nadia", avatarKey: "kiwi-perrito" };
  assert.equal(createInput.safeParse(valid).success, true);
  assert.equal(
    createInput.safeParse({ ...valid, eventDate: "2027-02-30" }).success,
    false,
  );
  assert.equal(createInput.safeParse({ ...valid, budget: -1 }).success, false);
  assert.equal(
    profileInput.safeParse({ name: " ", avatarKey: "kiwi-perrito" }).success,
    false,
  );
  assert.equal(
    profileInput.safeParse({ name: "Nadia", avatarKey: "../../archivo" })
      .success,
    false,
  );
  assert.equal(
    wishInput.safeParse({ title: "Libro", url: "javascript:alert(1)" }).success,
    false,
  );
});
