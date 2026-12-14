import { Link } from "react-router-dom";
import { cityStories, type City } from "@/components/cityStories";
import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { EditorialHeader } from "@/components/EditorialHeader";
import { cities } from "@/components/navigation";
import "./collection.css";

// Répertoire local : chaque identifiant stabilise la carte correspondante lors du filtrage.
const attractions = [
  {
    id: 1,
    name: "Porte Bab Boujloud",
    city: "Fès",
    category: "Monument",
    description: "La porte bleue emblématique de la médina de Fès, construite en 1913."
  },
  {
    id: 2,
    name: "Medersa Bou Inania",
    city: "Fès",
    category: "Monument",
    description: "École coranique fondée en 1351, chef-d'œuvre de l'architecture mérinide."
  },
  {
    id: 3,
    name: "Tanneries Chouara",
    city: "Fès",
    category: "Artisanat",
    description: "Les tanneries millénaires où se perpétue la tradition du cuir marocain."
  },
  {
    id: 4,
    name: "Place Nejjarine",
    city: "Fès",
    category: "Monument",
    description: "Place ornée d'une magnifique fontaine et entourée d'ateliers de menuisiers."
  },
  {
    id: 5,
    name: "Bab Mansour",
    city: "Meknès",
    category: "Monument",
    description: "La plus imposante porte du Maroc, construite sous le règne de Moulay Ismaïl."
  },
  {
    id: 6,
    name: "Grenier Heri es-Souani",
    city: "Meknès",
    category: "Monument",
    description: "Anciennes écuries royales et greniers souterrains à l'architecture impressionnante."
  },
  {
    id: 7,
    name: "Tour Hassan",
    city: "Rabat",
    category: "Monument",
    description: "Minaret inachevé du XIIe siècle et emblème de la capitale marocaine."
  },
  {
    id: 8,
    name: "Kasbah des Oudayas",
    city: "Rabat",
    category: "Monument",
    description: "Ancienne forteresse offrant une vue imprenable sur l'océan Atlantique."
  },
  {
    id: 9,
    name: "Musée Mohammed VI",
    city: "Rabat",
    category: "Culture",
    description: "Musée d'art moderne et contemporain inauguré en 2014."
  },
  {
    id: 10,
    name: "Koutoubia",
    city: "Marrakech",
    category: "Monument",
    description: "Minaret emblématique de Marrakech, construit au XIIe siècle."
  },
  {
    id: 11,
    name: "Place Jemaa el-Fna",
    city: "Marrakech",
    category: "Culture",
    description: "Place historique et animation permanente, inscrite au patrimoine de l'UNESCO."
  },
  {
    id: 12,
    name: "Palais Bahia",
    city: "Marrakech",
    category: "Monument",
    description: "Joyau architectural du XIXe siècle avec jardins et cours intérieures."
  },
  {
    id: 13,
    name: "Jardins Majorelle",
    city: "Marrakech",
    category: "Culture",
    description: "Oasis urbaine créée par Jacques Majorelle et sauvée par Yves Saint Laurent."
  },
  {
    id: 14,
    name: "Musée du Tapis",
    city: "Marrakech",
    category: "Artisanat",
    description: "Collection de tapis traditionnels berbères et techniques de tissage."
  },
  ...(["tanger", "chefchaouen", "essaouira", "casablanca"] as City[]).flatMap((id, i) =>
    cityStories[id].places.map(([name, description], j) => ({
      id: 100 + i * 3 + j, name, description, city: cityStories[id].name, category: "Balade",
    }))),
];

// Set élimine les doublons afin que chaque catégorie apparaisse une seule fois dans la liste.
const categories = [...new Set(attractions.map((entry) => entry.category))];
// NFD sépare les accents de leurs lettres ; retirer les diacritiques rapproche « médersa » et « medersa ».
const searchText = (value: string) => value.trim().toLocaleLowerCase("fr").normalize("NFD").replace(/\p{Diacritic}/gu, "");

export default function Collection() {
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("");
  const [category, setCategory] = useState("");
  const keyword = searchText(query);
  // Une entrée doit satisfaire tous les filtres actifs. Le texte porte sur son nom et sa description.
  const results = attractions.filter((entry) =>
    (!city || entry.city === city) &&
    (!category || entry.category === category) &&
    searchText(`${entry.name} ${entry.description}`).includes(keyword)
  );

  // Les chaînes vides désactivent les trois filtres ; le rendu suivant retrouve tout le répertoire.
  const reset = () => {
    setQuery("");
    setCity("");
    setCategory("");
  };

  return (
    <>
      <Navbar />
      <main className="editorial-wrap editorial-page">
        <EditorialHeader image={{ src: "/photos/collection.jpg", caption: "La galerie couverte du souk Semmarine à Marrakech" }}
          label="Carnet de voyage" title="Les lieux à découvrir"
          action={{ to: "#repertoire", label: "Consulter le répertoire" }}>
          Repérez les monuments et les expériences qui vous intéressent. Ouvrez le guide de chaque ville pour préparer votre séjour.
        </EditorialHeader>
        <section className="editorial-section" id="repertoire" aria-labelledby="catalog-title">
          <h2 id="catalog-title">Répertoire des découvertes</h2>
          <div className="catalog-filters">
            <label>Rechercher<input type="search" value={query} placeholder="Ex. Bab Mansour" onChange={(event) => setQuery(event.target.value)} /></label>
            <div><label htmlFor="filter-city">Ville</label><select id="filter-city" value={city} onChange={(event) => setCity(event.target.value)}>
              <option value="">Toutes les villes</option>
              {cities.map(({ label }) => <option key={label}>{label}</option>)}
            </select></div>
            <div><label htmlFor="filter-category">Catégorie</label><select id="filter-category" value={category} onChange={(event) => setCategory(event.target.value)}>
              <option value="">Toutes les catégories</option>
              {categories.map((name) => <option key={name}>{name}</option>)}
            </select></div>
            <button type="button" className="catalog-reset" onClick={reset}>Réinitialiser</button>
          </div>
          <p role="status" className="catalog-count">{results.length} {results.length === 1 ? "lieu trouvé" : "lieux trouvés"}</p>
          {results.length > 0 ? (
            <ul className="editorial-grid catalog-grid">
              {results.map((entry) => {
                const accent = cities.find(({ label }) => label === entry.city)?.accent;
                return (
                  <li key={entry.id} className={`editorial-card city-${accent}`}>
                    <article className="editorial-card-body">
                      <span className="editorial-label">{entry.city} · {entry.category}</span>
                      <h3>{entry.name}</h3>
                      <p>{entry.description}</p>
                      <Link className="editorial-link" to={"/" + accent}>Explorer {entry.city} →</Link>
                    </article>
                  </li>
                );
              })}
            </ul>
          ) : <p className="catalog-empty">Aucun lieu ne correspond à ces filtres. Essayez un autre terme ou réinitialisez les filtres.</p>}
        </section>
      </main>
      <Footer />
    </>
  );
}
