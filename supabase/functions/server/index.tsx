import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "jsr:@supabase/supabase-js@2.49.8";
import * as kv from "./kv_store.tsx";
const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization", "apikey", "x-client-info"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-32b9e54b/health", (c) => {
  return c.json({ status: "ok" });
});

const getUser = async (authorization?: string) => {
  if (!authorization?.startsWith("Bearer ")) return null;
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
  );
  const { data, error } = await supabase.auth.getUser(authorization.slice(7));
  return error ? null : data.user;
};

app.get("/make-server-32b9e54b/campaigns", async (c) => {
  const user = await getUser(c.req.header("Authorization"));
  if (!user) return c.json({ error: "Authentication required" }, 401);
  const campaigns = await kv.getByPrefix(`campaign:${user.id}:`);
  return c.json({ campaigns });
});

app.post("/make-server-32b9e54b/campaigns", async (c) => {
  const user = await getUser(c.req.header("Authorization"));
  if (!user) return c.json({ error: "Authentication required" }, 401);

  const body = await c.req.json();
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const niche = typeof body.niche === "string" ? body.niche.trim() : "";
  const budget = Number(body.budget);
  if (!name || name.length > 120 || !niche || !Number.isFinite(budget) || budget < 100) {
    return c.json({ error: "Provide a valid name, niche and budget of at least $100." }, 400);
  }

  const campaign = {
    id: crypto.randomUUID(),
    ownerId: user.id,
    name,
    niche,
    budget,
    status: "draft",
    createdAt: new Date().toISOString(),
  };
  await kv.set(`campaign:${user.id}:${campaign.id}`, campaign);
  return c.json({ campaign }, 201);
});

app.post("/make-server-32b9e54b/favorites/:creatorId", async (c) => {
  const user = await getUser(c.req.header("Authorization"));
  if (!user) return c.json({ error: "Authentication required" }, 401);
  const creatorId = c.req.param("creatorId");
  if (!/^[a-zA-Z0-9-]{1,64}$/.test(creatorId)) {
    return c.json({ error: "Invalid creator identifier" }, 400);
  }
  const favorite = { userId: user.id, creatorId, createdAt: new Date().toISOString() };
  await kv.set(`favorite:${user.id}:${creatorId}`, favorite);
  return c.json({ favorite }, 201);
});

const recordKinds = new Set([
  "applications",
  "invitations",
  "messages",
  "team",
  "settings",
  "notifications",
]);

app.get("/make-server-32b9e54b/workspace", async (c) => {
  const user = await getUser(c.req.header("Authorization"));
  if (!user) return c.json({ error: "Authentication required" }, 401);
  const entries = await Promise.all(
    [...recordKinds].map(async (kind) => [kind, await kv.getByPrefix(`${kind}:${user.id}:`)]),
  );
  return c.json({ workspace: Object.fromEntries(entries) });
});

app.post("/make-server-32b9e54b/records/:kind", async (c) => {
  const user = await getUser(c.req.header("Authorization"));
  if (!user) return c.json({ error: "Authentication required" }, 401);
  const kind = c.req.param("kind");
  if (!recordKinds.has(kind)) return c.json({ error: "Unsupported record type" }, 400);

  const input = await c.req.json();
  const serialized = JSON.stringify(input);
  if (!input || Array.isArray(input) || typeof input !== "object" || serialized.length > 12000) {
    return c.json({ error: "Invalid record payload" }, 400);
  }
  const id = typeof input.id === "string" && /^[a-zA-Z0-9-]{1,64}$/.test(input.id)
    ? input.id
    : crypto.randomUUID();
  const record = {
    ...input,
    id,
    ownerId: user.id,
    updatedAt: new Date().toISOString(),
  };
  await kv.set(`${kind}:${user.id}:${id}`, record);
  return c.json({ record }, 201);
});

Deno.serve(app.fetch);
