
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
  useJourneySync();
  const { hash, key } = useLocation();
  // La clé change également lorsqu’on reprend le même lien après avoir défilé.
  useEffect(() => {
    const target = document.getElementById(hash.slice(1));
    if (target) {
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
        {(["tanger", "chefchaouen", "casablanca", "essaouira"] as const).map(city =>
          <Route key={city} path={"/" + city} element={<CityPage key={city} city={city} />} />)}
        <Route path="/arts" element={<Arts />} />
        <Route path="/music" element={<Music />} />
        <Route path="/cinema" element={<Cinema />} />
        <Route path="/circuit" element={<Circuit />} />
        <Route path="/about" element={<About />} />
        <Route path="/collection" element={<Collection />} />
        {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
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
      <BrowserRouter>
        <SiteRoutes />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
