import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useSearchParams, useNavigate } from "react-router-dom";
import { ArrowRight, Check, Gamepad2, Pencil, Bookmark } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useCatalog } from "@/hooks/useCatalog";
import { useSavedTrip } from "@/hooks/useSavedTrip";
import { useSuggestions } from "@/hooks/useSuggestions";
import { samePlan } from "@/lib/savedTrip";
import { dayLabel, parseTrip, tripChoice, tripQuery } from "@/lib/trip";
import "./circuit.css";

/** Relie la comparaison des trois propositions à la consultation et à la sauvegarde du voyage choisi. */
export default function Circuit() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  // Le lien partagé suffit à reconstruire le voyage. useMemo évite de le relire si les paramètres sont inchangés.
  const trip = useMemo(() => parseTrip(params), [params]);
  const { cityStories } = useCatalog();
  // proposals contient les parcours à afficher et preview identifie la réponse reçue de l’API.
  const { plans: proposals, preview, refresh } = useSuggestions(trip);
  // Cet état est aussi lu par la barre de navigation et les guides de ville.
  const { saved, revision, status, pending, save, remove, retry, loadLatest } = useSavedTrip();
  const [review, setReview] = useState("");
  // Les cartes sont numérotées de 1 à 3 à l’écran. L’URL utilise les indices 0 à 2 et revient à 0 par défaut.
  const index = [1, 2].includes(Number(params.get("option"))) ? Number(params.get("option")) : 0;
  useEffect(() => { document.title = "Mes itinéraires — Rihla"; }, []);
  // Sur /circuit sans paramètres, attend la première vérification du cookie avant de décider où rediriger.
  if (!trip && !params.size && !saved && status === "checking") {
    return <><Navbar /><main className="shell comparison" role="status">Recherche de votre voyage…</main><Footer /></>;
  }
  // Un accès direct peut rouvrir le voyage enregistré. Un lien invalide ramène au formulaire.
  if (!trip) return <Navigate replace to={!params.size && saved ? saved.url : "/#planifier"} />;
  const query = tripQuery(trip);
  const current = tripChoice(trip, index);
  // L’URL inclut l’option. Deux cartes d’une même recherche représentent donc deux choix distincts.
  const active = saved?.url === current.url;
  // Une nouvelle proposition devient visible après vérification de l’empreinte que le visiteur vient de demander.
  const reviewing = active && status === "review" && review === preview?.tag;
  // La fiche enregistrée reste fidèle à la visite choisie, même après une mise à jour du guide.
  const plans = proposals.map((item, i) =>
    !reviewing && saved?.index === i && tripQuery(saved.trip) === query ? saved.plan : item);
  const plan = plans[index];
  /** Enregistre la carte affichée en gardant les préférences qui permettront de rouvrir ce voyage. */
  const keep = () => {
    setReview("");
    // Transmet l’empreinte uniquement si le contenu affiché correspond à la proposition actuelle du serveur.
    void save({ ...current, plan }, samePlan(plan, proposals[index]) ? preview : undefined);
  };
  // Sur téléphone, le programme se trouve sous trois cartes empilées.
  const choose = (i: number) => {
    const anchor = window.matchMedia("(max-width: 760px)").matches ? "#programme" : "";
    // replace met à jour le lien partageable sans empiler chaque clic sur une carte dans l’historique.
    navigate("/circuit" + query + "&option=" + i + anchor, { replace: true });
  };
  return <>
    <Navbar />
    <main className="shell comparison">
      <div className="eyebrow">Au départ de {cityStories[trip.start].name} · {dayLabel(trip.days)}</div>
      <div className="row-title"><h1>Trois idées de voyage</h1>
        <Link to={"/" + query + "#planifier"}><Pencil size={16} />Modifier mes choix</Link></div>
      {/* aria-pressed indique quelle proposition alimente le détail du programme affiché plus bas. */}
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
          {/* Une carte déjà enregistrée redevient modifiable pendant la vérification d’une nouvelle proposition. */}
          <button className="primary" disabled={active && !reviewing} onClick={keep}>
            {active && !reviewing ? <><Check />Itinéraire enregistré</> : <><Bookmark />Garder ce voyage</>}
          </button></div>
        {/* Un ancien voyage local sans révision peut être synchronisé explicitement depuis ce bouton. */}
        {active && <p>Retrouvez ce parcours dans « Mon voyage » sur ce navigateur.{" "}
          {!revision && !pending && <><button className="forget" onClick={keep}>Synchroniser ce voyage</button>{" "}</>}
          <button className="forget" onClick={remove}>Retirer ce voyage</button>
        </p>}
        {/* Une opération hors ligne reste en attente. Le bouton réessaie la dernière sauvegarde ou suppression demandée. */}
        {pending && status === "offline" && <p role="status">
          {pending === "remove" ? "Voyage retiré de ce navigateur. Suppression sur le serveur en attente."
            : "Voyage conservé sur ce navigateur. Synchronisation en attente."}{" "}
          <button className="forget" onClick={retry}>Réessayer</button>
        </p>}
        {/* En cas de conflit, le visiteur peut récupérer la version modifiée dans un autre onglet. */}
        {status === "conflict" && <p role="status">Votre voyage a changé dans un autre onglet.{" "}
          <button className="forget" onClick={loadLatest}>Charger la dernière version</button>
        </p>}
        {active && status === "review" && <p role="status">
          {reviewing ? "Vérifiez le nouveau parcours avant de l’enregistrer." : <>Les propositions ont changé.{" "}
            <button className="forget" onClick={async () => {
              // Recharge les trois propositions avant de permettre la confirmation d’un parcours modifié.
              const result = await refresh();
              if (result.isSuccess) setReview(result.data.preview.tag);
            }}>Revoir les propositions</button></>}
        </p>}
        {plan.distance > 0 && <p>Environ {plan.distance} km à vol d’oiseau entre les étapes. Vérifiez les trajets et les horaires avant de partir.</p>}
        {/* Chaque étape fournit les dates et la balade retenue. Le guide de la ville fournit la photo et les liens. */}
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
