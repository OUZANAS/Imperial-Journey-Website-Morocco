import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Gamepad2, MapPin, Play, Route } from "lucide-react";
import type { City } from "./cityStories";
import { useCatalog } from "@/hooks/useCatalog";
import { tripQuery } from "@/lib/trip";
import { useSavedTrip } from "@/hooks/useSavedTrip";
import Navbar from "./Navbar";
import Footer from "./Footer";
import CityWorkshop from "./games/CityWorkshop";

// Une deuxième vue pour la vignette, disponible même avant le chargement du lecteur externe.
const filmPhotos: Record<City, string> = {
  chefchaouen: "bleu", essaouira: "skala", tanger: "baie", casablanca: "casablanca",
  marrakech: "spices", rabat: "tower", fes: "tannery", meknes: "granary",
};

export function CityIntro({ city }: { city: City }) {
  const { cityStories } = useCatalog();
  const c = cityStories[city];
  const [play, setPlay] = useState(false);
  useEffect(() => { document.title = c.name + " · " + c.heading + " — Rihla"; }, [c]);
  return <>
    <section className="guide">
      <img src={"/photos/" + c.photo + ".jpg"} alt="" />
      <div className="shell">
        <div className="eyebrow"><MapPin size={16} />{c.region}</div>
        <h1>{c.name}</h1><span lang="ar" dir="rtl">{c.arabic}</span>
        <p>{c.intro}</p>
        <div className="guide-links">
          <Link className="primary" to="#atelier" onClick={() => setPlay(false)}><Gamepad2 size={19} />Jouer · {c.game}</Link>
          <Link to="#film" onClick={() => setPlay(true)}><Play size={17} />Voir la vidéo</Link>
          <Link to={"/" + tripQuery({ start: city, days: 5, stops: [] }) + "#planifier"}><Route size={17} />Partir d’ici</Link>
        </div>
      </div>
    </section>
    <section className="shell lead" id="explore">
      <div>
        <div className="eyebrow">Trois idées de balade</div>
        <h2>{c.heading}</h2>
        <ol>{c.places.map(([name, detail], i) => <li key={name}>
          <span>0{i + 1}</span><div><h3>{name}</h3><p>{detail}</p></div>
        </li>)}</ol>
      </div>
      <figure id="film">
        {/* YouTube n’est contacté qu’à la demande. Le lien direct reste disponible en cas de blocage. */}
        {play ? <iframe title={c.film}
          src={"https://www.youtube-nocookie.com/embed/" + c.video + "?autoplay=1&playsinline=1&rel=0&cc_lang_pref=fr"}
          referrerPolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
          : <button onClick={() => setPlay(true)} aria-label={"Lire la vidéo sur " + c.name}>
            <img src={"/photos/" + filmPhotos[city] + ".jpg"} alt="" loading="lazy" /><Play fill="currentColor" />
          </button>}
        <figcaption>{c.film}
          <a href={"https://www.youtube.com/watch?v=" + c.video} target="_blank" rel="noopener noreferrer">YouTube <ArrowUpRight size={15} /></a>
        </figcaption>
      </figure>
    </section>
  </>;
}

export function CityNext({ city }: { city: City }) {
  const { cityStories } = useCatalog();
  const { saved } = useSavedTrip();
  const legs = saved?.plan.legs ?? [];
  const pos = legs.findIndex(leg => leg.city === city);
  const next = pos >= 0 ? legs[pos + 1]?.city : undefined;
  return <section className="shell editorial-next">
    <h2>{next ? "La suite de votre voyage" : "Où aller ensuite ?"}</h2>
    <div className="city-itinerary-links">
      <Link className="editorial-link" to="/#villes">Toutes les villes</Link>
      {saved && <Link className="editorial-link" to={saved.url}>Mon voyage</Link>}
      <Link className="site-action" to={next ? "/" + next : "/#planifier"}>
        {next ? cityStories[next].name : "Composer un voyage"} <ArrowRight size={17} />
      </Link>
    </div>
  </section>;
}

export function CityPage({ city }: { city: City }) {
  return <>
    <Navbar />
    <main className={"editorial-body city-" + city}>
      <CityIntro city={city} />
      <CityWorkshop city={city} />
      <CityNext city={city} />
    </main>
    <Footer />
  </>;
}
