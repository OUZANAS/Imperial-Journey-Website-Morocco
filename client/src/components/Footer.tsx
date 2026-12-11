/* Les groupes de liens reprennent les données de navigation ; les crédits ouvrent un document HTML autonome. */
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import SiteBrand from "./SiteBrand";
import { cities, culture } from "./navigation";

const footerGroups = [
  { label: "Villes", links: cities },
  { label: "Culture", links: culture },
  {
    label: "Préparer le voyage",
    links: [
      { label: "Circuit impérial", to: "/circuit" },
      { label: "Carnet de voyage · aperçu", to: "/collection" },
      { label: "À propos du projet", to: "/about" },
    ],
  },
];

const Footer = () => (
  <footer className="site-footer">
    <div className="footer-inner">
      <div className="footer-intro">
        <SiteBrand />
        <p>Découvrez le patrimoine vivant de Fès, Meknès, Rabat et Marrakech.</p>
        <Link to="/circuit" className="site-action">
          Découvrir le circuit <ArrowUpRight size={17} aria-hidden="true" />
        </Link>
      </div>
      <nav className="footer-links" aria-label="Navigation de pied de page">
        {footerGroups.map(({ label, links }) => (
          <div key={label}>
            <h2>{label}</h2>
            <ul>
              {links.map((link) => <li key={link.to}><Link to={link.to}>{link.label}</Link></li>)}
            </ul>
          </div>
        ))}
      </nav>
      <div className="footer-note">
        <span>© {new Date().getFullYear()} Voyage impérial</span>
        <a href="/credits-photos.html">Crédits des images</a>
        <span>Projet culturel et académique</span>
      </div>
    </div>
  </footer>
);

export default Footer;
