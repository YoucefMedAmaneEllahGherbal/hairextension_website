import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    // Use DIRECT_URL (session pooler, port 5432) for migrations.
    // The runtime client uses DATABASE_URL (transaction pooler, port 6543).
    url: env("DIRECT_URL"),
  },
});
