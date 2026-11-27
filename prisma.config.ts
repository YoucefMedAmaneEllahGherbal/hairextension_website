import "dotenv/config";
import { defineConfig } from "prisma/config";

/**
 * Prisma loads this config for every command, including `prisma generate`
 * which runs during `npm install`. On hosts like Vercel, DIRECT_URL isn't
 * necessarily present, and a missing variable must not fail the install.
 * `env("DIRECT_URL")` throws at config load time, so resolve it defensively:
 * migrations use DIRECT_URL when set, and `generate` works with a placeholder.
 */
const databaseUrl =
  process.env.DIRECT_URL ||
  process.env.DATABASE_URL ||
  "postgresql://placeholder:placeholder@localhost:5432/placeholder";

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    // Use DIRECT_URL (session pooler, port 5432) for migrations.
    // The runtime client uses DATABASE_URL (transaction pooler, port 6543).
    url: databaseUrl,
  },
});
