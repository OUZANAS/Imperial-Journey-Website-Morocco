/** Renvoie une erreur 404 en JSON si aucun routeur n’a traité la méthode et l’URL demandées. */
export function notFound(_request, response) {
  // Une URL inconnue arrive ici. Les contrôleurs traitent eux-mêmes les fiches absentes sur une route valide.
  response.status(404).json({ error: "Route not found" });
}
