import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";

const backendDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let embeddedServer = null;

// Connects to MONGO_URI (local MongoDB or Atlas).
// If that is not reachable we start an embedded MongoDB instead (data saved in backend/.data/db),
// so the project can run on a PC where MongoDB is not installed.
export async function connectDB() {
  const uri = process.env.MONGO_URI;
  const forceEmbedded = process.env.USE_EMBEDDED_DB === "true";
  const allowFallback = process.env.EMBEDDED_DB_FALLBACK !== "false";

  if (uri && !forceEmbedded) {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 4000 });
      console.log(`MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
      return;
    } catch (err) {
      if (!allowFallback) throw err;
      console.warn(`Could not reach MongoDB at MONGO_URI (${err.message}).`);
      console.warn("Starting the embedded MongoDB server instead...");
    }
  }

  // keep the mongod binary inside backend/node_modules
  process.env.MONGOMS_DOWNLOAD_DIR ||= path.join(backendDir, "node_modules", ".cache", "mongodb-memory-server");
  process.env.MONGOMS_VERSION ||= "7.0.24";
  const { MongoMemoryServer } = await import("mongodb-memory-server");
  const dbPath = path.join(backendDir, ".data", "db");
  fs.mkdirSync(dbPath, { recursive: true });
  embeddedServer = await MongoMemoryServer.create({ instance: { dbPath, storageEngine: "wiredTiger" } });
  // j: true makes every write go to the journal first, otherwise nodemon restarts on Windows can lose the last writes
  await mongoose.connect(embeddedServer.getUri("cyber_incident_reporting"), { writeConcern: { w: 1, j: true } });
  console.log(`Embedded MongoDB connected: ${embeddedServer.getUri()} (data in backend/.data/db)`);
}

export async function disconnectDB() {
  if (embeddedServer && mongoose.connection.readyState === 1) {
    await mongoose.connection.db.admin().command({ fsync: 1 }).catch(() => {});
  }
  await mongoose.disconnect();
  if (embeddedServer) await embeddedServer.stop({ doCleanup: false });
}
