import { Pool } from "pg";

/**
 * Database access for Tagling.
 *
 * We intentionally keep this thin (plain `pg` + SQL) so the Render deploy has
 * almost no runtime surface beyond the HTTP server and the Postgres driver.
 */

function buildPool(): Pool | null {
  let url = process.env.DATABASE_URL?.trim();
  if (!url) return null;

  let ssl: { rejectUnauthorized: boolean } | undefined;
  try {
    const parsed = new URL(url);
    const mode = parsed.searchParams.get("sslmode");
    const host = parsed.hostname;
    const isLocal = host === "localhost" || host === "127.0.0.1" || host === "::1" || host === "[::1]";
    // Render's private-network hostnames (e.g. dpg-xxxx-a) have no dots and
    // don't use TLS; anything public (external *.render.com, managed hosts)
    // gets TLS unless the URL explicitly says sslmode=disable.
    const isPrivateNetwork = !host.includes(".") && !host.includes(":");
    if (mode && mode !== "disable") {
      ssl = { rejectUnauthorized: false };
      parsed.searchParams.delete("sslmode");
      url = parsed.toString();
    } else if (!mode && !isLocal && !isPrivateNetwork) {
      ssl = { rejectUnauthorized: false };
    }
  } catch {
    // Not a URL — let pg report the problem at connect time.
  }

  return new Pool({
    connectionString: url,
    ssl,
    max: 5,
    idleTimeoutMillis: 20_000,
    connectionTimeoutMillis: 8_000,
  });
}

export const pool = buildPool();

let dbReady = false;
let lastDbError: string | null = null;

export function isDbConfigured(): boolean {
  return pool !== null;
}

export function isDbReady(): boolean {
  return dbReady;
}

export function dbError(): string | null {
  return lastDbError;
}

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS leaderboard_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  display_name varchar(24) NOT NULL,
  quiz_size integer NOT NULL,
  score integer NOT NULL,
  total integer NOT NULL,
  percent integer NOT NULL,
  time_taken_sec integer NOT NULL,
  xp integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS leaderboard_created_idx ON leaderboard_entries (created_at);
CREATE INDEX IF NOT EXISTS leaderboard_percent_idx ON leaderboard_entries (percent DESC, time_taken_sec ASC);

CREATE TABLE IF NOT EXISTS learner_progress (
  learner_key varchar(64) PRIMARY KEY,
  state jsonb NOT NULL,
  xp integer NOT NULL DEFAULT 0,
  lessons_done integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);
`;

/** Create tables if they are missing. Safe to call on every boot. */
export async function ensureSchema(): Promise<boolean> {
  if (!pool) {
    lastDbError = "DATABASE_URL is not configured.";
    return false;
  }
  try {
    await pool.query(SCHEMA_SQL);
    await pool.query("SELECT 1");
    dbReady = true;
    lastDbError = null;
    return true;
  } catch (err) {
    dbReady = false;
    lastDbError = err instanceof Error ? err.message : "Database unavailable";
    return false;
  }
}

/** Called once at boot — retries briefly so a cold Render database can wake up. */
export async function initDb(attempts = 4): Promise<void> {
  for (let i = 0; i < attempts; i++) {
    const ok = await ensureSchema();
    if (ok) {
      console.log("[db] schema ready");
      return;
    }
    console.error(`[db] connection attempt ${i + 1}/${attempts} failed: ${lastDbError}`);
    if (i < attempts - 1) await new Promise((resolve) => setTimeout(resolve, 3000));
  }
}

export async function checkDb(): Promise<boolean> {
  if (!pool) return false;
  try {
    await pool.query("SELECT 1");
    dbReady = true;
    return true;
  } catch (err) {
    dbReady = false;
    lastDbError = err instanceof Error ? err.message : "Database unavailable";
    return false;
  }
}
