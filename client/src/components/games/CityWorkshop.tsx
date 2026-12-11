import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, RotateCcw } from "lucide-react";
import ArticleImage from "../ArticleImage";
import { cities } from "../navigation";
import { GatePuzzle, LetterStudio, PerfumeStudio, TileStudio } from "./Workshops";
import "./workshops.css";

// Chaque clé de ville réunit la consigne, le jeu à rendre, son indice et la leçon de fin.
const workshops = {
  fes: { title: "La rosace de Fès", photo: "zellige", caption: "Zellige de la médersa Ben Youssef, à Marrakech", instruction: "Tournez les quatre carreaux pour réunir leurs arcs au centre et former une rosace.", hint: "Sur chaque carreau, la petite pointe dorée doit se trouver au coin le plus proche du centre.", lesson: "Un seul motif répété par quarts de tour suffit à créer une composition à symétrie de rotation.", Game: TileStudio },
  meknes: { title: "Les fragments de Bab Mansour", photo: "meknes", caption: "La porte Bab Mansour à Meknès", instruction: "Observez la photo, puis choisissez deux fragments pour échanger leurs places et reconstituer la façade.", hint: "Cherchez le ciel sur les deux fragments du haut. Alignez ensuite le passage central et les colonnes de part et d’autre.", lesson: "L’axe du grand passage et la ligne du sol aident à lire l’organisation de la façade de Bab Mansour.", Game: GatePuzzle },
  rabat: { title: "Rabat, lettre à lettre", photo: "calligraphy", caption: "Détail d’une inscription calligraphiée", instruction: "Composez الرباط, le nom arabe de Rabat. Partez de la droite du modèle et choisissez les lettres dans leur ordre de lecture.", hint: "Les six lettres sont alif, lām, rā’, bā’, alif et ṭā’. Le même bouton alif sert deux fois.", lesson: "Les lettres arabes se lisent de droite à gauche. Certaines changent de forme quand elles se lient à leurs voisines.", Game: LetterStudio },
  marrakech: { title: "Le parfum du souk", photo: "rose", caption: "Flacons et aspersoir pour l’eau de rose", instruction: "Créez un accord en trois notes. Choisissez ce que l’on découvre en premier, ce qui donne son caractère au parfum, puis ce qui reste.", hint: "La tête donne la première impression, le cœur développe le bouquet et le fond prolonge le sillage. Essayez les associations qui vous plaisent.", lesson: "La pyramide olfactive décrit l’évolution d’un parfum au fil du temps. Votre accord peut changer de caractère en remplaçant une seule note.", Game: PerfumeStudio },
};

export type WorkshopCity = keyof typeof workshops;

export default function CityWorkshop({ city }: { city: WorkshopCity }) {
  // round sert de clé React : son changement remonte le jeu et réinitialise ses états locaux.
  const [round, setRound] = useState(0);
  const [complete, setComplete] = useState(false);
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const playArea = useRef<HTMLDivElement>(null);
  // Après le rendu, annoncer la conclusion par le focus, ou replacer le clavier sur la zone de jeu au redémarrage.
  useEffect(() => {
    if (complete) resultHeading.current?.focus();
    else if (round > 0) playArea.current?.focus();
  }, [complete, round]);
  const { title, photo, caption, instruction, hint, lesson, Game } = workshops[city];
  const index = cities.findIndex(entry => entry.accent === city);
  const next = cities[index + 1];
  return (
    <section id="atelier" tabIndex={-1} className={`workshop city-${city}`} aria-labelledby="atelier-title">
      <div className="editorial-wrap workshop-layout">
        <header className="workshop-intro">
          <p className="editorial-label">Atelier de {cities[index].label}</p>
          <h2 id="atelier-title">{title}</h2>
          <p>{instruction}</p>
          <figure>
            <ArticleImage src={`/photos/${photo}.jpg`} alt={city === "meknes" ? "Modèle de la porte avec son passage central, sa partie supérieure et le sol au premier plan" : ""} />
            <figcaption>{caption}</figcaption>
          </figure>
        </header>
        <div className="workshop-panel" ref={playArea} tabIndex={-1} role="group" aria-label={title}>
          <Game key={round} round={round} onFinish={() => setComplete(true)} />
          {complete && (
            <div className="workshop-result">
              <h3 ref={resultHeading} tabIndex={-1}>À retenir</h3><p>{lesson}</p>
              <Link className="site-action" to={next ? `${next.to}#atelier` : "/circuit"}>
                {next ? `Atelier suivant · ${next.label}` : "Revoir le circuit"} <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          )}
          <div className="workshop-tools">
            <details key={round}><summary>Voir un indice</summary><p>{hint}</p></details>
            <button type="button" onClick={() => { setComplete(false); setRound(n => n + 1); }}>
              <RotateCcw size={15} aria-hidden="true" /> {complete ? "Rejouer" : "Recommencer"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
