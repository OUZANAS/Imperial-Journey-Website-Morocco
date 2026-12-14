import { useEffect, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Check, Circle, Diamond, Fan, TowerControl, Mountain, Play, Sailboat, Shell, Sun, Waves } from "lucide-react";

type GameProps = { round: number; onFinish: () => void };

// Le numéro de manche change la disposition, jamais la progression attendue.
const blues = ["#d2f2ff", "#8ccff9", "#358bd7", "#1952ae", "#142964"];
export function Blues({ round, onFinish }: GameProps) {
  const [step, setStep] = useState(0);
  const [miss, setMiss] = useState(false);
  const order = round % 2 ? [1, 4, 0, 3, 2] : [3, 0, 2, 4, 1];
  function choose(i: number) {
    setMiss(i !== step);
    if (i !== step) return;
    setStep(step + 1);
    if (step === 4) onFinish();
  }
  return <>
    <h3>Du ciel à la nuit</h3>
    <div className="blue-ramp">{blues.map((color, i) =>
      <span key={color} style={{ background: i < step ? color : undefined }}>{i >= step && i + 1}</span>)}</div>
    <div className="swatches">{order.map(i =>
      <button key={i} style={{ background: blues[i] }} disabled={i < step}
        aria-label={["Brume très claire", "Ciel clair", "Azur moyen", "Cobalt foncé", "Nuit très sombre"][i]} onClick={() => choose(i)}>
        {i < step && <Check />}
      </button>)}</div>
    <p className="workshop-status" role="status">{step === 5 ? "Vos cinq bleus sont en harmonie !" :
      miss ? "Il reste un bleu plus clair. Essayez encore." : step + " / 5 · Touchez le bleu le plus clair restant."}</p>
  </>;
}

const motifs = [Fan, Sun, Diamond, Shell];
const names = ["Éventail", "Soleil", "Losange", "Coquille"];
export function Pairs({ round, onFinish }: GameProps) {
  const cards = round % 2 ? [1, 0, 2, 3, 0, 2, 3, 1] : [0, 1, 2, 0, 3, 2, 1, 3];
  const [turned, setTurned] = useState<number[]>([]);
  const [found, setFound] = useState<number[]>([]);
  // Une mauvaise paire reste visible un instant. Annuler le délai si le joueur recommence.
  useEffect(() => {
    if (turned.length < 2) return;
    const timer = window.setTimeout(() => setTurned([]), 1100);
    return () => window.clearTimeout(timer);
  }, [turned]);
  function flip(i: number) {
    if (turned.length === 1 && cards[i] === cards[turned[0]]) {
      setFound([...found, cards[i]]);
      setTurned([]);
      if (found.length === 3) onFinish();
    } else setTurned([...turned, i]);
  }
  return <>
    <h3>Les paires Art déco</h3>
    <div className="pairs">{cards.map((id, i) => {
      const Icon = motifs[id];
      const seen = found.includes(id) || turned.includes(i);
      return <button key={i} aria-label={"Carte " + (i + 1) + (seen ? " · " + names[id] : "")}
        data-seen={seen} disabled={seen || turned.length === 2} onClick={() => flip(i)}>
        {seen ? <Icon /> : i + 1}
      </button>;
    })}</div>
    <p className="workshop-status" role="status">{turned.length === 2 ? "Deux motifs différents, retenez leurs places." :
      found.length + " / 4 paires retrouvées."}</p>
  </>;
}

const directions = [
  { dx: 0, dy: -1, name: "Haut", Icon: ArrowUp, key: "ArrowUp" },
  { dx: -1, dy: 0, name: "Gauche", Icon: ArrowLeft, key: "ArrowLeft" },
  { dx: 0, dy: 1, name: "Bas", Icon: ArrowDown, key: "ArrowDown" },
  { dx: 1, dy: 0, name: "Droite", Icon: ArrowRight, key: "ArrowRight" },
];

export function Strait({ round, onFinish }: GameProps) {
  const rocks = round % 2 ? [2, 4, 10, 11, 14] : [1, 5, 8, 11, 14];
  const [pos, setPos] = useState(12);
  const [note, setNote] = useState("Cap sur le phare en haut à droite.");
  // Vérifier les deux axes avant la conversion en indice pour éviter de traverser une bordure.
  function move({ dx, dy }: typeof directions[number]) {
    if (pos === 3) return;
    const x = pos % 4 + dx, y = Math.floor(pos / 4) + dy;
    const next = y * 4 + x;
    if (x < 0 || x > 3 || y < 0 || y > 3 || rocks.includes(next)) {
      setNote("Passage bloqué, changez de direction.");
      return;
    }
    setPos(next);
    setNote(next === 3 ? "Vous avez rejoint le cap Spartel !" : "Ligne " + (y + 1) + ", colonne " + (x + 1) + ".");
    if (next === 3) onFinish();
  }
  return <>
    <h3>Rejoignez le phare</h3>
    <div className="sea">{Array.from({ length: 16 }, (_, i) =>
      <span key={i}>{pos === i ? <Sailboat aria-label="Voilier" /> : i === 3 ? <TowerControl aria-label="Phare" /> :
        rocks.includes(i) ? <Mountain aria-label="Rocher" /> : <Waves aria-label="Mer" />}</span>)}</div>
    <div className="directions" onKeyDown={e => {
      const d = directions.find(item => item.key === e.key);
      if (d) { e.preventDefault(); move(d); }
    }}>
      {directions.map(d => <button key={d.key} disabled={pos === 3} aria-label={d.name} onClick={() => move(d)}><d.Icon /></button>)}
    </div>
    <p className="workshop-status" role="status">{note}</p>
  </>;
}

// Les pulsations sont visuelles. Le joueur peut revoir la phrase sans limite et répondre sans chronomètre.
const beats = [Circle, Waves, Sun];
export function Rhythm({ round, onFinish }: GameProps) {
  const pattern = round % 2 ? [2, 1, 0, 2, 1] : [0, 2, 1, 0, 1];
  const [cursor, setCursor] = useState(-1);
  const [step, setStep] = useState(0);
  const [miss, setMiss] = useState(false);
  const watching = cursor >= 0 && cursor < pattern.length;
  useEffect(() => {
    if (!watching) return;
    const timer = window.setTimeout(() => setCursor(cursor + 1), 850);
    return () => window.clearTimeout(timer);
  }, [cursor, watching]);
  function tap(beat: number) {
    setMiss(pattern[step] !== beat);
    if (pattern[step] !== beat) { setStep(0); return; }
    setStep(step + 1);
    if (step + 1 === pattern.length) onFinish();
  }
  return <>
    <h3>Écho du port</h3>
    <button className="show-beats" disabled={watching || step === 5} onClick={() => { setStep(0); setMiss(false); setCursor(0); }}>
      <Play size={16} />{cursor < 0 ? "Voir le rythme" : "Revoir le rythme"}
    </button>
    <div className="beats">{beats.map((Icon, i) =>
      <button key={i} disabled={cursor < 5 || step === 5} data-lit={watching && pattern[cursor] === i} onClick={() => tap(i)}>
        <Icon />{i + 1}
      </button>)}</div>
    <p className="workshop-status" role="status">{watching ? "Observez · " + (pattern[cursor] + 1) :
      cursor < 0 ? "Lancez la séquence et mémorisez les cinq temps." : miss ? "Réessayez depuis le premier temps." :
      step === 5 ? "Bien joué, vous avez le rythme !" : step + " / 5 · À vous de reproduire la séquence."}</p>
  </>;
}
