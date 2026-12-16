import mongoose from "mongoose";
import { mongoUri } from "../src/config/env.js";
import { connectDatabase } from "../src/config/db.js";
import { CatalogError, prepareCatalog, planUpserts } from "./catalog.js";

if (!mongoUri) throw new Error("Set MONGODB_URI in server/.env before running seed.");

try {
  // Vérifie les deux fichiers JSON et les liens entre villes et lieux avant de contacter MongoDB.
  const catalog = await prepareCatalog();
  await connectDatabase(mongoUri);

  // Prépare les deux lots en parallèle. Une erreur dans l’un des lots empêche de commencer les écritures.
  const batches = await Promise.all(catalog.map(async list => {
    // Attend la création des index uniques avant de calculer les opérations du lot.
    await list.Model.init();
    // Les objets simples renvoyés par lean() suffisent pour comparer les documents aux données source.
    const existing = await list.Model.find().lean();
    return { list, operations: planUpserts(list, existing) };
  }));

  for (const { list, operations } of batches) {
    const { Model, rows } = list;
    // bulkWrite regroupe les insertions et les mises à jour de la collection. Un lot vide ne déclenche aucun envoi.
    const result = operations.length ? await Model.bulkWrite(operations) : null;
    // Si l’import a réussi, une nouvelle comparaison avec la base ne doit proposer aucune écriture.
    const stored = await Model.find().lean();
    if (planUpserts(list, stored).length) {
      throw new CatalogError(`Read-back verification failed for ${Model.collection.name}`);
    }
    // Quand le lot est vide, result est null. Les compteurs d’insertion et de modification valent alors zéro.
    console.log(
      `${Model.collection.name} · ${result?.upsertedCount ?? 0} inserted · ${result?.modifiedCount ?? 0} updated · ` +
      `${rows.length - operations.length} unchanged · ${rows.length} verified · ${stored.length} total`
    );
  }
} catch (error) {
  // Les erreurs de connexion peuvent contenir des informations privées.
  const detail = error instanceof CatalogError || error instanceof mongoose.Error.ValidationError
    ? error.message
    : [error.name, error.code].filter(Boolean).join(" ");
  console.error("Catalog seed failed.", detail);
  process.exitCode = 1;
} finally {
  // Libère la connexion après la vérification, y compris si une écriture a échoué.
  await mongoose.disconnect();
}
