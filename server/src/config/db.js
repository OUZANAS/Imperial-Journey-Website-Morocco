import mongoose from "mongoose";

const retryDelay = 5000;

// Les scripts effectuent une seule tentative. Seul le serveur relance la connexion.
export function connectDatabase(uri, { initialize = true } = {}) {
  return mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
    autoCreate: initialize,
    autoIndex: initialize,
    bufferCommands: false,
  });
}

// Seule la première connexion nécessite une relance manuelle.
// Après la première réussite, le pilote MongoDB gère les reconnexions.
export function startDatabase(uri) {
  if (!uri) {
    console.error("Set MONGODB_URI in server/.env and restart the API to enable MongoDB.");
    return async () => {};
  }

  let retryTimer;
  let stopping = false;

  async function connect() {
    try {
      // La création des collections et des index reste réservée aux scripts.
      await connectDatabase(uri, { initialize: false });
      console.log("MongoDB connected.");
    } catch {
      if (stopping) return;
      console.error("MongoDB unavailable. Check MONGODB_URI and the database service. Retrying in 5 seconds.");
      retryTimer = setTimeout(connect, retryDelay);
    }
  }

  void connect();

  return async function stopDatabase() {
    stopping = true;
    clearTimeout(retryTimer);
    await mongoose.disconnect();
  };
}

export function requireDatabase() {
  if (mongoose.connection.readyState !== mongoose.STATES.connected) {
    throw new mongoose.mongo.MongoNotConnectedError("Database unavailable");
  }
}

export async function isDatabaseReady(connection = mongoose.connection) {
  if (connection.readyState !== mongoose.STATES.connected) return false;

  // Un ping vérifie que MongoDB répond encore entre deux contrôles du pilote.
  try {
    const result = await connection.db.command({ ping: 1 }, { signal: AbortSignal.timeout(2000) });
    return result.ok === 1;
  } catch {
    return false;
  }
}
