import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { EditorialHeader } from "@/components/EditorialHeader";
import "./circuit.css";

// L’ordre du tableau est l’itinéraire proposé. Les coordonnées servent au dessin de la carte.
const presetRoute = [
  {
    id: "fes",
    name: "Fès",
    title: "La Cité du Savoir",
    coordinates: { lat: 34.0181, lng: -5.0078 },
    description: "Première étape de notre voyage impérial, Fès nous plonge dans son patrimoine riche et son artisanat ancestral.",
    highlights: ["Université Al Quaraouiyine", "Médina labyrinthique", "Tanneries traditionnelles"]
  },
  {
    id: "meknes",
    name: "Meknès",
    title: "La Ville des Palais",
    coordinates: { lat: 33.8731, lng: -5.5407 },
    description: "Deuxième ville impériale, Meknès nous révèle les splendeurs architecturales de l'époque de Moulay Ismaïl.",
    highlights: ["Bab Mansour", "Heri es-Souani", "Mausolée Moulay Ismaïl"]
  },
  {
    id: "rabat",
    name: "Rabat",
    title: "Capitale Moderne",
    coordinates: { lat: 34.0209, lng: -6.8416 },
    description: "La capitale administrative conjugue patrimoine historique et modernité, entre monuments anciens et art contemporain.",
    highlights: ["Tour Hassan", "Kasbah des Oudayas", "Musée Mohammed VI"]
  },
  {
    id: "marrakech",
    name: "Marrakech",
    title: "Vibrante et Artistique",
    coordinates: { lat: 31.6295, lng: -7.9811 },
    description: "Dernière étape du circuit impérial, Marrakech nous éblouit par ses couleurs, ses sons et son énergie créative.",
    highlights: ["Place Jemaa el-Fna", "Palais Bahia", "Jardins Majorelle"]
  }
];

const suggestions = [
  ["Classique · 7 jours", "Fès (2 j) → Meknès (1 j) → Rabat (2 j) → Marrakech (2 j)"],
  ["Culturel · 10 jours", "Fès (3 j) → Meknès (2 j) → Rabat (2 j) → Marrakech (3 j)"],
  ["Complet · 14 jours", "Fès (3 j) → Meknès (2 j) → Rabat (3 j) → Côte Atlantique (2 j) → Marrakech (4 j)"],
  ["Artistique · 12 jours", "Arts traditionnels à Fès (3 j) → Architecture à Meknès (2 j) → Art contemporain à Rabat (3 j) → Arts vivants à Marrakech (4 j)"],
];

// Simple projection for the schematic; the list and map use the same order.
const points = presetRoute.map(({ coordinates }) => ({
  x: 56 + (coordinates.lng + 8) * 80,
  y: 65 + (34.1 - coordinates.lat) * 57,
}));

export default function Circuit() {
  const [selected, setSelected] = useState(0);
  const [playing, setPlaying] = useState(false);
  // Le même index pilote le bouton actif, la marque sur la carte et la fiche descriptive.
  const activeCity = presetRoute[selected];

  useEffect(() => {
    if (!playing) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) {
      setPlaying(false);
      return;
    }
    const stop = (event: MediaQueryListEvent) => {
      if (event.matches) setPlaying(false);
    };
    // Le modulo ramène la lecture de la dernière ville à la première après 2,8 secondes.
    const timer = window.setInterval(() => {
      setSelected((index) => (index + 1) % presetRoute.length);
    }, 2800);
    motion.addEventListener("change", stop);
    // À la pause ou au démontage, retirer à la fois la minuterie et l’écoute de la préférence de mouvement.
    return () => {
      window.clearInterval(timer);
      motion.removeEventListener("change", stop);
    };
  }, [playing]);

  return (
    <>
      <Navbar />
      <main className="editorial-wrap editorial-page">
        <EditorialHeader image={{ src: "/photos/circuit.jpg", caption: "La route du col du Tizi n’Tichka" }}
          label="Itinéraire de découverte · aperçu" title="Le circuit impérial"
          action={{ to: "#etapes", label: "Voir les étapes" }}>
          Explorez un itinéraire prédéfini de Fès à Marrakech. L’optimisation personnalisée sera disponible dans une prochaine phase.
        </EditorialHeader>
        <section id="etapes" className="editorial-section" aria-labelledby="circuit-title">
          <h2 id="circuit-title">Quatre étapes, du nord au sud</h2>
          <div className="circuit-layout">
            <ol className="circuit-steps" aria-label="Étapes du circuit">
              {presetRoute.map((city, index) => (
                <li key={city.id} className={`city-${city.id}`}>
                  <button type="button" aria-pressed={selected === index} onClick={() => { setPlaying(false); setSelected(index); }}>
                    <span className="step-number" aria-hidden="true">{index + 1}</span>
                    <span><strong>{city.name}</strong><small>{index === 0 ? "Départ" : city.title}</small></span>
                  </button>
                </li>
              ))}
            </ol>
            <figure className="circuit-map">
              <svg viewBox="0 0 360 265" role="img" aria-labelledby="map-title">
                <title id="map-title">Schéma du circuit de Fès à Marrakech, via Meknès et Rabat</title>
                <polyline className="circuit-line" points={points.map(({ x, y }) => `${x},${y}`).join(" ")} />
                {points.map(({ x, y }, index) => (
                  <g key={presetRoute[index].id} className={`city-${presetRoute[index].id}`} data-selected={selected === index}>
                    <circle cx={x} cy={y} r="13" />
                    <text x={x} y={y} dy=".34em" textAnchor="middle">{index + 1}</text>
                    <text x={x} y={y + (index === 1 ? 33 : -23)} textAnchor="middle" className="circuit-map-label">{presetRoute[index].name}</text>
                  </g>
                ))}
              </svg>
              <figcaption>Positions approximatives des villes. Les segments indiquent l’ordre des étapes.</figcaption>
              <button type="button" className="circuit-play" onClick={() => setPlaying(!playing)}>
                {playing ? "Mettre en pause" : "Animer les étapes"}
              </button>
            </figure>
            <div className={`circuit-detail editorial-card city-${activeCity.id}`}>
              <div key={activeCity.id} className="editorial-card-body editorial-state">
                <h3>{activeCity.name}</h3>
                <p>{activeCity.description}</p>
                <ul>{activeCity.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}</ul>
                <Link className="editorial-link" to={`/${activeCity.id}`}>Explorer {activeCity.name} ↗</Link>
              </div>
            </div>
          </div>
        </section>
        <section className="editorial-section" aria-labelledby="circuit-suggestions">
          <h2 id="circuit-suggestions">Suggestions de séjour</h2>
          <div className="editorial-grid culture-grid">
            {suggestions.map(([title, itinerary]) => <article key={title} className="editorial-card editorial-card-body"><h3>{title}</h3><p>{itinerary}</p></article>)}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
