import {
  test,
  expect,
  type BrowserContext,
  type Page,
  type APIResponse,
} from "@playwright/test";
import { mkdirSync } from "node:fs";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const origin = "http://localhost:3100";
const headers = { Origin: origin };
const database = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.TEST_DATABASE_URL }),
});
const created: string[] = [];
test.beforeAll(async () => {
  await database.rateLimit.deleteMany();
  mkdirSync(".local/screenshots", { recursive: true });
});
test.afterAll(async () => {
  await database.group.deleteMany({ where: { id: { in: created } } });
  await database.$disconnect();
});
async function noOverflow(page: Page) {
  const sizes = await page.evaluate(() => ({
    width: window.innerWidth,
    scroll: document.documentElement.scrollWidth,
    outside: [...document.querySelectorAll("body *")]
      .filter((e) => e.getBoundingClientRect().right > window.innerWidth + 1)
      .slice(0, 12)
      .map(
        (e) =>
          `${e.tagName}.${e.className}: ${Math.round(e.getBoundingClientRect().right)}`,
      ),
  }));
  expect(sizes.scroll <= sizes.width, JSON.stringify(sizes)).toBe(true);
}
async function secretFree(response: APIResponse) {
  const text = await response.text();
  for (const key of [
    "recoveryCodeHash",
    "tokenHash",
    "giverParticipantId",
    "receiverParticipantId",
    "assignments",
  ])
    expect(text).not.toContain(key);
}

