import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Blues, Pairs, Rhythm, Strait } from "./CityGames";
import { ArrowRight, RotateCcw, CirclePlay, X } from "lucide-react";
import ArticleImage from "../ArticleImage";
import { useCatalog } from "@/hooks/useCatalog";
import { GatePuzzle, LetterStudio, PerfumeStudio, TileStudio } from "./Workshops";
import "./workshops.css";
import "./cityGames.css";

// Chaque clé de ville réunit la consigne, le jeu à rendre, son indice et la leçon de fin.
const workshops = {
  tanger: { title: "Cap sur le détroit", photo: "baie", caption: "Le littoral de Tanger", instruction: "Guidez le voilier jusqu’au phare avec les boutons ou les flèches du clavier. Contournez les rochers.", hint: "Partez vers la droite et trouvez un passage dans les deux rangées centrales.", lesson: "Le phare du cap Spartel sert de repère aux navires à l’entrée occidentale du détroit de Gibraltar.", Game: Strait },
  chefchaouen: { title: "Les murs de Chaouen", photo: "bleu", caption: "Les nuances de bleu d’une ruelle de Chefchaouen", instruction: "Retrouvez le dégradé des façades. Touchez les cinq nuances de bleu de la plus claire à la plus sombre.", hint: "Commencez par le bleu presque blanc et terminez par le bleu nuit.", lesson: "La clarté d’une couleur varie avec la lumière. Dans les ruelles du Rif, l’ombre ajoute encore des nuances au bleu des murs.", Game: Blues },
  casablanca: { title: "Façades en miroir", photo: "casablanca", caption: "La silhouette de Casablanca", instruction: "Retournez deux cartes à la fois. Retrouvez les quatre paires de motifs inspirés des façades Art déco.", hint: "Repérez les numéros des cartes et retenez le premier emplacement de chaque motif.", lesson: "Les éventails, les rayons de soleil et les losanges font partie du vocabulaire géométrique de l’Art déco.", Game: Pairs },
  essaouira: { title: "La pulsation de Mogador", photo: "skala", caption: "La Skala du port d’Essaouira", instruction: "Observez les cinq pulsations lumineuses. Rejouez-les dans le même ordre, à votre rythme.", hint: "Retenez les numéros des touches qui s’allument. Vous pouvez revoir la séquence avant de jouer.", lesson: "Dans la musique gnaoua, les qraqeb, des castagnettes métalliques, marquent la pulsation autour du guembri.", Game: Rhythm },
  fes: { title: "La rosace de Fès", photo: "zellige", caption: "Zellige de la médersa Ben Youssef, à Marrakech", instruction: "Tournez les quatre carreaux pour réunir leurs arcs au centre et former une rosace.", hint: "Sur chaque carreau, la petite pointe dorée doit se trouver au coin le plus proche du centre.", lesson: "Un seul motif répété par quarts de tour suffit à créer une composition à symétrie de rotation.", Game: TileStudio },
  meknes: { title: "Les fragments de Bab Mansour", photo: "meknes", caption: "La porte Bab Mansour à Meknès", instruction: "Observez la photo, puis choisissez deux fragments pour échanger leurs places et reconstituer la façade.", hint: "Cherchez le ciel sur les deux fragments du haut. Alignez ensuite le passage central et les colonnes de part et d’autre.", lesson: "L’axe du grand passage et la ligne du sol aident à lire l’organisation de la façade de Bab Mansour.", Game: GatePuzzle },
  rabat: { title: "Rabat, lettre à lettre", photo: "calligraphy", caption: "Détail d’une inscription calligraphiée", instruction: "Composez الرباط, le nom arabe de Rabat. Partez de la droite du modèle et choisissez les lettres dans leur ordre de lecture.", hint: "Les six lettres sont alif, lām, rā’, bā’, alif et ṭā’. Le même bouton alif sert deux fois.", lesson: "Les lettres arabes se lisent de droite à gauche. Certaines changent de forme quand elles se lient à leurs voisines.", Game: LetterStudio },
  marrakech: { title: "Le parfum du souk", photo: "rose", caption: "Flacons et aspersoir pour l’eau de rose", instruction: "Créez un accord en trois notes. Choisissez ce que l’on découvre en premier, ce qui donne son caractère au parfum, puis ce qui reste.", hint: "La tête donne la première impression, le cœur développe le bouquet et le fond prolonge le sillage. Essayez les associations qui vous plaisent.", lesson: "La pyramide olfactive décrit l’évolution d’un parfum au fil du temps. Votre accord peut changer de caractère en remplaçant une seule note.", Game: PerfumeStudio },
};

// Les clés du tableau définissent les villes acceptées par le composant et évitent une deuxième liste à maintenir.
export type WorkshopCity = keyof typeof workshops;

/** Fournit le même cadre aux huit ateliers et laisse chaque jeu décider quand la manche est réussie. */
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
  // La propriété Game contient le composant React correspondant au slug, par exemple Strait pour Tanger.
  const { title, photo, caption, instruction, hint, lesson, Game } = workshops[city];
  const { cityStories } = useCatalog();
  const tutorial = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  return (
    <section id="atelier" tabIndex={-1} className={`workshop city-${city}`} aria-labelledby="atelier-title">
      <div className="editorial-wrap workshop-layout">
        <header className="workshop-intro">
          <p className="editorial-label">Atelier de {cityStories[city].name}</p>
          <h2 id="atelier-title">{title}</h2>
          <p>{instruction}</p>
          <button className="tutorial-link" type="button" onClick={() => {
            // Le dialogue natif garde le focus dans le tutoriel et permet de le fermer avec Échap.
            tutorial.current?.showModal();
            const clip = video.current;
            if (clip) {
              // À chaque ouverture, la démonstration reprend au début, même si la précédente a été interrompue.
              clip.currentTime = 0;
              void clip.play().catch(() => { /* Les commandes natives restent disponibles. */ });
            }
          }}><CirclePlay size={20} /> Comment jouer ?</button>
          {/* Fermer le dialogue met la vidéo en pause. Un clic dans les commandes du lecteur laisse le dialogue ouvert. */}
          <dialog ref={tutorial} aria-label="Comment jouer ?" onClose={() => video.current?.pause()}
            onClick={e => { if (e.target === e.currentTarget) tutorial.current?.close(); }}>
            <div><strong>{title}</strong><button aria-label="Fermer" onClick={() => tutorial.current?.close()}><X /></button></div>
            <video ref={video} controls playsInline muted preload="none" src={`/tutoriels/${city}.mp4`} aria-label={instruction} />
          </dialog>
          <figure>
            <ArticleImage src={`/photos/${photo}.jpg`} alt={city === "meknes" ? "Modèle de la porte avec son passage central, sa partie supérieure et le sol au premier plan" : ""} />
            <figcaption>{caption}</figcaption>
          </figure>
        </header>
        <div className="workshop-panel" ref={playArea} tabIndex={-1} role="group" aria-label={title}>
          {/* Le jeu appelle onFinish après une réussite. Le parent révèle alors la leçon et le lien vers les autres villes. */}
          <Game key={round} round={round} onFinish={() => setComplete(true)} />
          {complete && (
            <div className="workshop-result">
              <h3 ref={resultHeading} tabIndex={-1}>À retenir</h3><p>{lesson}</p>
              <Link className="site-action" to="/#villes">
                Choisir un autre jeu <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          )}
          <div className="workshop-tools">
            {/* Changer de manche referme aussi l’indice et recrée le jeu avec son état initial. */}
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
