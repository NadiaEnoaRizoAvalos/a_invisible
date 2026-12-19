import EmbeddedPostgres from "embedded-postgres";
import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const directory = resolve(".local");
mkdirSync(directory, { recursive: true });
const credentialsPath = resolve(directory, "postgres.json");
const credentials = existsSync(credentialsPath)
  ? JSON.parse(readFileSync(credentialsPath, "utf8"))
  : { user: "amigo", password: randomBytes(32).toString("hex"), port: 55432 };
if (!existsSync(credentialsPath))
  writeFileSync(credentialsPath, JSON.stringify(credentials), { mode: 0o600 });
const databaseDir = resolve(directory, "postgres");
const postgres = new EmbeddedPostgres({
  databaseDir,
  ...credentials,
  persistent: true,
  authMethod: "scram-sha-256",
  postgresFlags: ["-h", "127.0.0.1"],
  onLog: () => {},
  onError: () => {},
});
if (!existsSync(resolve(databaseDir, "PG_VERSION")))
  await postgres.initialise();
await postgres.start();
const client = postgres.getPgClient();
await client.connect();
for (const name of ["amigo_invisible", "amigo_invisible_test"]) {
  const found = await client.query(
    "SELECT 1 FROM pg_database WHERE datname = $1",
    [name],
  );
  if (!found.rowCount) await client.query(`CREATE DATABASE ${name}`);
}
await client.end();
const url = (database) =>
  `postgresql://${credentials.user}:${credentials.password}@127.0.0.1:${credentials.port}/${database}?schema=public`;
if (!existsSync(".env"))
  writeFileSync(
    ".env",
    `DATABASE_URL="${url("amigo_invisible")}"\nAPP_URL="http://localhost:3000"\nTRUST_PROXY="false"\n`,
    { mode: 0o600 },
  );
if (!existsSync(".env.test"))
  writeFileSync(
    ".env.test",
    `TEST_DATABASE_URL="${url("amigo_invisible_test")}"\n`,
    { mode: 0o600 },
  );
console.log(
  "PostgreSQL local listo en 127.0.0.1:55432. Bases de desarrollo y pruebas disponibles.",
);
console.log(
  "Las credenciales quedan solo en archivos locales ignorados por Git. Ctrl+C detiene el servidor.",
);
let stopping = false;
async function stop() {
  if (stopping) return;
  stopping = true;
  await postgres.stop();
  process.exit(0);
}
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
