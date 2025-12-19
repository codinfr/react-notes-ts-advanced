import type { Config } from "drizzle-kit";

export default {
  dialect: "sqlite",
  schema: "./db/schema.ts",
  out: "./db/migrations",
  strict: true,
  dbCredentials: {
    url: "file:./db/tasks.db",
  },
} satisfies Config;

