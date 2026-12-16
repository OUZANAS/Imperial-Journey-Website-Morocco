import { z } from "zod";
import { parseChoice, suggestions } from "./trip.ts";
import { ApiError } from "../services/api.ts";
import {
  cachedPlan, checkPlan, deleteJourney, loadJourney, optimize, putJourney,
  type Choice, type Preview,
} from "../services/journeyService.ts";

// Le lien et les informations de synchronisation ont des clés séparées pour conserver les anciens voyages.
const key = "rihla.trip";
const syncKey = key + ".sync";
// Zod contrôle aussi le contenu de localStorage, qui peut provenir d’une version antérieure du site.
const metadata = z.object({
  query: z.string(),
  // revision contient l’ETag du voyage enregistré. preview décrit les propositions vues lors du choix.
  revision: z.string().optional(),
  plan: cachedPlan.optional(),
  // pending mémorise une écriture à terminer, même si le visiteur recharge la page hors ligne.
  pending: z.enum(["save", "remove"]).optional(),
  preview: z.object({ tag: z.string(), catalogVersion: z.number(), plannerVersion: z.number() }).optional(),
});

type State = {
  saved: Choice | null;
  revision?: string;
  pending?: "save" | "remove";
  preview?: Preview;
  // Une révision concurrente entraîne conflict. Des propositions modifiées demandent une vérification avec review.
  status: "checking" | "idle" | "writing" | "offline" | "conflict" | "review";
};

/** Restaure immédiatement la copie locale pendant que l’application vérifie le voyage sur le serveur. */
function restore(storage?: Storage): State {
  const initial: State = { saved: null, status: "checking" };
  let choice: ReturnType<typeof parseChoice>;
  try {
    const query = storage?.getItem(key) ?? "";
    choice = parseChoice(query);
    const raw = storage?.getItem(syncKey);
    // JSON.parse relit le texte stocké. metadata.parse vérifie ensuite la structure de l’objet obtenu.
    const meta = raw && metadata.parse(JSON.parse(raw));
    // Une suppression en attente doit survivre à la disparition du lien pour éviter de restaurer le voyage supprimé.
    if (meta && !query && meta.query === "" && meta.pending === "remove") {
      return { ...initial, pending: "remove", revision: meta.revision };
    }
    // Le parcours en cache n’est réutilisable que s’il correspond encore au lien enregistré.
    if (choice && meta && meta.query === query && meta.plan && meta.pending !== "remove") {
      const plan = checkPlan(choice.trip, meta.plan as Choice["plan"]);
      return { ...initial, saved: { ...choice, plan }, revision: meta.revision,
        pending: meta.pending, preview: meta.preview as Preview };
    }
  } catch { /* Un ancien lien reste lisible même si les métadonnées sont indisponibles. */ }
  // Pour un ancien lien sans parcours en cache, reconstitue localement la proposition choisie.
  if (choice) initial.saved = { ...choice, plan: suggestions(choice.trip)[choice.index] };
  return initial;
}

/** Conserve le choix et les opérations à reprendre dans le stockage du navigateur, lorsqu’il est accessible. */
function persist(storage: Storage | undefined, state: State) {
  try {
    const { saved, revision, pending, preview } = state;
    // La clé historique contient exclusivement la requête partageable.
    if (saved) storage?.setItem(key, saved.query);
    else storage?.removeItem(key);
    // Conserve la révision après une sauvegarde et les informations nécessaires pour réessayer une écriture.
    if (pending || revision) {
      storage?.setItem(syncKey, JSON.stringify({
        query: saved?.query ?? "", plan: saved?.plan, revision, pending, preview,
      }));
    } else storage?.removeItem(syncKey);
  } catch { /* Si le stockage est bloqué, conserver l'état en mémoire. */ }
}

/** Compare aussi les lieux et les dates. Deux parcours avec la même URL peuvent avoir des contenus différents. */
export function samePlan(a: Choice["plan"], b: Choice["plan"]) {
  return JSON.stringify(a) === JSON.stringify(b);
}

const api = { loadJourney, optimize, putJourney, deleteJourney };

