import { Hono } from "npm:hono";
import { eq } from "drizzle-orm";
import bcrypt from "npm:bcryptjs";

import { orm as db } from "../db/drizzle.ts";
import { users } from "../db/schema.ts";

export const authRoutes = new Hono();

/**
 * POST /api/auth/register
 * body: { email: string, password: string }
 */
authRoutes.post("/register", async (c) => {
  const body = await c.req.json().catch(() => null);

  const email = body?.email?.trim?.();
  const password = body?.password;

  if (!email || !password) {
    return c.json({ error: "email and password required" }, 400);
  }
  if (typeof password !== "string" || password.length < 6) {
    return c.json({ error: "password must be at least 6 characters" }, 400);
  }

  // Check if user exists
  const existing = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (existing.length > 0) {
    return c.json({ error: "email already registered" }, 409);
  }

  const passwordHash = bcrypt.hashSync(password, 10);

  const inserted = await db
    .insert(users)
    .values({ email, passwordHash })
    .returning({ id: users.id, email: users.email });

  return c.json({ ok: true, user: inserted[0] }, 201);
});

/**
 * POST /api/auth/login
 * body: { email: string, password: string }
 */
authRoutes.post("/login", async (c) => {
  const body = await c.req.json().catch(() => null);

  const email = body?.email?.trim?.();
  const password = body?.password;

  if (!email || !password) {
    return c.json({ error: "email and password required" }, 400);
  }

  const found = await db
    .select({
      id: users.id,
      email: users.email,
      passwordHash: users.passwordHash,
    })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (found.length === 0) {
    return c.json({ error: "invalid credentials" }, 401);
  }

  const user = found[0];
  const ok = bcrypt.compareSync(password, user.passwordHash);

  if (!ok) {
    return c.json({ error: "invalid credentials" }, 401);
  }

  // Option 1: just confirm login worked (Option 2 will add JWT here later)
  return c.json({ ok: true, user: { id: user.id, email: user.email } });
});

/**
 * POST /api/auth/logout
 * Option 1: stateless logout = frontend deletes stored info
 */
authRoutes.post("/logout", (c) => {
  return c.json({ ok: true });
});
