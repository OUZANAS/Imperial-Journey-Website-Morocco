import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useSearchParams, useNavigate } from "react-router-dom";
import { ArrowRight, Check, Gamepad2, Pencil, Bookmark } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { cityStories } from "@/components/cityStories";
import { dayLabel, parseTrip, savedTrip, saveTrip, suggestions, tripQuery } from "@/lib/trip";
import "./circuit.css";

export default function Circuit() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const trip = useMemo(() => parseTrip(params), [params]);
  const plans = useMemo(() => trip ? suggestions(trip) : [], [trip]);
  const [saved, setSaved] = useState(savedTrip);
  const index = [1, 2].includes(Number(params.get("option"))) ? Number(params.get("option")) : 0;
  useEffect(() => { document.title = "Mes itinéraires — Rihla"; }, []);
  if (!trip) return <Navigate replace to={!params.size && saved ? saved.url : "/#planifier"} />;
  const plan = plans[index];
  const query = tripQuery(trip);
  const current = query + "&option=" + index;
  const active = saved?.url === "/circuit" + current;
  // Sur téléphone, le programme se trouve sous trois cartes empilées.
  const choose = (i: number) => {
    const anchor = window.matchMedia("(max-width: 760px)").matches ? "#programme" : "";
    navigate("/circuit" + query + "&option=" + i + anchor, { replace: true });
  };
  return <>
    <Navbar />
    <main className="shell comparison">
      <div className="eyebrow">Au départ de {cityStories[trip.start].name} · {dayLabel(trip.days)}</div>
      <div className="row-title"><h1>Trois idées de voyage</h1>
        <Link to={"/" + query + "#planifier"}><Pencil size={16} />Modifier mes choix</Link></div>
      <div id="comparer" className="plan-tabs" role="group" aria-label="Comparer les propositions">
        {plans.map((item, i) => <button key={item.title} aria-pressed={index === i}
          onClick={() => choose(i)}>
          <strong>0{i + 1} · {item.title}</strong>
          <span>{item.legs.map(({ city }) => cityStories[city].name).join(" → ")}</span>
          <small>{item.legs.map(leg => leg.place[0]).join(" · ")}</small>
        </button>)}
      </div>
      <section id="programme" className="selected-trip" aria-live="polite">
        <div className="row-title"><h2>{plan.title}</h2>
          <button className="primary" disabled={active} onClick={() => { saveTrip(current); setSaved(savedTrip()); }}>
            {active ? <><Check />Itinéraire enregistré</> : <><Bookmark />Garder ce voyage</>}
          </button></div>
        {active && <p>Retrouvez ce parcours dans « Mon voyage » sur ce navigateur.{" "}
          <button className="forget" onClick={() => { saveTrip(""); setSaved(null); }}>Retirer ce voyage</button>
        </p>}
        {plan.distance > 0 && <p>Environ {plan.distance} km à vol d’oiseau entre les étapes. Vérifiez les trajets et les horaires avant de partir.</p>}
        <ol>{plan.legs.map(({ city, first, last, place }) => {
          const c = cityStories[city];
          return <li key={city}>
            <img src={"/photos/" + c.photo + "-480.jpg"} alt="" />
            <div>
              <b>{first === last ? "Jour " + first : "Jours " + first + " à " + last}</b>
              <h3><Link to={"/" + city}>{c.name} <ArrowRight size={20} /></Link></h3>
              <p><strong>{place[0]}</strong> · {place[1]}</p>
              <Link to={"/" + city + "#atelier"}><Gamepad2 size={18} />Jouer · {c.game}</Link>
            </div>
          </li>;
        })}</ol>
        <Link className="compare-again" to="#comparer">↑ Revoir les trois propositions</Link>
      </section>
      <Link className="site-action" to="/#planifier">Créer un autre voyage <ArrowRight size={17} /></Link>
    </main>
    <Footer />
  </>;
}
