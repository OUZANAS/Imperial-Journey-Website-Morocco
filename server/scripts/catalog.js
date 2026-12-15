import { isDeepStrictEqual } from "node:util";
import cityData from "../../shared/data/cities.json" with { type: "json" };
import attractionData from "../../shared/data/attractions.json" with { type: "json" };
import { City } from "../src/models/City.js";
import { Attraction } from "../src/models/Attraction.js";

const cityKey = ({ slug }) => ({ slug });
const attractionKey = ({ citySlug, slug }) => ({ citySlug, slug });

export class CatalogError extends Error {}

function matches(document, fields) {
  return Object.entries(fields).every(([key, value]) => isDeepStrictEqual(document[key], value));
}

// Valider les deux listes avant la première écriture, y compris les hooks des modèles.
async function prepareRows(Model, source, keyOf) {
  const keys = new Set();
  const rows = [];
  for (const entry of source) {
    const row = { ...entry, displayOrder: rows.length + 1 };
    const document = new Model(row, undefined, { strict: "throw" });
    await document.validate();
    const key = JSON.stringify(keyOf(row));
    if (!matches(document.toObject(), row)) {
      throw new CatalogError(`Check whitespace or field types for ${Model.modelName} ${key}`);
    }
    if (keys.has(key)) throw new CatalogError(`Duplicate ${Model.modelName} key ${key}`);
    keys.add(key);
    rows.push(row);
  }
  return rows;
}

export async function prepareCatalog(cities = cityData, attractions = attractionData) {
  const guides = await prepareRows(City, cities, cityKey);
  const directory = await prepareRows(Attraction, attractions, attractionKey);
  const slugs = new Set(guides.map(city => city.slug));
  for (const entry of directory) {
    if (!slugs.has(entry.citySlug)) throw new CatalogError(`Missing city for ${entry.slug}`);
  }
  if (!guides.length || !directory.length) throw new CatalogError("Empty catalog");
  return [
    { Model: City, rows: guides, keyOf: cityKey },
    { Model: Attraction, rows: directory, keyOf: attractionKey },
  ];
}

// Ne modifier que les champs fournis. Une fiche identique conserve aussi son updatedAt.
export function planUpserts({ Model, rows, keyOf }, existing) {
  const operations = [];
  for (const row of rows) {
    const filter = keyOf(row);
    const current = existing.find(doc => matches(doc, filter));
    const occupant = existing.find(doc => doc.displayOrder === row.displayOrder);
    if (occupant && occupant !== current) {
      throw new CatalogError(`${Model.modelName} displayOrder ${row.displayOrder} belongs to another record`);
    }
    if (current && matches(current, row)) continue;
    const fields = { ...row };
    for (const key of Object.keys(filter)) delete fields[key];
    operations.push({ updateOne: { filter, update: { $set: fields }, upsert: true } });
  }
  return operations;
}
