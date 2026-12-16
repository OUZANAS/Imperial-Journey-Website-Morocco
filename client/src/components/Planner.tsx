import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowRight, CalendarDays, ChevronDown, MapPin, MapPinned } from "lucide-react";
import { isCity, type City } from "./cityStories";
import { useCatalog } from "@/hooks/useCatalog";
import { dayLabel, parseTrip, tripQuery } from "@/lib/trip";

/** Prépare un lien de voyage à partir de la ville de départ, de la durée et des destinations facultatives. */
export default function Planner() {
  const { cityIds, cityStories } = useCatalog();
  const [params] = useSearchParams();
  // « Modifier mes choix » ramène ici avec les préférences dans l’URL pour préremplir le formulaire.
  const initial = parseTrip(params);
  // Sans lien valide, le visiteur choisit le départ et obtient par défaut cinq jours avec des étapes automatiques.
  const [start, setStart] = useState<City | "">(initial?.start ?? "");
  const [days, setDays] = useState(initial?.days ?? 5);
  const [stops, setStops] = useState<City[]>(initial?.stops ?? []);
  const [stay, setStay] = useState(initial?.stay ?? false);
  const [open, setOpen] = useState(false);
  // Ces références permettent de vérifier où le visiteur clique et de rendre le focus au bouton après fermeture.
  const popup = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const navigate = useNavigate();
  // La ville de départ occupe au moins un jour. Réduire la durée peut donc invalider des étapes déjà cochées.
  const tooMany = stops.length >= days;

  useEffect(() => {
    // Le menu fermé n’a besoin ni de mesure à l’écran ni d’écoute des clics extérieurs.
    if (!open) return;
    // Garder les cases accessibles même quand la barre est en bas de la fenêtre.
    const menu = document.getElementById("extra");
    if (menu && menu.getBoundingClientRect().bottom > window.innerHeight) {
      menu.scrollIntoView({ block: "nearest" });
    }
    const outside = (event: PointerEvent) => {
      // contains distingue un clic sur une case du menu d’un clic ailleurs dans la page.
      if (!popup.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    // La fermeture du menu ou le démontage du composant retire l’écouteur attaché au document.
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  return <form id="planifier" className="planner" aria-label="Préparer mon voyage" onSubmit={event => {
    // Garde la navigation dans React Router et évite le rechargement complet du formulaire HTML.
    event.preventDefault();
    // Le lien contient les préférences. La page Circuit se charge de demander les propositions.
    if (start && !tooMany) navigate("/circuit" + tripQuery({ start, days, stops, stay }));
  }}>
    <label className="trip-field">
      <MapPin /><span>Ville de départ</span>
      <select required value={start} onChange={e => {
        const id = e.target.value;
        // isCity confirme que la valeur du sélecteur correspond à un guide disponible.
        if (isCity(id)) {
          setStart(id);
          // Si la nouvelle ville de départ était déjà cochée, retire-la des étapes pour éviter un doublon.
          setStops(stops.filter(other => other !== id));
        }
      }}>
        <option value="" disabled>Choisir une ville</option>
        {cityIds.map(id => <option key={id} value={id}>{cityStories[id].name}</option>)}
      </select><ChevronDown />
    </label>
    <label className="trip-field">
      <CalendarDays /><span>Durée du séjour</span>
      {/* La valeur HTML est du texte. Number permet de comparer la durée au nombre de villes choisies. */}
      <select value={days} onChange={e => setDays(Number(e.target.value))}>
        {Array.from({ length: 30 }, (_, i) => <option key={i} value={i + 1}>{dayLabel(i + 1)}</option>)}
      </select><ChevronDown />
    </label>
    {/* Le menu reste ouvert quand le focus passe entre ses cases. Échap rend le focus au bouton d’ouverture. */}
    <div className="trip-field" ref={popup}
      onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}
      onKeyDown={e => { if (e.key === "Escape") { setOpen(false); toggle.current?.focus(); } }}>
      <MapPinned /><span id="extra-label">Autres villes</span>
      <button type="button" ref={toggle} aria-expanded={open} aria-controls="extra" aria-labelledby="extra-label extras"
        onClick={() => setOpen(!open)} id="extras">
        {stops.length ? stops.map(c => cityStories[c].name).join(", ") : days === 1 || stay ? "Une seule ville" : "Surprenez-moi"}
      </button><ChevronDown />
      {open && <div id="extra">
        <p>Choisissez vos étapes ou laissez Rihla proposer des villes. Prévoyez au moins un jour par ville.</p>
        <label><input type="checkbox" checked={stay} onChange={e => {
          setStay(e.target.checked);
          // Un séjour sur place exclut toute autre destination.
          if (e.target.checked) setStops([]);
        }} />Rester dans la ville de départ</label>
        {/* À la limite de la durée, les cases déjà cochées restent actives pour permettre de retirer une étape. */}
        {cityIds.filter(id => id !== start).map(id => <label key={id}>
          <input type="checkbox" checked={stops.includes(id)} disabled={!stops.includes(id) && stops.length >= days - 1}
            onChange={e => {
              // Choisir une autre ville désactive le séjour sur place.
              setStay(false);
              // Crée un nouveau tableau pour informer React de l’ajout ou du retrait sans modifier l’état précédent.
              setStops(e.target.checked ? [...stops, id] : stops.filter(other => other !== id));
            }} />
          {cityStories[id].name}
        </label>)}
        <div><button type="button" onClick={() => { setStops([]); setStay(false); }}>Effacer</button>
          <button className="site-action" type="button" onClick={() => { setOpen(false); toggle.current?.focus(); }}>Valider</button></div>
      </div>}
    </div>
    {/* Après une réduction de la durée, indique au visiteur combien de jours sont nécessaires pour ses choix. */}
    <button type="submit" className="primary" disabled={tooMany}>Voir les itinéraires <ArrowRight size={19} /></button>
    {tooMany && <p role="alert">Prévoyez au moins {dayLabel(stops.length + 1)} ou retirez une étape dans « Autres villes ».</p>}
  </form>;
}
