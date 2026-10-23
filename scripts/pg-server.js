const { PGlite } = require("@electric-sql/pglite");
const { PGLiteSocketServer } = require("@electric-sql/pglite-socket");
const path = require("path");

const dataDir = path.resolve(__dirname, "..", ".pgdata");

async function start() {
  const db = await PGlite.create({ dataDir });
  const server = new PGLiteSocketServer({
    db,
    port: 5432,
    host: "127.0.0.1",
    maxConnections: 50,
  });

  await server.start();
  console.log("🐘 Local PostgreSQL server running on 127.0.0.1:5432 (.pgdata) [maxConnections: 50]");

  process.on("SIGINT", async () => {
    console.log("Stopping PostgreSQL server...");
    await server.stop();
    process.exit(0);
  });
}

start().catch(console.error);