test("Inicio y formularios adaptables a escritorio, 390 px y 320 px", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  for (const { width, height } of [
    { width: 1440, height: 900 },
    { width: 768, height: 1024 },
    { width: 390, height: 844 },
    { width: 320, height: 640 },
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await expect(
      page.getByRole("heading", { level: 1, name: "Amigo invisible" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Crear grupo", exact: true }),
    ).toHaveAttribute("href", "/crear");
    await expect(
      page.getByRole("link", { name: "Tengo una invitación" }),
    ).toHaveAttribute("href", "/unirse");
    await expect(page.locator("main a")).toHaveCount(2);
    await expect(page.locator("main img")).toHaveCount(16);
    await noOverflow(page);
    await page
      .locator("main img")
      .evaluateAll((images) =>
        Promise.all(
          images.map((img) =>
            (img as HTMLImageElement).decode().catch(() => {}),
          ),
        ),
      );
    expect(
      await page
        .locator("main img")
        .evaluateAll((images) =>
          images.every(
            (img) =>
              (img as HTMLImageElement).complete &&
              (img as HTMLImageElement).naturalWidth > 0,
          ),
        ),
    ).toBe(true);
    const links = page.locator("main a");
    for (const animal of ["conejo-frutilla", "pollito-limon", "oso-durazno"]) {
      const art = await page
        .locator(`main img[src*="${animal}"]`)
        .boundingBox();
      expect(art).not.toBeNull();
      for (const link of await links.all()) {
        const button = await link.boundingBox();
        expect(button).not.toBeNull();
        expect(
          art!.x + art!.width <= button!.x ||
            art!.x >= button!.x + button!.width ||
            art!.y + art!.height <= button!.y ||
            art!.y >= button!.y + button!.height,
          `${animal} no debe superponerse con las acciones en ${width}px`,
        ).toBe(true);
      }
    }
    await page.screenshot({
      path: `.local/screenshots/inicio-${width}.png`,
      fullPage: true,
      caret: "initial",
      animations: "disabled",
    });
    if (width === 320) {
      await page.emulateMedia({ reducedMotion: "reduce" });
      expect(
        await page
          .locator("main img")
          .evaluateAll((images) =>
            images.every(
              (image) => getComputedStyle(image).animationName === "none",
            ),
          ),
      ).toBe(true);
      await page.emulateMedia({ reducedMotion: "no-preference" });
    }
    await page.getByRole("link", { name: "Crear grupo", exact: true }).click();
    await expect(page).toHaveURL(/\/crear$/);
    await expect(page.locator(".site-header")).toBeVisible();
    await expect(page.getByLabel("Nombre del grupo")).toBeVisible();
    await noOverflow(page);
    await page.screenshot({
      path: `.local/screenshots/crear-${width}.png`,
      fullPage: true,
      caret: "initial",
      animations: "disabled",
    });
    await page.goto("/");
    await page.getByRole("link", { name: "Tengo una invitación" }).click();
    await expect(page).toHaveURL(/\/unirse$/);
    await expect(page.locator(".site-header")).toBeVisible();
    await expect(page.getByLabel("Enlace o código del grupo")).toBeVisible();
    await noOverflow(page);
    await page
      .locator("main img")
      .evaluateAll((images) =>
        Promise.all(
          images.map((img) =>
            (img as HTMLImageElement).decode().catch(() => {}),
          ),
        ),
      );
    await page.screenshot({
      path: `.local/screenshots/unirse-${width}.png`,
      fullPage: true,
      caret: "initial",
      animations: "disabled",
    });
    await page.goto("/unirse?recuperar=1");
    await expect(
      page.getByRole("heading", { name: "Recuperar mi acceso", exact: true }),
    ).toBeVisible();
    await noOverflow(page);
    await page
      .locator("main img")
      .evaluateAll((images) =>
        Promise.all(
          images.map((img) =>
            (img as HTMLImageElement).decode().catch(() => {}),
          ),
        ),
      );
    await page.screenshot({
      path: `.local/screenshots/recuperar-${width}.png`,
      fullPage: true,
      caret: "initial",
      animations: "disabled",
    });
    await page.goto("/mis-grupos");
    await expect(
      page.getByRole("heading", { name: "Todavía no tenés grupos" }),
    ).toBeVisible();
    await noOverflow(page);
    await page
      .locator("main img")
      .evaluateAll((images) =>
        Promise.all(
          images.map((img) =>
            (img as HTMLImageElement).decode().catch(() => {}),
          ),
        ),
      );
    await page.screenshot({
      path: `.local/screenshots/mis-grupos-vacio-${width}.png`,
      fullPage: true,
      caret: "initial",
      animations: "disabled",
    });
  }
  expect(errors).toEqual([]);
});

test("Cuatro identidades, sorteo privado, permisos reales y recuperación", async ({
  browser,
}) => {
  const contexts: BrowserContext[] = [];
  const pages: Page[] = [];
  const names = ["Ana", "Beto", "Caro", "Dani"];
  const errors: string[] = [];
  try {
    for (let i = 0; i < 4; i++) {
      const context = await browser.newContext({ baseURL: origin });
      contexts.push(context);
      const page = await context.newPage();
      page.on("pageerror", (e) => errors.push(e.message));
      pages.push(page);
    }
    const owner = pages[0];
    await owner.goto("/crear");
    await owner.getByLabel("Nombre del grupo").fill("El club de las sorpresas");
    await owner.getByLabel("Tu nombre o apodo").fill(names[0]);
    await owner.getByLabel("Fecha del intercambio").fill("2027-02-20");
    await owner.getByLabel("Presupuesto", { exact: false }).fill("25000");
    await owner
      .getByLabel("Las reglas del juego")
      .fill("Algo pensado con cariño.");
    await owner.getByRole("radio", { name: "Perrito limón" }).check();
    await owner.getByRole("button", { name: "Crear grupo gratis" }).click();
    await expect(
      owner.getByRole("heading", { name: "Tu acceso está listo" }),
    ).toBeVisible();
    const recoveryCode = (await owner
      .locator(".recovery-box code")
      .textContent())!;
    const inviteCode = (await owner
      .locator(".invite-success .break-code")
      .textContent())!;
    await owner
      .getByRole("link", { name: "Ya guardé mi código. Entrar" })
      .click();
    await expect(owner.getByRole("heading", { level: 1 })).toHaveText(
      "El club de las sorpresas",
    );
    const groupId = new URL(owner.url()).pathname.split("/")[2];
    created.push(groupId);
    expect(
      await owner
        .getByRole("button", { name: "Hacer el sorteo", exact: true })
        .isDisabled(),
    ).toBe(true);
    const cookies = await contexts[0].cookies();
    const cookie = cookies.find((c) => c.name.startsWith("ai_"))!;
    expect(cookie.httpOnly).toBe(true);
    expect(cookie.sameSite).toBe("Lax");
    expect(cookie.secure).toBe(process.env.E2E_PRODUCTION === "true");
    expect(cookie.value).not.toBe(recoveryCode);
    const rawSession = await database.session.findUnique({
      where: {
        tokenHash: (await import("node:crypto"))
          .createHash("sha256")
          .update(cookie.value)
          .digest("hex"),
      },
    });
    expect(rawSession).not.toBeNull();
    for (let i = 1; i < 4; i++) {
      await pages[i].goto(`/unirse?codigo=${inviteCode}`);
      await expect(
        pages[i].getByRole("heading", { name: "El club de las sorpresas" }),
      ).toBeVisible();
      await pages[i].getByLabel("Tu nombre o apodo").fill(names[i]);
      await pages[i].getByRole("button", { name: "Sumarme al grupo" }).click();
      await expect(pages[i].locator(".recovery-box code")).toBeVisible();
      await pages[i]
        .getByRole("link", { name: "Ya guardé mi código. Entrar" })
        .click();
      await expect(pages[i].getByRole("heading", { level: 1 })).toHaveText(
        "El club de las sorpresas",
      );
    }
    const people = await database.participant.findMany({
      where: { groupId },
      orderBy: { createdAt: "asc" },
    });
    const rejectedDraw = await contexts[1].request.post(
      `/api/groups/${groupId}/draw`,
      { headers },
    );
    expect(rejectedDraw.status()).toBe(403);
    const crossOrigin = await contexts[0].request.patch(
      `/api/groups/${groupId}`,
      {
        headers: { Origin: "https://otro-sitio.example" },
        data: { title: "Intruso" },
      },
    );
    expect(crossOrigin.status()).toBe(403);
    const unsafe = await contexts[0].request.post(
      `/api/groups/${groupId}/wishes`,
      { headers, data: { title: "Mal enlace", url: "javascript:alert(1)" } },
    );
    expect(unsafe.status()).toBe(400);
    for (let i = 0; i < 4; i++) {
      await pages[i]
        .getByRole("link", { name: "Mis deseos", exact: true })
        .click();
      await pages[i].getByRole("button", { name: "Agregar una idea" }).click();
      await pages[i]
        .getByLabel("Nombre de la idea")
        .fill(`Un libro para ${names[i]}`);
      await pages[i]
        .getByLabel("Enlace", { exact: false })
        .fill("https://example.com/libro");
      await pages[i].getByLabel("Alguna pista más").fill("Edición de bolsillo");
      await pages[i]
        .getByRole("button", { name: "Guardar idea", exact: true })
        .click();
      await expect(
        pages[i].getByRole("heading", { name: `Un libro para ${names[i]}` }),
      ).toBeVisible();
      await pages[i].reload();
      await expect(
        pages[i].getByRole("heading", { name: `Un libro para ${names[i]}` }),
      ).toBeVisible();
      await noOverflow(pages[i]);
    }
    await pages[0].getByRole("button", { name: "Editar", exact: true }).click();
    await pages[0]
      .getByLabel("Alguna pista más")
      .fill("Edición de bolsillo, tapa blanda");
    await pages[0]
      .getByRole("button", { name: "Guardar idea", exact: true })
      .click();
    await expect(
      pages[0].getByText("Edición de bolsillo, tapa blanda", { exact: true }),
    ).toBeVisible();
    await pages[0].getByRole("button", { name: "Agregar una idea" }).click();
    await pages[0].getByLabel("Nombre de la idea").fill("Idea temporal");
    await pages[0]
      .getByRole("button", { name: "Guardar idea", exact: true })
      .click();
    await pages[0]
      .locator(".wish-card")
      .filter({ hasText: "Idea temporal" })
      .getByRole("button", { name: "Eliminar", exact: true })
      .click();
    await expect(pages[0].getByRole("dialog")).toBeVisible();
    await pages[0].screenshot({
      path: ".local/screenshots/interior-dialogo.png",
      fullPage: true,
      caret: "initial",
      animations: "disabled",
    });
    await pages[0]
      .getByRole("button", { name: "Eliminar idea", exact: true })
      .click();
    await expect(
      pages[0].getByRole("heading", { name: "Idea temporal", exact: true }),
    ).toHaveCount(0);
    await pages[0].goto(`/grupo/${groupId}/perfil`);
    await pages[0]
      .getByRole("radio", { name: "Perrito kiwi", exact: true })
      .check();
    await pages[0].getByRole("button", { name: "Guardar mi perfil" }).click();
    await expect(
      pages[0].getByText("Tu perfil quedó guardado.", { exact: true }),
    ).toBeVisible();
    const ownerWish = (
      await database.wish.findMany({ where: { participantId: people[0].id } })
    )[0];
    const stealWish = await contexts[1].request.patch(
      `/api/groups/${groupId}/wishes/${ownerWish.id}`,
      { headers, data: { title: "Intruso" } },
    );
    expect(stealWish.status()).toBe(404);
    const publicContext = await browser.newContext({ baseURL: origin });
    contexts.push(publicContext);
    const publicRoom = await publicContext.request.get(
      `/api/groups/${groupId}`,
    );
    expect(publicRoom.status()).toBe(401);
    const publicResult = await publicContext.request.get(
      `/api/groups/${groupId}/result`,
    );
    expect(publicResult.status()).toBe(401);
    const preview = await publicContext.request.get(
      `/api/invitations/${inviteCode}`,
    );
    await secretFree(preview);
    expect(await preview.text()).not.toContain("Libro");
    const another = await contexts[0].request.post("/api/groups", {
      headers,
      data: { title: "Otro grupo", name: "Ana", avatarKey: "kiwi-perrito" },
    });
    expect(another.status()).toBe(201);
    const anotherData = await another.json();
    created.push(anotherData.groupId);
    const otherRoom = await contexts[1].request.get(
      `/api/groups/${anotherData.groupId}`,
    );
    expect(otherRoom.status()).toBe(401);
    const mine = await contexts[0].request.get("/api/my-groups");
    expect((await mine.json()).length).toBe(2);
    await owner.goto(`/grupo/${groupId}`);
    await owner.reload();
    await expect(
      owner.getByRole("button", { name: "Hacer el sorteo", exact: true }),
    ).toBeEnabled();
    await owner
      .getByRole("button", { name: "Hacer el sorteo", exact: true })
      .click();
    await expect(owner.getByRole("dialog")).toBeVisible();
    await owner.getByRole("button", { name: "Sí, hacer el sorteo" }).click();
    await expect(
      owner.getByText("Sorteo realizado", { exact: true }),
    ).toBeVisible();
    const secondDraw = await contexts[0].request.post(
      `/api/groups/${groupId}/draw`,
      { headers },
    );
    expect(secondDraw.status()).toBe(409);
    const late = await publicContext.request.post(
      `/api/invitations/${inviteCode}/join`,
      { headers, data: { name: "Eva", avatarKey: "pera-gatito" } },
    );
    expect(late.status()).toBe(409);
    const roomResponse = await contexts[0].request.get(
      `/api/groups/${groupId}`,
    );
    await secretFree(roomResponse);
    expect(roomResponse.headers()["cache-control"]).toContain("no-store");
    const recipients: string[] = [];
    for (let i = 0; i < 4; i++) {
      await pages[i].goto(`/grupo/${groupId}/resultado`);
      await expect(
        pages[i].getByRole("button", { name: "Revelar mi destinatario" }),
      ).toBeVisible();
      expect(await pages[i].locator(".recipient-hero").count()).toBe(0);
      await pages[i]
        .getByRole("button", { name: "Revelar mi destinatario" })
        .click();
      const name = await pages[i].locator(".recipient-hero h2").textContent();
      expect(name).not.toBe(names[i]);
      recipients.push(name!);
      await expect(
        pages[i].getByRole("heading", { name: `Un libro para ${name}` }),
      ).toBeVisible();
      const response = await contexts[i].request.get(
        `/api/groups/${groupId}/result`,
      );
      await secretFree(response);
      const dto = await response.json();
      expect(Array.isArray(dto)).toBe(false);
      expect(dto.name).toBe(name);
      const impersonation = await contexts[i].request.get(
        `/api/groups/${groupId}/result?participantId=${people[(i + 1) % 4].id}`,
      );
      expect(impersonation.status()).toBe(400);
    }
    expect(new Set(recipients).size).toBe(4);
    for (const width of [1440, 768, 390, 320]) {
      await owner.setViewportSize({ width, height: 1000 });
      for (const route of ["", "/deseos", "/perfil", "/resultado"]) {
        await owner.goto(`/grupo/${groupId}${route}`);
        await expect(owner.getByRole("heading", { level: 1 })).toBeVisible();
        await noOverflow(owner);
        await owner
          .locator("main img")
          .evaluateAll((images) =>
            Promise.all(
              images.map((img) =>
                (img as HTMLImageElement).decode().catch(() => {}),
              ),
            ),
          );
        await owner.screenshot({
          path: `.local/screenshots/interior-${route.slice(1) || "sala"}-${width}.png`,
          fullPage: true,
          caret: "initial",
          animations: "disabled",
        });
        if (route === "/resultado") {
          await owner
            .getByRole("button", { name: "Revelar mi destinatario" })
            .click();
          await expect(owner.locator(".recipient-hero h2")).toBeVisible();
          await noOverflow(owner);
          await owner.screenshot({
            path: `.local/screenshots/interior-revelado-${width}.png`,
            fullPage: true,
            caret: "initial",
            animations: "disabled",
          });
        }
      }
    }
    const recoveryContext = await browser.newContext({ baseURL: origin });
    contexts.push(recoveryContext);
    const recoveryPage = await recoveryContext.newPage();
    await recoveryPage.goto(`/unirse?codigo=${inviteCode}&recuperar=1`);
    await recoveryPage
      .getByLabel("Tu código privado de recuperación")
      .fill(recoveryCode);
    await recoveryPage
      .getByRole("button", { name: "Recuperar mi acceso", exact: true })
      .click();
    await expect(recoveryPage.getByRole("heading", { level: 1 })).toHaveText(
      "El club de las sorpresas",
    );
    const recovered = await recoveryContext.request.get(
      `/api/groups/${groupId}/result`,
    );
    expect((await recovered.json()).name).toBe(recipients[0]);
    const spamContext = await browser.newContext({ baseURL: origin });
    contexts.push(spamContext);
    let last = 0;
    for (let i = 0; i < 16; i++) {
      const response = await spamContext.request.post(
        `/api/invitations/${inviteCode}/recover`,
        { headers, data: { recoveryCode: "a".repeat(43) } },
      );
      last = response.status();
    }
    expect(last).toBe(429);
    expect(errors).toEqual([]);
  } finally {
    await Promise.all(contexts.map((c) => c.close()));
  }
});
