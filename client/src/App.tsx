
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { CityPage } from "./components/CityDetails";
import Index from "./pages/Index";
import Fes from "./pages/Fes";
import Meknes from "./pages/Meknes";
import Rabat from "./pages/Rabat";
import Marrakech from "./pages/Marrakech";
import NotFound from "./pages/NotFound";
import { useEffect } from "react";
import Arts from "./pages/Arts";
import Music from "./pages/Music";
import Cinema from "./pages/Cinema";
import Circuit from "./pages/Circuit";
import About from "./pages/About";
import Collection from "./pages/Collection";
import { useJourneySync } from "./hooks/useSavedTrip";

// Un seul client de cache est partagé entre les rendus du fournisseur React Query.
const queryClient = new QueryClient();

const SiteRoutes = () => {
  // Le routeur reste monté entre deux pages. Une seule écoute suffit pour synchroniser le voyage du navigateur.
  useJourneySync();
  // hash indique la section à atteindre, par exemple #atelier. key identifie la navigation dans l’historique.
  const { hash, key } = useLocation();
  // La clé change également lorsqu’on reprend le même lien après avoir défilé.
  useEffect(() => {
    // Retire le # pour chercher l’élément une fois la nouvelle page rendue.
    const target = document.getElementById(hash.slice(1));
    // Une ancre valide mène à la section demandée. Les autres navigations reviennent en haut de page.
    if (target) {
      // Sépare le focus clavier du défilement pour éviter que le navigateur déplace deux fois la page.
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: "start" });
    } else window.scrollTo({ top: 0, behavior: "instant" });
  }, [key, hash]);

  return (
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/fes" element={<Fes />} />
        <Route path="/meknes" element={<Meknes />} />
        <Route path="/rabat" element={<Rabat />} />
        <Route path="/marrakech" element={<Marrakech />} />
        {/* Ces quatre villes utilisent le même guide. La clé de la ville réinitialise le lecteur et le jeu au changement de guide. */}
        {(["tanger", "chefchaouen", "casablanca", "essaouira"] as const).map(city =>
          <Route key={city} path={"/" + city} element={<CityPage key={city} city={city} />} />)}
        <Route path="/arts" element={<Arts />} />
        <Route path="/music" element={<Music />} />
        <Route path="/cinema" element={<Cinema />} />
        <Route path="/circuit" element={<Circuit />} />
        <Route path="/about" element={<About />} />
        <Route path="/collection" element={<Collection />} />
        {/* Le chemin générique affiche l’écran de récupération si aucune page ne correspond à l’URL. */}
        <Route path="*" element={<NotFound />} />
      </Routes>
  );
};

// Ces fournisseurs enveloppent toutes les routes ; les pages partagent les mêmes outils d’interface.
const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      {/* BrowserRouter suit l’adresse et l’historique du navigateur pour remplacer la page sans recharger le site. */}
      <BrowserRouter>
        <SiteRoutes />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
