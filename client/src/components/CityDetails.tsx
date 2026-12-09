import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { EditorialHeader } from "./EditorialHeader";
import { cityStories } from "./cityStories";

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

export function CityNext() {
  return (
    <section className="editorial-wrap editorial-next">
      <div><p className="editorial-label">Préparer le voyage</p><h2>Relier les villes impériales</h2></div>
      <Link to="/circuit" className="site-action">Découvrir le circuit <ArrowUpRight size={17} aria-hidden="true" /></Link>
    </section>
  );
}
