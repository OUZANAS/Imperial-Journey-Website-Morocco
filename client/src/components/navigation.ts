import { cityIds, cityStories } from "./cityStories";

// Le menu suit l’ordre d’exposition de l’accueil. Chaque voyage a son propre ordre.
export const cities = cityIds.map(accent => ({
  label: cityStories[accent].name, to: "/" + accent, detail: cityStories[accent].heading, accent,
}));

export const culture = [
  { label: "Arts et artisanat", to: "/arts", detail: "Matières, gestes et motifs" },
  { label: "Musique", to: "/music", detail: "Traditions et scènes vivantes" },
  { label: "Cinéma", to: "/cinema", detail: "Films et lieux de tournage" },
];
