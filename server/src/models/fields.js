import { Schema } from "mongoose";

// Les mêmes identifiants figurent dans les URL, les fiches et les étapes.
export const citySlug = {
  type: String,
  required: true,
  // enum limite les valeurs enregistrées aux villes que le planificateur sait traiter.
  enum: ["marrakech", "chefchaouen", "fes", "essaouira", "tanger", "rabat", "casablanca", "meknes"],
};

// trim retire les espaces extérieurs avant que required vérifie que le texte contient encore des caractères.
export const text = { type: String, trim: true, required: true };
// Chaque position est un entier positif. L’index unique empêche deux fiches d’une collection de partager le même rang.
export const displayOrder = { type: Number, required: true, min: 1, validate: Number.isSafeInteger, unique: true };
// La clé de l’image accepte des groupes de lettres minuscules ou de chiffres séparés par des tirets.
export const photoKey = { type: String, trim: true, match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/ };
// Les coordonnées sont exprimées en degrés. Les bornes diffèrent entre l’axe nord-sud et l’axe est-ouest.
export const latitude = { type: Number, min: -90, max: 90 };
export const longitude = { type: Number, min: -180, max: 180 };
// Une durée inconnue peut rester absente. Si elle est renseignée, elle doit compter au moins une minute entière.
export const visitMinutes = { type: Number, min: 1, validate: Number.isSafeInteger };

// Le guide et chaque étape enregistrée intègrent directement le nom et la description de la balade.
export const placeSchema = new Schema({
  name: text,
  description: text,
}, { _id: false }); // Chaque balade appartient à son document parent et n’a pas besoin d’un identifiant propre.
