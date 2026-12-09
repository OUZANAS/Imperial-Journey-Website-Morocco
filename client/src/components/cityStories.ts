const photo = (slug: string, file: string, caption: string) => ({
  src: `/villes/${slug}.jpg`,
  credit: `https://commons.wikimedia.org/wiki/File:${file}`,
  caption,
});

export const cityStories = {
  fes: {
    name: "Fès", heading: "La cité du savoir",
    intro: "Les ruelles de Fès el-Bali relient médersas, tanneries et ateliers où se transmettent les savoir-faire de la ville.",
    reason: "Parcourir la médina et découvrir les métiers du cuir et du zellige.",
    image: photo("fes", "Panoramic_view_of_the_Medina_of_Fes.jpg", "Médina de Fès · Mustang Joe · CC0"),
  },
  meknes: {
    name: "Meknès", heading: "La ville des palais",
    intro: "De Bab Mansour aux greniers royaux, les portes et les palais racontent l’ambition de la ville impériale de Moulay Ismaïl.",
    reason: "Lire l’histoire de Moulay Ismaïl dans ses portes monumentales.",
    image: photo("meknes", "Bab_El_Mansour_Gate_Meknes_Morocco_165429_(49683081242).jpg", "Bab Mansour · bobistraveling · CC BY 2.0"),
  },
  rabat: {
    name: "Rabat", heading: "Une capitale sur l’Atlantique",
    intro: "Entre la kasbah des Oudayas et les lieux d’art contemporain, Rabat fait dialoguer patrimoine, cinéma et création.",
    reason: "Passer de la kasbah des Oudayas aux scènes de la capitale.",
    image: photo("rabat", "Kasbah_des_Oudayas_01.jpg", "Kasbah des Oudayas · Shimi Yosr · CC BY-SA 4.0"),
  },
  marrakech: {
    name: "Marrakech", heading: "Au rythme de la ville rouge",
    intro: "De Jemaa el-Fna aux ateliers de la médina, Marrakech se découvre par ses spectacles, ses marchés et son artisanat.",
    reason: "Découvrir les arts vivants autour de Jemaa el-Fna.",
    image: photo("marrakech", "Jemaa_el-Fna_Square_is_one_of_the_main_cultural_spaces_in_Marrakech.jpg", "Jemaa el-Fna · Houssain tork · CC BY-SA 4.0"),
  },
};
