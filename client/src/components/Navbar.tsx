import { useEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, X } from "lucide-react";

const cities = [
  ["Fès", "/fes"], ["Meknès", "/meknes"], ["Rabat", "/rabat"], ["Marrakech", "/marrakech"],
];
const links = [["Arts", "/arts"], ["Musique", "/music"], ["Cinéma", "/cinema"]];

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const closeMenu = () => setOpen(false);
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && open) {
        closeMenu();
        toggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <header className="site-header">
      <nav className="site-nav" aria-label="Navigation principale">
        <Link to="/" className="brand" onClick={closeMenu}>
          <span className="brand-mark" aria-hidden="true">✳</span>
          <span>Voyage <em>impérial</em><small>MAROC · CARNET CULTUREL</small></span>
        </Link>
        <button ref={toggleRef} className="menu-toggle" type="button" aria-label={open ? "Fermer le menu" : "Ouvrir le menu"} aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
        <div className={`nav-links ${open ? "is-open" : ""}`}>
          <div className="nav-group"><span className="nav-label">Les villes</span>{cities.map(([name, path]) => <NavLink key={path} to={path} onClick={closeMenu}>{name}</NavLink>)}</div>
          <div className="nav-group"><span className="nav-label">Culture</span>{links.map(([name, path]) => <NavLink key={path} to={path} onClick={closeMenu}>{name}</NavLink>)}</div>
          <div className="nav-group nav-journal"><span className="nav-label">Carnet</span><NavLink to="/collection" onClick={closeMenu}>Voyage · aperçu</NavLink></div>
          <NavLink className="nav-plan" to="/circuit" onClick={closeMenu}>Circuit <span aria-hidden="true">↗</span></NavLink>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
