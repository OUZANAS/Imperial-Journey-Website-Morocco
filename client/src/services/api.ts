// Le statut HTTP permet à la synchronisation de distinguer un conflit de révision d’une panne réseau.
export class ApiError extends Error {
  status: number;
  constructor(status: number) {
    super("API response " + status);
    this.status = status;
  }
}

type Options = {
  method?: "POST" | "PUT" | "DELETE";
  body?: unknown;
  headers?: Record<string, string>;
  signal?: AbortSignal;
};

/** Centralise les appels JSON à Express et renvoie le contenu, les en-têtes et le statut HTTP. */
export async function request(path: string, { method, body, headers, signal }: Options = {}) {
  // Le même contrôleur peut interrompre fetch à la demande de React Query ou après six secondes.
  const controller = new AbortController();
  const abort = () => controller.abort();
  const timer = setTimeout(abort, 6000);
  signal?.addEventListener("abort", abort);
  // Un signal déjà annulé ne déclenchera pas un nouvel événement pour l’écouteur ajouté ci-dessus.
  if (signal?.aborted) abort();
  try {
    // En développement, Vite relaie /api vers Express. Sans méthode explicite, fetch effectue un GET.
    const response = await fetch("/api/" + path, {
      // Le navigateur joint le cookie du voyage aux requêtes de même origine dont le chemin correspond.
      method, signal: controller.signal, credentials: "same-origin",
      // Content-Type décrit le corps JSON envoyé. Les en-têtes supplémentaires portent les conditions de version.
      headers: { Accept: "application/json", ...(body && { "Content-Type": "application/json" }), ...headers },
      body: body ? JSON.stringify(body) : undefined,
    });
    // fetch peut réussir à recevoir une réponse 404 ou 503. Le test de ok transforme ces statuts en erreurs.
    if (!response.ok) throw new ApiError(response.status);
    // DELETE répond 204 sans contenu. Lire du JSON dans une réponse vide déclencherait une erreur.
    const data: unknown = response.status === 204 ? undefined : await response.json();
    return { data, headers: response.headers, status: response.status };
  } finally {
    // Le nettoyage s’exécute aussi si la requête échoue ou si la lecture du JSON est interrompue.
    clearTimeout(timer);
    signal?.removeEventListener("abort", abort);
  }
}

/** Lit la version du catalogue ou du planificateur pour vérifier que les données reçues sont compatibles. */
export function version(headers: Headers, name: "Catalog" | "Planner") {
  const value = Number(headers.get("X-" + name + "-Version"));
  // Un en-tête absent devient 0 après conversion et échoue donc au contrôle des entiers positifs.
  if (!Number.isSafeInteger(value) || value < 1) throw new Error("Missing version");
  return value;
}
