import { useState } from "react";

// Le parent choisit la manche et reçoit la victoire ; chaque jeu possède son propre état.
type GameProps = { round: number; onFinish: () => void };
const positions = ["haut gauche", "haut droite", "bas gauche", "bas droite"];
const corners = ["bas droite", "bas gauche", "haut gauche", "haut droite"];

/** Vérifie que les quatre carreaux de Fès orientent leur motif vers le centre de la rosace. */
export function TileStudio({ round, onFinish }: GameProps) {
  // Les cases sont lues ligne par ligne. Chaque entier indique un nombre de quarts de tour.
  const target = [0, 1, 3, 2];
  // L’initialisation différée calcule les orientations une seule fois par montage. Le modulo ramène 4 à 0.
  const [tiles, setTiles] = useState(() => [1, 3, 0, 1].map(angle => (angle + round) % 4));
  // Le score est déduit du plateau pour rester à jour après chaque rotation.
  const count = tiles.filter((angle, i) => angle === target[i]).length;
  // Construire le prochain plateau avant de tester sa victoire : tiles décrit encore le rendu précédent.
  function rotate(index: number) {
    // Seul le carreau cliqué avance d’un quart de tour. map produit un nouveau plateau.
    const next = tiles.map((angle, i) => i === index ? (angle + 1) % 4 : angle);
    setTiles(next);
    // La victoire demande que les quatre angles correspondent à leur cible au même moment.
    if (next.every((angle, i) => angle === target[i])) onFinish();
  }
  return <>
    <h3>Tournez les carreaux</h3>
    <div className="tile-board" role="group" aria-label="Rosace à assembler">
      {tiles.map((angle, i) => <button key={i} type="button" disabled={count === 4} onClick={() => rotate(i)}
        aria-label={`Carreau ${positions[i]}, pointe en ${corners[angle]}. Tourner d’un quart de tour.`}>
        <span style={{ transform: `rotate(${angle * 90}deg)` }} />
      </button>)}
    </div>
    <p className="workshop-status" role="status">{count === 4 ? "Rosace complète ! Les quatre arcs se rejoignent." : `${count} / 4 carreaux orientés vers le centre.`}</p>
  </>;
}

/** Permet de reconstituer la porte de Meknès en échangeant les fragments deux par deux. */
export function GatePuzzle({ round, onFinish }: GameProps) {
  // Ces permutations contiennent chacune les quatre pièces une fois. Rejouer sélectionne la suivante.
  const layouts = [[2, 0, 3, 1], [1, 3, 0, 2], [3, 2, 1, 0]];
  const [pieces, setPieces] = useState(layouts[round % layouts.length]);
  const [selected, setSelected] = useState<number | null>(null);
  // L’indice indique la case visible et la valeur indique le fragment d’origine. Ils coïncident si la pièce est bien placée.
  const count = pieces.filter((piece, i) => piece === i).length;
  // Le premier clic mémorise une case. Le second échange deux valeurs dans une copie et annule la sélection.
  function choose(index: number) {
    if (selected === null) { setSelected(index); return; }
    setSelected(null);
    const next = [...pieces];
    // L’affectation déstructurée échange les deux pièces sans perdre la première valeur.
    [next[selected], next[index]] = [next[index], next[selected]];
    setPieces(next);
    if (next.every((piece, i) => piece === i)) onFinish();
  }
  return <>
    <h3>Reconstituez la porte</h3>
    <div className="gate-board" role="group" aria-label="Quatre fragments à échanger">
      {/* Le reste et le quotient de la division par deux choisissent le cadrage horizontal et vertical du fragment. */}
      {pieces.map((piece, i) => <button key={i} type="button" disabled={count === 4} aria-pressed={selected === i}
        aria-label={`Case ${positions[i]}, fragment du modèle en ${positions[piece]}`}
        style={{ backgroundPosition: `${piece % 2 * 100}% ${Math.floor(piece / 2) * 100}%` }}
        onClick={() => choose(i)}>{selected === i && <span>Choisi</span>}</button>)}
    </div>
    <p className="workshop-status" role="status">{count === 4 ? "Porte reconstituée ! La façade est complète." : selected !== null ? "Fragment choisi. Touchez un second fragment pour les échanger." : `${count} / 4 fragments à leur place.`}</p>
  </>;
}

const letters = [
  { glyph: "ب", name: "Bā’" }, { glyph: "ط", name: "Ṭā’" }, { glyph: "ا", name: "Alif" },
  { glyph: "ر", name: "Rā’" }, { glyph: "ل", name: "Lām" },
];
// Les six lettres de ce modèle occupent chacune une unité UTF-16 ; word.length donne ici la prochaine position.
const rabat = "الرباط";

