
import "dotenv/config";

import app from "./app";
import { db } from "./prisma/db";

const PORT = Number(process.env.PORT) || 5002;

async function startServer() {
  try {
    // Connect to Neon PostgreSQL
    await db.connect();

    console.log("Neon PostgreSQL Connected Successfully!");

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`FlowLedger API running on port ${PORT}`);
      // console.log(`Health: http://localhost:${PORT}/api/v1/health`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
}

startServer();
