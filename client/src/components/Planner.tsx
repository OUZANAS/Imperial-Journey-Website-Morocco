import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowRight, CalendarDays, ChevronDown, MapPin, MapPinned } from "lucide-react";
import { isCity, type City } from "./cityStories";
import { useCatalog } from "@/hooks/useCatalog";
import { dayLabel, parseTrip, tripQuery } from "@/lib/trip";

export default function Planner() {
  const { cityIds, cityStories } = useCatalog();
  const [params] = useSearchParams();
  const initial = parseTrip(params);
  const [start, setStart] = useState<City | "">(initial?.start ?? "");
  const [days, setDays] = useState(initial?.days ?? 5);
  const [stops, setStops] = useState<City[]>(initial?.stops ?? []);
  const [stay, setStay] = useState(initial?.stay ?? false);
  const [open, setOpen] = useState(false);
  const popup = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const navigate = useNavigate();
  const tooMany = stops.length >= days;

  useEffect(() => {
    if (!open) return;
    // Garder les cases accessibles même quand la barre est en bas de la fenêtre.
    const menu = document.getElementById("extra");
    if (menu && menu.getBoundingClientRect().bottom > window.innerHeight) {
      menu.scrollIntoView({ block: "nearest" });
    }
    const outside = (event: PointerEvent) => {
      if (!popup.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  return <form id="planifier" className="planner" aria-label="Préparer mon voyage" onSubmit={event => {
    event.preventDefault();
    if (start && !tooMany) navigate("/circuit" + tripQuery({ start, days, stops, stay }));
  }}>
    <label className="trip-field">
      <MapPin /><span>Ville de départ</span>
      <select required value={start} onChange={e => {
        const id = e.target.value;
        if (isCity(id)) {
          setStart(id);
          setStops(stops.filter(other => other !== id));
        }
      }}>
        <option value="" disabled>Choisir une ville</option>
        {cityIds.map(id => <option key={id} value={id}>{cityStories[id].name}</option>)}
      </select><ChevronDown />
    </label>
    <label className="trip-field">
      <CalendarDays /><span>Durée du séjour</span>
      <select value={days} onChange={e => setDays(Number(e.target.value))}>
        {Array.from({ length: 30 }, (_, i) => <option key={i} value={i + 1}>{dayLabel(i + 1)}</option>)}
      </select><ChevronDown />
    </label>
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
          if (e.target.checked) setStops([]);
        }} />Rester dans la ville de départ</label>
        {cityIds.filter(id => id !== start).map(id => <label key={id}>
          <input type="checkbox" checked={stops.includes(id)} disabled={!stops.includes(id) && stops.length >= days - 1}
            onChange={e => {
              setStay(false);
              setStops(e.target.checked ? [...stops, id] : stops.filter(other => other !== id));
            }} />
          {cityStories[id].name}
        </label>)}
        <div><button type="button" onClick={() => { setStops([]); setStay(false); }}>Effacer</button>
          <button className="site-action" type="button" onClick={() => { setOpen(false); toggle.current?.focus(); }}>Valider</button></div>
      </div>}
    </div>
    <button type="submit" className="primary" disabled={tooMany}>Voir les itinéraires <ArrowRight size={19} /></button>
    {tooMany && <p role="alert">Prévoyez au moins {dayLabel(stops.length + 1)} ou retirez une étape dans « Autres villes ».</p>}
  </form>;
}
