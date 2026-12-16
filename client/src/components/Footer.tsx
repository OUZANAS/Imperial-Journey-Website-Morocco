/* Les groupes de liens reprennent les données de navigation ; les crédits ouvrent un document HTML autonome. */
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import SiteBrand from "./SiteBrand";
import { culture } from "./navigation";
import { useCatalog } from "@/hooks/useCatalog";

const footerGroups = [
  { label: "Culture", links: culture },
  {
    label: "Préparer le voyage",
    links: [
      { label: "Mon itinéraire", to: "/circuit" },
      { label: "Carnet de voyage", to: "/collection" },
      { label: "À propos du projet", to: "/about" },
    ],
  },
];

const Footer = () => {
  const { cities } = useCatalog();
  // Les liens issus du catalogue précèdent les rubriques fixes et reprennent l’ordre des villes dans le menu.
  const groups = [{ label: "Villes", links: cities }, ...footerGroups];
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-intro">
          <SiteBrand />
          <p>Huit villes du Maroc, huit jeux et un voyage à composer librement.</p>
          <Link to="/#planifier" className="site-action">
            Planifier mon voyage <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        </div>
        <nav className="footer-links" aria-label="Navigation de pied de page">
          {groups.map(({ label, links }) => (
            <div key={label}>
              <h2>{label}</h2>
              <ul>
                {links.map((link) => <li key={link.to}><Link to={link.to}>{link.label}</Link></li>)}
              </ul>
            </div>
          ))}
        </nav>
        <div className="footer-note">
          <span>© {new Date().getFullYear()} Rihla</span>
          <a href="/credits-photos.html">Crédits des images</a>
          <span>Projet culturel et académique</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
