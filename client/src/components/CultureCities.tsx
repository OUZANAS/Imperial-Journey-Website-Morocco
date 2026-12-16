import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import ArticleImage from "./ArticleImage";
import type { City } from "./cityStories";
import { useCatalog } from "@/hooks/useCatalog";

// Un angle de visite par dossier, pour que chaque guide soit accessible depuis les trois thèmes.
// Le contrôle satisfies exige une accroche par ville et un titre pour chacun des thèmes.
const themes = {
  arts: {
    heading: "Les gestes et les matières",
    fes: "Suivez les motifs de zellige, des ateliers de céramique aux médersas.",
    meknes: "Comparez la marqueterie du bois et les fines incrustations du damasquinage.",
    rabat: "Cherchez les lignes de la calligraphie sur les anciennes portes des Oudayas.",
    marrakech: "Passez des tapis du souk aux galeries d’art contemporain.",
    chefchaouen: "Composez un nuancier à partir des façades peintes de la médina.",
    tanger: "Croquez les contours de la baie depuis les hauteurs de la kasbah.",
    casablanca: "Repérez les éventails et les motifs Art déco sur les balcons du centre.",
    essaouira: "Observez le veinage du thuya dans les objets sculptés des ateliers.",
  },
  music: {
    heading: "À l’écoute des villes",
    fes: "Explorez la musique andalouse et les traditions soufies du Festival des musiques sacrées.",
    meknes: "Découvrez le melhoun, une poésie chantée, et les rythmes de la hadra.",
    rabat: "Retrouvez les scènes contemporaines et les artistes du festival Mawazine.",
    marrakech: "Écoutez les musiciens de la place Jemaa el-Fna en fin de journée.",
    chefchaouen: "Suivez le son de la source de Ras el-Ma et ses échos dans les ruelles.",
    tanger: "Écoutez les sons de la baie se mêler aux voix du Grand Socco.",
    casablanca: "Explorez la scène urbaine de Casa, entre rap et musiques actuelles.",
    essaouira: "Identifiez la pulsation des qraqeb dans un morceau de musique gnaoua.",
  },
  cinema: {
    heading: "Le Maroc à l’écran",
    fes: "Retrouvez les ruelles de la médina, décor de récits historiques et de drames sociaux.",
    meknes: "Imaginez un plan large devant l’architecture monumentale de Bab Mansour.",
    rabat: "Découvrez la capitale qui accueille le Centre cinématographique marocain.",
    marrakech: "Faites étape dans la ville du Festival international du film.",
    chefchaouen: "Travaillez la couleur en cadrant une scène dans les escaliers bleus.",
    tanger: "Faites un détour par la Cinémathèque de Tanger sur le Grand Socco.",
    casablanca: "Levez les yeux sur la façade Art déco du cinéma Rialto.",
    essaouira: "Imaginez un travelling le long des remparts de Mogador face à la mer.",
  },
} satisfies Record<string, Record<City | "heading", string>>;

export default function CultureCities({ theme }: { theme: keyof typeof themes }) {
  const { cityIds, cityStories } = useCatalog();
  // Le dossier choisit les textes, tandis que le catalogue fournit les noms, les photos et l’ordre des villes.
  const entry = themes[theme];
  return <section className="shell discover">
    <div className="eyebrow">Huit escales</div>
    <h2>{entry.heading}</h2>
    {/* Un même guide reste accessible depuis Arts, Musique et Cinéma avec une description propre au thème. */}
    <div className="destinations">
      {cityIds.map(id => <article key={id}>
        <Link className="culture-city" to={"/" + id}>
          <ArticleImage src={"/photos/" + cityStories[id].photo + ".jpg"} alt="" />
          <h3>{cityStories[id].name} <ArrowUpRight size={18} /></h3>
          <p>{entry[id]}</p>
        </Link>
      </article>)}
    </div>
  </section>;
}
