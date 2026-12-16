import { useEffect, useSyncExternalStore } from "react";
import { createTripStore } from "@/lib/savedTrip";

// Un navigateur peut refuser l’accès au stockage. Le voyage reste alors disponible en mémoire dans cet onglet.
function browserStorage() {
  try { return window.localStorage; } catch { return undefined; }
}

// La création au niveau du module garde la même instance entre les rendus et les changements de page.
const store = createTripStore(browserStorage());

// Un seul cycle de synchronisation pour la barre de navigation, les guides et le circuit.
export function useJourneySync() {
  useEffect(() => {
    const refresh = () => { void store.sync(); };
    // Vérifie le voyage dès le montage, puis réessaie au retour du réseau ou du visiteur dans l’onglet.
    refresh();
    window.addEventListener("online", refresh);
    window.addEventListener("focus", refresh);
    // Les autres onglets de même origine signalent les modifications de localStorage par cet événement.
    window.addEventListener("storage", store.storageChanged);
    // Le nettoyage évite de multiplier les écouteurs si le composant est remonté.
    return () => {
      window.removeEventListener("online", refresh);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("storage", store.storageChanged);
    };
  }, []);
}

/** Expose aux composants le voyage actuel et les actions de sauvegarde, de retrait et de résolution des conflits. */
export function useSavedTrip() {
  // React relit getSnapshot après chaque notification de subscribe et met à jour les vues concernées.
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot);
  return { ...state, save: store.save, remove: store.remove, retry: store.sync, loadLatest: store.loadLatest };
}
