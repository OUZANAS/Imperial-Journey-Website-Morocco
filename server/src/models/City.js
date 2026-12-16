import { model, Schema } from "mongoose";
import { citySlug, displayOrder, latitude, longitude, photoKey, placeSchema, text, visitMinutes } from "./fields.js";

const citySchema = new Schema({
  // Le slug identifie le guide dans les URL et les autres collections. Il reste fixe après la création.
  slug: { ...citySlug, unique: true, immutable: true },
  displayOrder,
  name: text,
  arabic: text,
  heading: text,
  region: text,
  intro: text,
  // Le calcul des distances exige les deux coordonnées pour chaque ville.
  lat: { ...latitude, required: true },
  lon: { ...longitude, required: true },
  // Le motif impose le format hexadécimal des couleurs du site, par exemple #256049.
  color: { ...text, match: /^#[\da-f]{6}$/i },
  photo: { ...photoKey, required: true },
  game: text,
  film: text,
  // Le lecteur vidéo utilise un identifiant YouTube de 11 caractères.
  video: { ...text, match: /^[\w-]{11}$/ },
  visitMinutes,
  places: {
    type: [placeSchema],
    required: true,
    castNonArrays: false, // Exige un tableau et désactive la conversion automatique d’une balade isolée.
    validate: {
      // Exige trois balades renseignées. Le planificateur choisit la balade à l’indice de la proposition.
      validator: places => places.length === 3 && places.every(Boolean),
      message: "Une ville doit proposer trois balades.",
    },
  },
}, { timestamps: true }); // Mongoose gère les dates de création (createdAt) et de modification (updatedAt).

// Le modèle expose les méthodes find() et findOne() utilisées dans services/catalog.js.
export const City = model("City", citySchema);
