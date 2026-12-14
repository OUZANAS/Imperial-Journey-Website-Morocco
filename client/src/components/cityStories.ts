// Les cartes, le carnet et le calcul des trajets utilisent les mêmes identifiants.
// Chaque ville propose trois points de départ pour une balade, même pour un séjour d’un jour.
export const cityStories = {
  marrakech: {
    name: "Marrakech", arabic: "مراكش", heading: "La ville rouge", region: "Aux portes de l’Atlas",
    lat: 31.63, lon: -7.99, color: "#a33e26", photo: "marrakech", game: "Parfumerie",
    intro: "À l’ombre des souks, suivez les parfums de rose et de cèdre. Au coucher du soleil, les voix des conteurs prennent le relais sur la place Jemaa el-Fna.",
    video: "UNRH5JpAg-Q", film: "Douze découvertes à Marrakech · Français",
    places: [
      ["Jemaa el-Fna", "Revenez à la tombée du jour pour voir la place se transformer au fil des spectacles."],
      ["Souk Semmarine", "Passez sous les treilles et repérez les échoppes de tissus entre les étals d’épices."],
      ["Jardins de la Koutoubia", "Retrouvez le minaret entre les palmiers pour une pause à l’écart de la place."],
    ],
  },
  chefchaouen: {
    name: "Chefchaouen", arabic: "شفشاون", heading: "Les bleus du Rif", region: "Montagnes du Rif",
    lat: 35.17, lon: -5.27, color: "#2057a4", photo: "chefchaouen", game: "Palette",
    intro: "Ici, la couleur suit le relief. Du bleu pâle des murs au cobalt des portes, les escaliers de la médina remontent vers les pentes du Rif.",
    video: "cnuQKcvmQws", film: "Promenade dans la ville bleue · Anglais",
    places: [
      ["Place Outa el Hammam", "Observez le contraste entre la terre ocre de la kasbah et les murs bleus de la médina."],
      ["Ruelles de la médina", "Cherchez les dégradés de bleu sur les marches et les portes. Demandez avant de photographier une habitation."],
      ["Ras el-Ma", "Longez les ruelles vers la source pour retrouver la fraîcheur de l’eau à la sortie de la médina."],
    ],
  },
  fes: {
    name: "Fès", arabic: "فاس", heading: "La cité des artisans", region: "Vallée du Sebou",
    lat: 34.04, lon: -5, color: "#256049", photo: "fes", game: "Zellige",
    intro: "Un coup de marteau sur le cuivre, une mosaïque derrière une porte. Les métiers de Fès el-Bali se découvrent au détour de chaque ruelle.",
    video: "BoJiQzewzCg", film: "Dans le dédale de Fès el-Bali · Anglais",
    places: [
      ["Bab Boujloud", "Passez sous la porte et retournez-vous pour comparer ses deux faces de céramique."],
      ["Place Seffarine", "Suivez le son des marteaux jusqu’aux ateliers où les artisans façonnent le métal."],
      ["Tannerie Chouara", "Depuis une terrasse, repérez les cuves de teinture et les peaux mises à sécher."],
    ],
  },
  essaouira: {
    name: "Essaouira", arabic: "الصويرة", heading: "Au rythme des alizés", region: "Côte atlantique",
    lat: 31.51, lon: -9.77, color: "#086d77", photo: "port-essaouira", game: "Rythme",
    intro: "Le matin, les barques bleues se serrent dans le port. Entre les remparts, le vent porte le son métallique des qraqeb et les basses du guembri.",
    video: "HyGRkrDOsTQ", film: "Une journée à Essaouira · Espagnol",
    places: [
      ["Port de pêche", "Regardez le retour des barques depuis le quai en laissant le passage aux pêcheurs."],
      ["Médina de Mogador", "Repérez le bois de thuya dans les ateliers et écoutez les disques de musique gnaoua chez les disquaires."],
      ["Skala du port", "Suivez la ligne des remparts pour cadrer les façades blanches entre le ciel et l’océan."],
    ],
  },
  tanger: {
    name: "Tanger", arabic: "طنجة", heading: "Sur le détroit", region: "Détroit de Gibraltar",
    lat: 35.78, lon: -5.81, color: "#245487", photo: "tanger", game: "Navigation",
    intro: "Des terrasses de la kasbah, on suit le passage des navires. Plus à l’ouest, le phare du cap Spartel domine l’entrée du détroit.",
    video: "KIbobFmx-Bo", film: "Dix haltes à Tanger · Espagnol",
    places: [
      ["Grand Socco", "Commencez sur la place puis passez de la ville moderne aux premières échoppes de la médina."],
      ["Kasbah de Tanger", "Remontez les ruelles vers les remparts pour voir la baie depuis les hauteurs."],
      ["Cap Spartel", "Prévoyez une sortie hors du centre pour rejoindre le phare et les sentiers au-dessus de l’Atlantique."],
    ],
  },
  rabat: {
    name: "Rabat", arabic: "الرباط", heading: "La capitale des deux rives", region: "Estuaire du Bouregreg",
    lat: 34.02, lon: -6.84, color: "#38547b", photo: "rabat", game: "Calligraphie",
    intro: "Le Bouregreg file vers l’océan au pied des Oudayas. À Rabat, les inscriptions des portes et des monuments se lisent comme des pages à ciel ouvert.",
    video: "OWMBilAUfx8", film: "Des Oudayas à la tour Hassan · Balade filmée",
    places: [
      ["Kasbah des Oudayas", "Cherchez les motifs sculptés du grand portail avant de rejoindre les ruelles blanches et bleues."],
      ["Tour Hassan", "Promenez-vous entre les rangées de colonnes et comparez les décors des faces de la tour."],
      ["Quais du Bouregreg", "Observez les barques qui font la navette entre Rabat et Salé depuis la rive sud."],
    ],
  },
  casablanca: {
    name: "Casablanca", arabic: "الدار البيضاء", heading: "Lignes et lumière", region: "Plaine de la Chaouia",
    lat: 33.58, lon: -7.62, color: "#865025", photo: "mosquee", game: "Mémoire",
    intro: "Levez les yeux au-dessus des vitrines de Casa. Balcons courbes, ferronneries et frises géométriques dessinent une autre ville sur les façades Art déco.",
    video: "0wFE5W83TN0", film: "Casablanca à pied et son histoire · Anglais",
    places: [
      ["Mosquée Hassan II", "Depuis le front de mer, observez les lignes du minaret et le reflet du ciel sur les tuiles."],
      ["Boulevard Mohammed V", "Partez du Marché central et cherchez les motifs répétés des balcons et des façades Art déco."],
      ["Corniche Aïn Diab", "Rejoignez la promenade en fin de journée pour regarder les vagues se briser sur la côte."],
    ],
  },
  meknes: {
    name: "Meknès", arabic: "مكناس", heading: "La ville des grandes portes", region: "Plateau de Saïss",
    lat: 33.9, lon: -5.55, color: "#825a1b", photo: "meknes", game: "Puzzle",
    intro: "Autour de la place El Hedim, les portes racontent la ville de Moulay Ismaïl. D’un côté, la finesse des mosaïques. De l’autre, l’échelle des murailles.",
    video: "QW_wkaeO2QI", film: "Dix lieux à découvrir à Meknès · Anglais",
    places: [
      ["Bab Mansour", "Prenez du recul depuis la place pour voir la symétrie de la porte et ses bandes de zellige."],
      ["Place El Hedim", "Longez la place du côté de la médina et retrouvez les étals du marché couvert."],
      ["Bassin de l’Agdal", "Faites une pause au bord de l’eau près des grands greniers de Heri es-Souani."],
    ],
  },
} as const;

export type City = keyof typeof cityStories;
export const cityIds = Object.keys(cityStories) as City[];
export function isCity(value: unknown): value is City {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(cityStories, value);
}
