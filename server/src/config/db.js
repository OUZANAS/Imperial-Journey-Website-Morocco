import mongoose from "mongoose";

const retryDelay = 5000;

/** Tente une connexion à MongoDB. L’option initialize autorise la création des collections et des index. */
export function connectDatabase(uri, { initialize = true } = {}) {
  return mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000, // Accorde cinq secondes au pilote pour trouver un serveur disponible.
    autoCreate: initialize, // Crée les collections manquantes lors de l’initialisation des modèles.
    autoIndex: initialize, // Applique alors les index déclarés dans les schémas Mongoose.
    bufferCommands: false, // Évite de mettre les requêtes en attente tant que la base est déconnectée.
  });
}

/** Lance la connexion en arrière-plan et renvoie la fonction d’arrêt utilisée par server.js. */
export function startDatabase(uri) {
  if (!uri) {
    console.error("Set MONGODB_URI in server/.env and restart the API to enable MongoDB.");
    // Le serveur peut appeler la même fonction d’arrêt même si aucune connexion n’a été ouverte.
    return async () => {};
  }

  let retryTimer; // Permet d’annuler la prochaine tentative si le serveur s’arrête.
  let stopping = false; // Couvre aussi le cas où une connexion est déjà en cours.

  /** Attend cinq secondes après chaque échec initial. Après le premier succès, le pilote gère les reconnexions. */
  async function connect() {
    try {
      // La création des collections et des index reste réservée aux scripts.
      await connectDatabase(uri, { initialize: false });
      console.log("MongoDB connected.");
    } catch {
      if (stopping) return;
      console.error("MongoDB unavailable. Check MONGODB_URI and the database service. Retrying in 5 seconds.");
      // Planifie un nouvel appel après l’échec pour éviter deux tentatives simultanées.
      retryTimer = setTimeout(connect, retryDelay);
    }
  }

  void connect(); // Lance la première tentative sans bloquer le retour de stopDatabase.

  // Annule les nouvelles tentatives et ferme la connexion, même si le serveur s’arrête en cours de démarrage.
  return async function stopDatabase() {
    stopping = true; // Empêche le bloc catch de programmer une autre tentative.
    clearTimeout(retryTimer); // Annule celle qui serait déjà programmée.
    await mongoose.disconnect();
  };
}

/** Interrompt la requête si Mongoose est déconnecté. Le middleware d’erreur renvoie alors un statut 503. */
export function requireDatabase() {
  // readyState donne l’état connu par Mongoose sans effectuer de requête réseau.
  if (mongoose.connection.readyState !== mongoose.STATES.connected) {
    throw new mongoose.mongo.MongoNotConnectedError("Database unavailable");
  }
}

/** Pour /api/ready, vérifie que la connexion est ouverte et que MongoDB répond au ping sous deux secondes. */
export async function isDatabaseReady(connection = mongoose.connection) {
  if (connection.readyState !== mongoose.STATES.connected) return false;

  try {
    // Le ping vérifie que la base répond encore. Le signal interrompt l’attente après 2 000 ms.
    const result = await connection.db.command({ ping: 1 }, { signal: AbortSignal.timeout(2000) });
    return result.ok === 1; // MongoDB répond avec la valeur numérique 1 en cas de succès.
  } catch {
    // Une panne réseau ou un délai dépassé produit le même état pour /api/ready.
    return false;
  }
}
