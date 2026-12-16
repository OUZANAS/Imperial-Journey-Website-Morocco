import { useEffect, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { ArrowUpRight, Route, ChevronDown, Menu, X } from "lucide-react";
import { useSavedTrip } from "@/hooks/useSavedTrip";
import SiteBrand from "./SiteBrand";
import { culture } from "./navigation";
import { useCatalog } from "@/hooks/useCatalog";

// Les menus déroulants reprennent les mêmes destinations que les liens du pied de page.
const Navbar = () => {
  const { cities } = useCatalog();
  // Les villes proviennent du catalogue et les rubriques culturelles du fichier navigation.ts.
  const groups = [
    { id: "villes", label: "Villes", links: cities },
    { id: "culture", label: "Culture", links: culture },
  ];
  // La sauvegarde modifie à la fois le texte et la destination du bouton principal.
  const { saved } = useSavedTrip();
  const { pathname } = useLocation();
  // mobileOpen contrôle la navigation compacte. section désigne l’unique sous-menu ouvert.
  const [mobileOpen, setMobileOpen] = useState(false);
  const [section, setSection] = useState("");
  const navRef = useRef<HTMLElement>(null);
  const mobileToggle = useRef<HTMLButtonElement>(null);

  // Un lien choisi ou une sortie du menu ferme aussi bien le sous-menu que la navigation mobile.
  const closeMenus = () => {
    setSection("");
    setMobileOpen(false);
  };

  useEffect(() => {
    // L’écoute des clics extérieurs est nécessaire uniquement quand un menu est affiché.
    if (!section && !mobileOpen) return;

    // La référence distingue un clic dans la navigation d’un clic extérieur ; l’écoute cesse à la fermeture.
    const dismissOutside = (event: PointerEvent) => {
      if (navRef.current?.contains(event.target as Node)) return;
      setSection("");
      setMobileOpen(false);
    };
    document.addEventListener("pointerdown", dismissOutside);
    return () => document.removeEventListener("pointerdown", dismissOutside);
  }, [section, mobileOpen]);

  return (
    <header className="site-header">
      <nav
        ref={navRef}
        className="site-nav"
        aria-label="Navigation principale"
        onBlur={(event) => {
          // relatedTarget désigne le prochain élément ciblé. Le déplacement entre liens internes garde le menu ouvert.
          if (!event.currentTarget.contains(event.relatedTarget)) closeMenus();
        }}
        onKeyDown={(event) => {
          if (event.key !== "Escape") return;
          // Échap referme d’abord le sous-menu et replace le focus sur le bouton qui l’a ouvert.
          if (section) {
            event.currentTarget.querySelector<HTMLButtonElement>(`#toggle-${section}`)?.focus();
            setSection("");
          } else if (mobileOpen) {
            mobileToggle.current?.focus();
            closeMenus();
          } else {
            return;
          }
          event.preventDefault();
        }}
      >
        <SiteBrand onClick={closeMenus} />
        <button
          ref={mobileToggle}
          type="button"
          className="menu-toggle"
          aria-controls="site-navigation"
          aria-expanded={mobileOpen}
          onClick={() => {
            setMobileOpen(!mobileOpen);
            setSection("");
          }}
        >
          {mobileOpen ? <X size={19} aria-hidden="true" /> : <Menu size={19} aria-hidden="true" />}
          {mobileOpen ? "Fermer" : "Menu"}
        </button>
        {/* Sur petit écran, la feuille de style lit data-open pour afficher ou masquer les liens. */}
        <div id="site-navigation" className="nav-links" data-open={mobileOpen}>
          {groups.map(({ id, label, links }) => (
            <div className="nav-group" key={id}>
              {/* Le chemin courant indique le groupe actif. aria-expanded et hidden suivent le sous-menu choisi. */}
              <button
                type="button"
                id={`toggle-${id}`}
                className="nav-item"
                data-current={links.some((link) => link.to === pathname)}
                aria-expanded={section === id}
                aria-controls={`panel-${id}`}
                onClick={() => setSection(section === id ? "" : id)}
              >
                {label} <ChevronDown size={14} aria-hidden="true" />
              </button>
              <ul id={`panel-${id}`} className="nav-dropdown" hidden={section !== id}>
                {links.map((link) => (
                  <li key={link.to}>
                    <NavLink to={link.to} onClick={closeMenus} data-city={"accent" in link ? link.accent : undefined}>
                      <span><strong>{link.label}</strong><small>{link.detail}</small></span>
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <NavLink className="nav-item nav-carnet" to="/collection" onClick={closeMenus}>
            Carnet de voyage
          </NavLink>
          <NavLink className="nav-item" to="/about" onClick={closeMenus}>À propos</NavLink>
          {/* Dès qu’un voyage est disponible, le lien reprend son URL complète, option comprise. */}
          <NavLink className="site-action" to={saved?.url ?? "/#planifier"} onClick={closeMenus}>
            <Route size={18} aria-hidden="true" /> {saved ? "Mon voyage" : "Planifier mon voyage"}
          </NavLink>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
