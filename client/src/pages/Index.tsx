/* Accueil : les cartes sont construites à partir des villes et des dossiers culturels partagés. */
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { EditorialHeader } from "@/components/EditorialHeader";
import EditorialPhoto from "@/components/EditorialPhoto";
import { cityStories } from "@/components/cityStories";
import { culture } from "@/components/navigation";

const culturePhotos: Record<string, string> = {
  "/arts": "/photos/zellige.jpg",
  "/music": "/photos/musiclive.jpg",
  "/cinema": "/photos/cinema.jpg",
};

export default function Index() {
  return (
    <>
      <Navbar />
      <main className="editorial-page">
        <div className="editorial-wrap">
          <EditorialHeader label="Carnet culturel du Maroc" title="Quatre villes, un Maroc impérial"
            image={{ src: "/photos/cover.jpg", caption: "Vue illustrée des toits d’une médina marocaine" }} action={{ to: "/circuit", label: "Découvrir le circuit" }}>
            De la médina de Fès aux places de Marrakech, découvrez les villes impériales à travers leur patrimoine, leurs arts et leurs traditions.
          </EditorialHeader>
          <section className="editorial-section" aria-labelledby="home-cities">
            <p className="editorial-label">Les villes</p>
            <h2 id="home-cities">Quatre escales, quatre caractères</h2>
            <div className="editorial-grid city-grid">
              {Object.entries(cityStories).map(([slug, city]) => (
                <Link key={slug} to={`/${slug}`} className={`editorial-card city-${slug}`}>
                  <EditorialPhoto src={city.image.src} />
                  <div className="editorial-card-body">
                    <h3>{city.name}</h3><p>{city.reason}</p>
                    <span className="editorial-link">Explorer {city.name} <ArrowUpRight size={15} aria-hidden="true" /></span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
          <section className="editorial-section" aria-labelledby="home-culture">
            <p className="editorial-label">Culture</p>
            <h2 id="home-culture">Les gestes, les sons, les images</h2>
            <div className="editorial-grid culture-grid">
              {culture.map(({ label, to, detail }) => (
                <Link key={to} to={to} className="editorial-card">
                  <EditorialPhoto src={culturePhotos[to]} />
                  <div className="editorial-card-body">
                    <h3>{label}</h3><p>{detail}</p>
                    <span className="editorial-link">Lire le dossier <ArrowUpRight size={15} aria-hidden="true" /></span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
