import { Link } from "react-router-dom";

const Footer = () => (
  <footer className="site-footer">
    <div className="footer-inner">
      <div>
        <Link to="/" className="footer-brand">Voyage impérial</Link>
        <p>Un carnet culturel pour découvrir les villes impériales du Maroc.</p>
      </div>
      <div>
        <h2>Explorer</h2>
        <Link to="/fes">Fès</Link><Link to="/meknes">Meknès</Link>
        <Link to="/rabat">Rabat</Link><Link to="/marrakech">Marrakech</Link>
      </div>
      <div>
        <h2>Culture & voyage</h2>
        <Link to="/arts">Arts</Link><Link to="/music">Musique</Link>
        <Link to="/cinema">Cinéma</Link><Link to="/circuit">Circuit impérial</Link>
        <Link to="/collection">Carnet de voyage · aperçu</Link>
        <Link to="/about">À propos</Link>
      </div>
    </div>
    <div className="footer-note">© {new Date().getFullYear()} Voyage impérial · Projet culturel</div>
  </footer>
);

export default Footer;
