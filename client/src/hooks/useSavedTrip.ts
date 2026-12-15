import { useEffect, useSyncExternalStore } from "react";
import { createTripStore } from "@/lib/savedTrip";

function browserStorage() {
  try { return window.localStorage; } catch { return undefined; }
}

const store = createTripStore(browserStorage());

// Un seul cycle de synchronisation pour la barre de navigation, les guides et le circuit.
export function useJourneySync() {
  useEffect(() => {
    const refresh = () => { void store.sync(); };
    refresh();
    window.addEventListener("online", refresh);
    window.addEventListener("focus", refresh);
    window.addEventListener("storage", store.storageChanged);
    return () => {
      window.removeEventListener("online", refresh);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("storage", store.storageChanged);
    };
  }, []);
}

export function useSavedTrip() {
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot);
  return { ...state, save: store.save, remove: store.remove, retry: store.sync, loadLatest: store.loadLatest };
}
