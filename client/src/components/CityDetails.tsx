import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { EditorialHeader } from "./EditorialHeader";
import { cityStories } from "./cityStories";
import { cities } from "./navigation";

export function CityIntro({ city }: { city: keyof typeof cityStories }) {
  const entry = cityStories[city];
  return (
    <div className={`editorial-city city-${city}`}>
      <EditorialHeader label={entry.name} title={entry.heading} image={entry.image}
        action={{ to: "#explore", label: `Explorer ${entry.name}` }}>
        {entry.intro}
      </EditorialHeader>
    </div>
  );
}

export function CityNext({ city }: { city: keyof typeof cityStories }) {
  const index = cities.findIndex((entry) => entry.accent === city);
  const previous = cities[index - 1];
  const next = cities[index + 1];
  return (
    <section className="editorial-wrap editorial-next city-itinerary" aria-labelledby="next-city">
      <div><p className="editorial-label">Étape {index + 1} sur {cities.length}</p><h2 id="next-city">{next ? "Poursuivre le circuit" : "Fin du circuit impérial"}</h2></div>
      <div className="city-itinerary-links">
        {previous && <Link className="editorial-link" to={previous.to}>← {previous.label}</Link>}
        <Link className="editorial-link" to="/circuit">Vue du circuit</Link>
        <Link to={next?.to ?? "/"} className="site-action">{next ? `Continuer vers ${next.label}` : "Retour à l’accueil"} <ArrowUpRight size={17} aria-hidden="true" /></Link>
      </div>
    </section>
  );
}
