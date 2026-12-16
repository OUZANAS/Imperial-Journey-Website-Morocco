import { model, Schema } from "mongoose";
import { City } from "./City.js";
import { citySlug, displayOrder, latitude, longitude, photoKey, text, visitMinutes } from "./fields.js";

const attractionSchema = new Schema({
  // Les deux slugs forment l’identifiant public du lieu. immutable garde les liens existants valides.
  citySlug: { ...citySlug, immutable: true },
  slug: { ...text, match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/, immutable: true },
  displayOrder,
  name: text,
  description: text,
  // Le contrôleur lit aussi cette liste pour valider le filtre ?category=.
  category: { ...text, enum: ["Monument", "Artisanat", "Culture", "Balade"] },
  photo: photoKey,
  lat: latitude,
  lon: longitude,
  visitMinutes,
  // Le coût est exprimé en dirhams. Zéro indique une visite gratuite, un champ absent un tarif inconnu.
  estimatedCostMAD: { type: Number, min: 0, validate: Number.isFinite },
}, { timestamps: true });

// MongoDB interdit deux slugs identiques dans une ville. Le même slug reste possible dans une autre ville.
attractionSchema.index({ citySlug: 1, slug: 1 }, { unique: true });
// populate("city") retrouve le guide dont le slug correspond au champ citySlug du lieu.
attractionSchema.virtual("city", {
  ref: City,
  localField: "citySlug", // Valeur lue dans la fiche du lieu, par exemple « fes ».
  foreignField: "slug", // Champ du guide City dans lequel Mongoose recherche cette valeur.
  justOne: true, // populate() rattache un seul guide, ou null si aucun ne correspond.
});

// Avant la validation, signale la coordonnée manquante si une seule des deux a été fournie.
attractionSchema.pre("validate", function () {
  // Les deux comparaisons donnent des résultats différents uniquement si une seule coordonnée manque.
  if ((this.lat == null) !== (this.lon == null)) {
    // invalidate() associe l’erreur au champ que le rédacteur doit compléter.
    this.invalidate(this.lat == null ? "lat" : "lon", "Renseignez la latitude et la longitude ensemble.");
  }
});

export const Attraction = model("Attraction", attractionSchema);