/** Vérifie la prochaine lettre du nom arabe de Rabat et conserve les lettres déjà correctes. */
export function LetterStudio({ onFinish }: GameProps) {
  const [word, setWord] = useState("");
  const [feedback, setFeedback] = useState("Commencez par la lettre la plus à droite.");
  // Une erreur modifie uniquement le retour au joueur. Le mot reste un préfixe valide du modèle.
  function choose(letter: typeof letters[number]) {
    if (letter.glyph !== rabat[word.length]) {
      setFeedback(`${letter.name} ? Regardez la lettre ${word.length + 1} du modèle et réessayez.`);
      return;
    }
    // La concaténation suit l’ordre de lecture du mot. Le navigateur gère l’affichage de droite à gauche avec dir=rtl.
    const next = word + letter.glyph;
    setWord(next);
    setFeedback(next === rabat ? "Vous avez écrit Rabat en arabe !" : `${letter.name} est en place. ${next.length} lettres sur 6.`);
    if (next === rabat) onFinish();
  }
  return <>
    <h3>Composez le nom de la ville</h3>
    <div className="letter-desk"><div><small>Modèle</small><b lang="ar" dir="rtl">{rabat}</b></div>
      <div><small>Votre inscription</small><b lang="ar" dir="rtl" aria-label={word || "Inscription vide"}>{word || "…"}</b></div></div>
    <div className="letter-options">{letters.map(letter => <button type="button" key={letter.glyph} disabled={word === rabat} onClick={() => choose(letter)}>
      <b lang="ar">{letter.glyph}</b><small>{letter.name}</small>
    </button>)}</div>
    <p className="workshop-status" role="status">{feedback}</p>
  </>;
}

// La position dans ce tableau code la tête, le cœur ou le fond ; chaque couche propose deux notes.
const layers = [
  { name: "Tête", question: "Quelle première impression ?", notes: [["Bergamote", "vive et zestée"], ["Menthe", "verte et fraîche"]] },
  { name: "Cœur", question: "Quel bouquet au cœur ?", notes: [["Rose", "ronde et florale"], ["Jasmin", "intense et enveloppant"]] },
  { name: "Fond", question: "Quel sillage laisser ?", notes: [["Bois de santal", "doux et boisé"], ["Vanille", "chaude et gourmande"]] },
];

/** Assemble un parfum à Marrakech avec une note de tête, une note de cœur et une note de fond. */
export function PerfumeStudio({ onFinish }: GameProps) {
  // null indique une couche vide ; zéro est l’index valide de sa première note.
  const [notes, setNotes] = useState<(number | null)[]>([null, null, null]);
  const [step, setStep] = useState(0);
  const [bottled, setBottled] = useState(false);
  const layer = layers[step];
  // Le test explicite contre null compte aussi la première note, dont l’indice vaut zéro.
  const count = notes.filter(note => note !== null).length;
  // Changer une couche conserve les deux autres. Math.min borne l’étape à la dernière couche.
  function choose(index: number) {
    // map remplace uniquement la note de la couche active pour permettre les retouches.
    setNotes(notes.map((old, i) => i === step ? index : old));
    setStep(Math.min(step + 1, layers.length - 1));
  }
  return <>
    <h3>{bottled ? "Votre accord parfumé" : "Composez votre accord"}</h3>
    <div className="perfume-layers" aria-label="Notes de votre accord">
      {/* Débloque les couches dans l’ordre et fige les choix lorsque le parfum est mis en flacon. */}
      {layers.map((item, i) => <button key={item.name} type="button" aria-pressed={step === i} disabled={bottled || (i > 0 && notes[i - 1] === null)}
        onClick={() => setStep(i)}><small>{item.name}</small><strong>{notes[i] === null ? "À choisir" : item.notes[notes[i]][0]}</strong></button>)}
    </div>
    {!bottled && <>
      <h4>{layer.question}</h4>
      <div className="perfume-options">{layer.notes.map(([name, profile], index) => <button type="button" key={name} aria-pressed={notes[step] === index} onClick={() => choose(index)}>
        <strong>{name}</strong><span>{profile}</span>
      </button>)}</div>
      {/* La validation devient possible dès que chaque couche a une note, quelle que soit la combinaison choisie. */}
      {count === 3 && <button className="site-action" type="button" onClick={() => { setBottled(true); onFinish(); }}>Mettre en flacon</button>}
    </>}
    <p className="workshop-status" role="status">{bottled
      ? `Une ouverture ${layers[0].notes[notes[0]!][1]}, un cœur ${layers[1].notes[notes[1]!][0].toLocaleLowerCase("fr")} et un fond ${layers[2].notes[notes[2]!][0].toLocaleLowerCase("fr")}.`
      : count === 3 ? "Votre accord est prêt. Vous pouvez retoucher une note ou mettre en flacon." : `${count} / 3 notes choisies. À vous de choisir la note de ${layer.name.toLocaleLowerCase("fr")}.`}</p>
  </>;
}
