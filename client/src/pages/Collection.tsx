import { Link } from "react-router-dom";
import { useCatalog } from "@/hooks/useCatalog";
import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { EditorialHeader } from "@/components/EditorialHeader";
import "./collection.css";

// NFD sépare les accents de leurs lettres ; retirer les diacritiques rapproche « médersa » et « medersa ».
const searchText = (value: string) => value.trim().toLocaleLowerCase("fr").normalize("NFD").replace(/\p{Diacritic}/gu, "");

export default function Collection() {
  const { cities, cityStories, attractions } = useCatalog();
  const categories = [...new Set(attractions.map(entry => entry.category))];
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("");
  const [category, setCategory] = useState("");
  const keyword = searchText(query);
  // Une entrée doit satisfaire tous les filtres actifs. Le texte porte sur son nom et sa description.
  const results = attractions.filter((entry) =>
    (!city || entry.citySlug === city) &&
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
              {cities.map(({ label, accent }) => <option key={accent} value={accent}>{label}</option>)}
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
                const accent = entry.citySlug;
                const name = cityStories[accent].name;
                return (
                  <li key={entry.id} className={`editorial-card city-${accent}`}>
                    <article className="editorial-card-body">
                      <span className="editorial-label">{name} · {entry.category}</span>
                      <h3>{entry.name}</h3>
                      <p>{entry.description}</p>
                      <Link className="editorial-link" to={"/" + accent}>Explorer {name} →</Link>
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
