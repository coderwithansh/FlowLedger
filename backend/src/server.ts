import "dotenv/config";
import express from "express";
import { db } from "./prisma/db";

const app = express();

app.use(express.json());

const PORT = process.env.PORT || 5002;

async function startServer() {
  try {
    // Actual PostgreSQL connection
    await db.connect();

    console.log("Neon PostgreSQL Connected Successfully!");

    app.get("/health", (_req, res) => {
      res.status(200).json({
        success: true,
        message: "FlowLedger API is running",
        database: "Connected",
      });
    });

    app.listen(PORT, () => {
      console.log(`FlowLedger API running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Database Connection Failed:", error);
    process.exit(1);
  }
}

startServer();
// import express from "express";
// import cors from "cors";
// import helmet from "helmet";
// import dotenv from "dotenv";

// dotenv.config();

// const app = express();

// app.use(helmet());

// app.use(
//   cors({
//     origin: process.env.FRONTEND_URL || "http://localhost:3000",
//     credentials: true,
//   })
// );

// app.use(express.json());

// app.get("/", (_req, res) => {
//   res.json({
//     success: true,
//     message: "Welcome to FlowLedger API",
//     version: "1.0.0",
//   });
// });

// app.get("/api/v1/health", (_req, res) => {
//   res.json({
//     success: true,
//     message: "FlowLedger backend is running",
//   });
// });
// // --------------
// async function startServer() {
//   try {
//     console.log("Starting database connection test...");

//     // Database connection test yahan add karenge.

//     console.log("Server configuration loaded successfully.");
//   } catch (error) {
//     console.error("Startup failed:", error);
//     process.exit(1);
//   }
// }

// startServer();

// const PORT = Number(process.env.PORT) || 5002;

app.listen(PORT, () => {
  console.log(`FlowLedger API running on port ${PORT}`);
});
