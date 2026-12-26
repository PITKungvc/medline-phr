import fs from "node:fs";
import path from "node:path";
import { Client } from "pg";

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

async function main() {
  loadEnvLocal();
  const connStr =
    process.env.POSTGRES_URL_NON_POOLING ||
    process.env.POSTGRES_URL ||
    process.env.DATABASE_URL;

  if (!connStr) {
    console.error("Missing POSTGRES_URL / DATABASE_URL in .env.local");
    process.exit(1);
  }

  const sqlPath = path.resolve(process.cwd(), "supabase", "schema.sql");
  const sql = fs.readFileSync(sqlPath, "utf8");

  const parsed = new URL(connStr);
  parsed.searchParams.delete("sslmode");

  const client = new Client({
    connectionString: parsed.toString(),
    ssl: { rejectUnauthorized: false },
  });

  await client.connect();
  try {
    await client.query(sql);
    console.log("Supabase schema applied successfully.");
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error("Schema init failed:", err);
  process.exit(1);
});