/** Partage un seul état de voyage entre les pages. Les tests peuvent fournir leur propre stockage et leur propre API. */
export function createTripStore(storage?: Storage, service = api) {
  let state = restore(storage);
  // Les composants abonnés recevront une notification à chaque nouvelle version de l’état.
  const listeners = new Set<() => void>();
  // running représente la synchronisation en cours. queued signale qu’une autre action est arrivée pendant l’attente.
  let running: Promise<void> | undefined;
  let queued = false;

  /** Remplace l’état, le conserve si nécessaire et prévient React. write=false permet une mise à jour en mémoire seule. */
  function publish(next: State, write = true) {
    state = next;
    if (write) persist(storage, state);
    listeners.forEach(notify => notify());
  }

  /** Adopte la réponse du serveur et efface l’opération en attente en reconstruisant un état au repos. */
  function accept(remote: Awaited<ReturnType<typeof loadJourney>>) {
    publish({ saved: remote, revision: remote?.tag, status: "idle" });
  }

  /** Compare le dernier choix local au voyage en base avant de décider s’il reste une écriture à effectuer. */
  async function reconcile(op: State) {
    try {
      const remote = await service.loadJourney();
      // Une autre action a pu remplacer l’état pendant le GET. Dans ce cas, cette réponse est déjà dépassée.
      if (op !== state) return;
      if (!op.pending) {
        // Les voyages antérieurs à la migration ne sont jamais envoyés automatiquement.
        if (op.saved && (!op.revision || !remote)) publish({ saved: op.saved, status: "idle" });
        else accept(remote);
        return;
      }
      // Une suppression déjà appliquée ou un parcours identique signifie que le serveur reflète déjà le choix local.
      if ((!remote && op.pending === "remove") ||
          (remote && remote.query === op.saved?.query && samePlan(remote.plan, op.saved.plan))) {
        // Une réponse perdue après une écriture réussie ne doit pas relancer la modification.
        accept(remote);
        return;
      }
      // Un autre onglet a pu écrire entre-temps. On laisse le visiteur choisir quand charger la version distante.
      if (remote?.tag !== op.revision) {
        publish({ ...op, status: "conflict" }, false);
        return;
      }

      let result: typeof remote = null;
      if (op.pending === "remove") {
        // La suppression ne concerne que la révision que le serveur vient de confirmer.
        await service.deleteJourney(remote.tag);
      } else {
        let preview = op.preview;
        // Un parcours calculé hors ligne ne possède pas encore l’empreinte des propositions du serveur.
        if (!preview) {
          const comparison = await service.optimize(op.saved.trip);
          if (op !== state) return;
          // Si le contenu a changé, la page Circuit permet de revoir le résultat avant de confirmer l’enregistrement.
          if (!samePlan(op.saved.plan, comparison.plans[op.saved.index])) {
            publish({ ...op, status: "review" }, false);
            return;
          }
          preview = comparison.preview;
        }
        // Le PUT associe le choix, l’empreinte des propositions et la révision éventuelle du voyage existant.
        result = await service.putJourney(op.saved, preview, op.revision);
      }
      // Seule l’action encore courante peut remplacer le choix affiché par le résultat de l’écriture.
      if (op === state) accept(result);
      // Un second clic pendant l'écriture doit s'appliquer à la nouvelle révision.
      else if (queued && state.pending) publish({ ...state, revision: result?.tag });
    } catch (error) {
      if (op !== state) return;
      // 412 indique une condition de version non satisfaite. Pour un PUT, 409 invite à revoir les propositions.
      const status = error instanceof ApiError && error.status === 412 ? "conflict"
        : error instanceof ApiError && error.status === 409 ? (op.pending === "remove" ? "conflict" : "review")
        : "offline";
      publish({ ...op, status }, false);
    }
  }

  /** Exécute une seule synchronisation à la fois et reprend le dernier état si un autre clic survient. */
  function sync() {
    if (running) {
      // Les appels simultanés partagent la promesse en cours pour éviter deux écritures en parallèle.
      queued = true;
      return running;
    }
    running = (async () => {
      do {
        queued = false;
        // À chaque passage, utilise l’état le plus récent pour respecter le dernier choix du visiteur.
        await reconcile(state);
      } while (queued);
      running = undefined;
    })();
    return running;
  }

  return {
    // useSyncExternalStore relit cet objet après une notification et se désabonne au démontage du composant.
    getSnapshot: () => state,
    subscribe(notify: () => void) {
      listeners.add(notify);
      return () => { listeners.delete(notify); };
    },
    sync,
    save(saved: Choice, preview?: Preview) {
      // L’interface affiche le choix dès le clic, avant la confirmation du serveur.
      publish({ saved, revision: state.revision, pending: "save", status: "writing", preview });
      return sync();
    },
    remove() {
      // Masque le voyage localement tout en gardant sa révision pour le DELETE, y compris après une panne.
      publish({ saved: null, revision: state.revision, pending: "remove", status: "writing" });
      return sync();
    },
    // Après un conflit, le visiteur peut choisir de remplacer son état local par la dernière version du serveur.
    async loadLatest() {
      const op = state;
      try {
        const latest = await service.loadJourney();
        if (op === state) accept(latest);
      } catch {
        if (op === state) publish({ ...op, status: "offline" }, false);
      }
    },
    storageChanged(event: StorageEvent) {
      // L’événement storage provient d’un autre onglet. Une clé nulle correspond à un effacement global.
      if (event.key === key || event.key === syncKey || event.key === null) {
        const next = restore(storage);
        // write=false évite de réécrire le changement que cet onglet vient de recevoir.
        publish({ ...next, status: next.pending ? "writing" : "idle" }, false);
      }
    },
  };
}
