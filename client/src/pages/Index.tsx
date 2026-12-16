import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowLeft, ArrowRight, ArrowUpRight, Gamepad2, MapPin, Sparkle } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Planner from "@/components/Planner";
import ArticleImage from "@/components/ArticleImage";
import { useCatalog } from "@/hooks/useCatalog";
import { culture } from "@/components/navigation";

// Les slugs déterminent l’ordre des photos du bandeau et le guide ouvert par le lien de chaque vue.
const covers = ["marrakech", "chefchaouen", "tanger", "essaouira"] as const;

export default function Index() {
  const { cityIds, cityStories } = useCatalog();
  const [slide, setSlide] = useState(0);
  const { search } = useLocation();
  useEffect(() => { document.title = "Rihla — Composez votre voyage au Maroc"; }, []);
  // Le même indice détermine le nom de la ville et la photo courante du bandeau.
  const current = cityStories[covers[slide]];
  return <>
    <Navbar />
    <main>
      <section className="cover">
        {/* La première vue charge en priorité le visuel d’accueil. Les suivantes reprennent les photos du catalogue. */}
        <img key={slide} src={slide ? "/photos/" + current.photo + ".jpg" : "/rihla.webp"} alt="" fetchPriority="high" />
        <div className="shell cover-inner">
          <div className="eyebrow"><Sparkle size={16} fill="currentColor" /> Voyage sur mesure</div>
          <h1>Le Maroc,<br /><em>à votre rythme.</em></h1>
          <p>Choisissez votre point de départ et la durée de votre séjour. Découvrez trois itinéraires à votre image.</p>
          <div className="slide-controls">
            <Link to={"/" + covers[slide]} aria-live="polite"><MapPin size={16} />{current.name}</Link>
            {/* Le modulo relie la dernière image à la première et permet de reculer depuis l’indice zéro. */}
            <button aria-label="Photo précédente" onClick={() => setSlide((slide + covers.length - 1) % covers.length)}><ArrowLeft /></button>
            <button aria-label="Photo suivante" onClick={() => setSlide((slide + 1) % covers.length)}><ArrowRight /></button>
          </div>
        </div>
      </section>
      <div className="shell">
        {/* La clé change avec les paramètres de l’URL pour réinitialiser le formulaire après « Modifier mes choix ». */}
        <Planner key={search} />
        <section id="villes" className="discover">
          <div className="eyebrow">Destinations</div>
          <h2>Explorez les villes</h2>
          {/* Le catalogue donne l’ordre des cartes. Chaque slug sert de clé React et de chemin vers le guide. */}
          <div className="destinations">{cityIds.map(id => {
            const c = cityStories[id];
            return <article key={id}>
              <Link to={"/" + id} className="postcard">
                <ArticleImage src={"/photos/" + c.photo + ".jpg"} alt="" sizes="(max-width: 700px) 50vw, 25vw" />
                <div><h3>{c.name}</h3><p>{c.heading}</p></div><ArrowUpRight />
              </Link>
              <Link className="game-link" to={"/" + id + "#atelier"} aria-label={"Jouer à " + c.name + " · " + c.game}>
                <Gamepad2 size={18} />{c.game}<ArrowRight size={15} />
              </Link>
            </article>;
          })}</div>
        </section>
        <section className="discover culture-list">
          <div className="eyebrow">Culture</div><h2>Au-delà des villes</h2>
          <div>{culture.map(({ to, label, detail }, i) => <Link key={to} to={to}>
            <ArticleImage src={"/photos/" + ["arts","musiclive","cinema"][i] + ".jpg"} alt="" />
            <h3>{label} <ArrowUpRight /></h3><p>{detail}</p>
          </Link>)}</div>
        </section>
      </div>
    </main>
    <Footer />
  </>;
}
