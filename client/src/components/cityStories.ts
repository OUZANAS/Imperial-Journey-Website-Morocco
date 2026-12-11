/* Données éditoriales indexées par identifiant de ville, partagées par les cartes et les introductions. */
export const cityStories = {
  fes: {
    name: "Fès", heading: "La cité du savoir",
    intro: "Les ruelles de Fès el-Bali relient médersas, tanneries et ateliers où se transmettent les savoir-faire de la ville.",
    reason: "Parcourir la médina et découvrir les métiers du cuir et du zellige.",
    image: { src: "/photos/fes.jpg", caption: "Vue panoramique de Fès" },
  },
  meknes: {
    name: "Meknès", heading: "La ville des palais",
    intro: "De Bab Mansour aux greniers royaux, les portes et les palais racontent l’ambition de la ville impériale de Moulay Ismaïl.",
    reason: "Lire l’histoire de Moulay Ismaïl dans ses portes monumentales.",
    image: { src: "/photos/meknes.jpg", caption: "La porte Bab Mansour à Meknès" },
  },
  rabat: {
    name: "Rabat", heading: "Une capitale sur l’Atlantique",
    intro: "Entre la kasbah des Oudayas et les lieux d’art contemporain, Rabat fait dialoguer patrimoine, cinéma et création.",
    reason: "Passer de la kasbah des Oudayas aux scènes de la capitale.",
    image: { src: "/photos/rabat.jpg", caption: "Les remparts de la kasbah des Oudayas à Rabat" },
  },
  marrakech: {
    name: "Marrakech", heading: "Au rythme de la ville rouge",
    intro: "De Jemaa el-Fna aux ateliers de la médina, Marrakech se découvre par ses spectacles, ses marchés et son artisanat.",
    reason: "Découvrir les arts vivants autour de Jemaa el-Fna.",
    image: { src: "/photos/marrakech.jpg", caption: "La place Jemaa el-Fna à Marrakech" },
  },
};
