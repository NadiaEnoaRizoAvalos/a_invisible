import { config } from "dotenv";
import { spawnSync } from "node:child_process";
config({ path: ".env.test", quiet: true });
if (!process.env.TEST_DATABASE_URL)
  throw new Error(
    "Falta TEST_DATABASE_URL en .env.test. Iniciá npm run db:local o configurá una base de pruebas separada.",
  );
const result = spawnSync(
  process.execPath,
  ["node_modules/prisma/build/index.js", "migrate", "deploy"],
  {
    env: { ...process.env, DATABASE_URL: process.env.TEST_DATABASE_URL },
    stdio: "inherit",
  },
);
process.exit(result.status ?? 1);
