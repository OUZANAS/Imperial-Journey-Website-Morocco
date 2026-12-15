import mongoose from "mongoose";
import { mongoUri } from "../src/config/env.js";
import { connectDatabase } from "../src/config/db.js";
import { CatalogError, prepareCatalog, planUpserts } from "./catalog.js";

if (!mongoUri) throw new Error("Set MONGODB_URI in server/.env before running seed.");

try {
  const catalog = await prepareCatalog();
  await connectDatabase(mongoUri);

  // Vérifier les index et les positions des deux collections avant de modifier le catalogue.
  const batches = await Promise.all(catalog.map(async list => {
    await list.Model.init();
    const existing = await list.Model.find().lean();
    return { list, operations: planUpserts(list, existing) };
  }));

  for (const { list, operations } of batches) {
    const { Model, rows } = list;
    const result = operations.length ? await Model.bulkWrite(operations) : null;
    const stored = await Model.find().lean();
    if (planUpserts(list, stored).length) {
      throw new CatalogError(`Read-back verification failed for ${Model.collection.name}`);
    }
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
  await mongoose.disconnect();
}
