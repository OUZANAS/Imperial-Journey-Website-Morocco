import { model, Schema } from "mongoose";
import { citySlug, placeSchema, text } from "./fields.js";

// La durée totale et les deux bornes de chaque étape utilisent la même plage de jours entiers.
const day = { type: Number, required: true, min: 1, max: 30, validate: Number.isInteger };
// Ces versions indiquent quelles données et quelles règles ont produit le voyage enregistré.
const version = { type: Number, required: true, default: 1, min: 1, validate: Number.isSafeInteger };

// Une étape décrit les jours passés dans une ville, premier et dernier jours inclus.
const legSchema = new Schema({
  city: citySlug,
  first: day,
  last: day,
  place: { type: placeSchema, required: true }, // Copie la balade choisie avec son nom et sa description.
}, { _id: false });

const journeySchema = new Schema({
  ownerDigest: {
    type: String,
    required: true,
    match: /^[a-f0-9]{64}$/, // Format hexadécimal de l’empreinte SHA-256 du jeton.
    immutable: true, // Une modification du parcours conserve son propriétaire.
    unique: true, // L’index limite chaque empreinte à un seul voyage.
    select: false, // Permet de filtrer par empreinte tout en l’excluant des résultats par défaut.
  },
  // Choix du visiteur, dans l'ordre d'origine du lien partagé.
  start: citySlug,
  days: day,
  // Un tableau vide autorise le choix automatique des étapes, sauf si stay impose une seule ville.
  stops: { type: [citySlug], required: true, default: [], castNonArrays: false },
  stay: { type: Boolean, required: true, default: false },
  // L’indice permet au frontend de rouvrir la proposition que le visiteur avait sélectionnée.
  selectedOption: { type: Number, required: true, enum: [0, 1, 2] },
  // Copie de la proposition choisie, indépendante des futures modifications du guide.
  title: text,
  // Le planificateur arrondit la distance totale en kilomètres après avoir additionné les trajets.
  distance: { type: Number, required: true, min: 0, validate: Number.isSafeInteger },
  // legs décrit l’ordre de visite calculé. Il peut différer de l’ordre des villes demandées dans stops.
  legs: { type: [legSchema], required: true, castNonArrays: false },
  catalogVersion: version,
  plannerVersion: version,
  // expires: 0 crée un index TTL. MongoDB peut supprimer le document dès la date expiresAt.
  expiresAt: { type: Date, expires: 0 },
}, {
  timestamps: true,
  versionKey: "revision", // Remplace le nom de version interne __v. Le service l’utilise pour construire l’ETag.
  // save() vérifie que la révision lue est encore actuelle avant d’enregistrer une modification.
  optimisticConcurrency: true,
  toJSON: {
    // Retire les identifiants internes de la réponse JSON sans modifier le document en base.
    transform(_doc, result) {
      delete result._id;
      // Un document qui vient d’être créé peut encore contenir l’empreinte malgré select: false.
      delete result.ownerDigest;
    },
  },
});

// Avant la validation des champs, vérifie que le parcours calculé respecte les choix du visiteur.
journeySchema.pre("validate", function () {
  // Mongoose associe this au document en cours de validation grâce à la fonction classique.
  const { start, days, stops, stay, legs, distance } = this;
  if (!stops || !legs) return; // Les champs obligatoires ont leurs propres validateurs.

  // Un doublon réduit la taille du Set. Le départ doit lui aussi compter pour une journée au minimum.
  const requested = new Set([start, ...stops]);
  if (requested.size !== stops.length + 1 || stops.length >= days || (stay && stops.length)) {
    // Enregistre l’erreur sur stops et poursuit les contrôles pour pouvoir signaler plusieurs problèmes.
    this.invalidate("stops", "Les étapes choisies ne sont pas compatibles avec le séjour.");
  }

  // Le retour immédiat évite de lire leg.city sur une étape manquante.
  if (!legs.length || legs.some(leg => !leg)) {
    return this.invalidate("legs", "Le voyage doit contenir des étapes complètes.");
  }

  // map() extrait les villes des étapes. Le Set indique combien de villes distinctes le parcours contient.
  const route = new Set(legs.map(leg => leg.city));
  // Le départ reste fixe, chaque ville apparaît une seule fois et stay limite le parcours à une étape.
  if (legs[0].city !== start || route.size !== legs.length || (stay && legs.length !== 1)) {
    this.invalidate("legs", "Le trajet doit respecter le départ et ne pas répéter de ville.");
  }
  // En mode manuel, le planificateur peut réordonner les villes mais doit conserver la sélection exacte.
  // La taille détecte une ville en trop et some() repère une destination demandée qui manque au trajet.
  if (stops.length && (route.size !== requested.size || stops.some(city => !route.has(city)))) {
    this.invalidate("legs", "Le trajet doit inclure exactement les villes demandées.");
  }
  // Les deux conditions doivent avoir la même valeur. Une seule ville implique zéro kilomètre et inversement.
  if ((legs.length === 1) !== (distance === 0)) {
    this.invalidate("distance", "Seul un séjour dans une ville a une distance nulle.");
  }

  // Chaque étape commence le lendemain de la précédente pour éviter les jours manquants ou comptés deux fois.
  let nextDay = 1;
  for (const leg of legs) {
    // Refuse aussi une étape dont le dernier jour précède le premier.
    if (leg.first !== nextDay || leg.last < leg.first) {
      return this.invalidate("legs", "Les jours des étapes doivent se suivre sans interruption.");
    }
    nextDay = leg.last + 1; // Après une étape couvrant les jours 1 et 2, la suivante doit commencer au jour 3.
  }
  // Pour six jours de voyage, le compteur doit atteindre 7 à la sortie de la boucle.
  if (nextDay !== days + 1) {
    this.invalidate("legs", "Le programme doit couvrir toute la durée du voyage.");
  }
});

export const Journey = model("Journey", journeySchema);
