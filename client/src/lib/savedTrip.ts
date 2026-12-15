import { z } from "zod";
import { parseChoice, suggestions } from "./trip.ts";
import { ApiError } from "../services/api.ts";
import {
  cachedPlan, checkPlan, deleteJourney, loadJourney, optimize, putJourney,
  type Choice, type Preview,
} from "../services/journeyService.ts";

const key = "rihla.trip";
const syncKey = key + ".sync";
const metadata = z.object({
  query: z.string(),
  revision: z.string().optional(),
  plan: cachedPlan.optional(),
  pending: z.enum(["save", "remove"]).optional(),
  preview: z.object({ tag: z.string(), catalogVersion: z.number(), plannerVersion: z.number() }).optional(),
});

type State = {
  saved: Choice | null;
  revision?: string;
  pending?: "save" | "remove";
  preview?: Preview;
  status: "checking" | "idle" | "writing" | "offline" | "conflict" | "review";
};

function restore(storage?: Storage): State {
  const initial: State = { saved: null, status: "checking" };
  let choice: ReturnType<typeof parseChoice>;
  try {
    const query = storage?.getItem(key) ?? "";
    choice = parseChoice(query);
    const raw = storage?.getItem(syncKey);
    const meta = raw && metadata.parse(JSON.parse(raw));
    if (meta && !query && meta.query === "" && meta.pending === "remove") {
      return { ...initial, pending: "remove", revision: meta.revision };
    }
    if (choice && meta && meta.query === query && meta.plan && meta.pending !== "remove") {
      const plan = checkPlan(choice.trip, meta.plan as Choice["plan"]);
      return { ...initial, saved: { ...choice, plan }, revision: meta.revision,
        pending: meta.pending, preview: meta.preview as Preview };
    }
  } catch { /* Un ancien lien reste lisible même si les métadonnées sont indisponibles. */ }
  if (choice) initial.saved = { ...choice, plan: suggestions(choice.trip)[choice.index] };
  return initial;
}

function persist(storage: Storage | undefined, state: State) {
  try {
    const { saved, revision, pending, preview } = state;
    // La clé historique contient exclusivement la requête partageable.
    if (saved) storage?.setItem(key, saved.query);
    else storage?.removeItem(key);
    if (pending || revision) {
      storage?.setItem(syncKey, JSON.stringify({
        query: saved?.query ?? "", plan: saved?.plan, revision, pending, preview,
      }));
    } else storage?.removeItem(syncKey);
  } catch { /* Si le stockage est bloqué, conserver l'état en mémoire. */ }
}

export function samePlan(a: Choice["plan"], b: Choice["plan"]) {
  return JSON.stringify(a) === JSON.stringify(b);
}

const api = { loadJourney, optimize, putJourney, deleteJourney };

export function createTripStore(storage?: Storage, service = api) {
  let state = restore(storage);
  const listeners = new Set<() => void>();
  let running: Promise<void> | undefined;
  let queued = false;

  function publish(next: State, write = true) {
    state = next;
    if (write) persist(storage, state);
    listeners.forEach(notify => notify());
  }

  function accept(remote: Awaited<ReturnType<typeof loadJourney>>) {
    publish({ saved: remote, revision: remote?.tag, status: "idle" });
  }

  async function reconcile(op: State) {
    try {
      const remote = await service.loadJourney();
      if (op !== state) return;
      if (!op.pending) {
        // Les voyages antérieurs à la migration ne sont jamais envoyés automatiquement.
        if (op.saved && (!op.revision || !remote)) publish({ saved: op.saved, status: "idle" });
        else accept(remote);
        return;
      }
      if ((!remote && op.pending === "remove") ||
          (remote && remote.query === op.saved?.query && samePlan(remote.plan, op.saved.plan))) {
        // Une réponse perdue après une écriture réussie ne doit pas relancer la modification.
        accept(remote);
        return;
      }
      if (remote?.tag !== op.revision) {
        publish({ ...op, status: "conflict" }, false);
        return;
      }

      let result: typeof remote = null;
      if (op.pending === "remove") {
        await service.deleteJourney(remote.tag);
      } else {
        let preview = op.preview;
        if (!preview) {
          const comparison = await service.optimize(op.saved.trip);
          if (op !== state) return;
          if (!samePlan(op.saved.plan, comparison.plans[op.saved.index])) {
            publish({ ...op, status: "review" }, false);
            return;
          }
          preview = comparison.preview;
        }
        result = await service.putJourney(op.saved, preview, op.revision);
      }
      if (op === state) accept(result);
      // Un second clic pendant l'écriture doit s'appliquer à la nouvelle révision.
      else if (queued && state.pending) publish({ ...state, revision: result?.tag });
    } catch (error) {
      if (op !== state) return;
      const status = error instanceof ApiError && error.status === 412 ? "conflict"
        : error instanceof ApiError && error.status === 409 ? (op.pending === "remove" ? "conflict" : "review")
        : "offline";
      publish({ ...op, status }, false);
    }
  }

  function sync() {
    if (running) {
      queued = true;
      return running;
    }
    running = (async () => {
      do {
        queued = false;
        await reconcile(state);
      } while (queued);
      running = undefined;
    })();
    return running;
  }

  return {
    getSnapshot: () => state,
    subscribe(notify: () => void) {
      listeners.add(notify);
      return () => { listeners.delete(notify); };
    },
    sync,
    save(saved: Choice, preview?: Preview) {
      publish({ saved, revision: state.revision, pending: "save", status: "writing", preview });
      return sync();
    },
    remove() {
      publish({ saved: null, revision: state.revision, pending: "remove", status: "writing" });
      return sync();
    },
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
      if (event.key === key || event.key === syncKey || event.key === null) {
        const next = restore(storage);
        publish({ ...next, status: next.pending ? "writing" : "idle" }, false);
      }
    },
  };
}
