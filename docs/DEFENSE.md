# Guide de soutenance

Le [guide technique en PDF](GUIDE-TECHNIQUE.pdf) et sa [version éditable](AUDIT-ACTUEL.md) détaillent les fonctions, les algorithmes et les résultats de vérification.

## Démonstration en cinq minutes

Démarrer Vite et Express avec les commandes du README. Ouvrir `http://localhost:5173`.

| Temps | Action | Résultat à montrer |
| --- | --- | --- |
| 0:00–0:45 | Sur l’accueil, parcourir les quatre cartes, ouvrir **Villes** puis **Fès** | La navigation indique la section active. La fiche reprend la même grille éditoriale avec un accent vert. |
| 0:45–1:25 | Cliquer sur **Explorer Fès**, puis ouvrir **Bois Sculpté** dans les onglets | Le lien descend à l’introduction. Le deuxième onglet affiche son contenu et peut être sélectionné avec les flèches du clavier. |
| 1:25–2:10 | Ouvrir **Villes → Meknès**. Dans « Jouer à l’atelier », échanger les fragments de Bab Mansour en sélectionnant deux cases à la fois | La façade complète révèle la leçon. **Rejouer** change le mélange et rend le focus au jeu. |
| 2:10–3:10 | Ouvrir **Circuit impérial → Voir les étapes**, puis sélectionner **Rabat** | La troisième étape, le point sur la carte et le détail de Rabat concordent. Le titre annonce un aperçu et l’ordre reste fixe. |
| 3:10–4:00 | Ouvrir **Carnet de voyage**. Rechercher `medersa`, choisir **Rabat**, puis cliquer sur **Réinitialiser** | Le répertoire affiche un résultat, un état vide, puis les 14 entrées. Le carnet sauvegardé est prévu pour une phase ultérieure. |
| 4:00–5:00 | Ouvrir `http://localhost:5173/api/health`, puis montrer le contrat dans [API.md](API.md) | Le proxy Vite renvoie `{"status":"ok"}`. Expliquer le futur appel d’optimisation et le statut du stockage. |

## Architecture de l’interface

- `App.tsx` conserve les routes React Router et le chemin générique 404. `Navbar.tsx` et `Footer.tsx` partagent les destinations dans `navigation.ts` et la signature visuelle dans `SiteBrand.tsx`.
- `EditorialHeader.tsx` affiche l’introduction, l’action principale et la légende. `EditorialPhoto.tsx` délègue à ArticleImage le choix de résolution et le message de secours. `CityDetails.tsx` réutilise l’introduction et l’appel vers le circuit. Les connaissances propres à chaque ville restent dans sa page. Les sources des photographies figurent dans les [crédits](PHOTOS.md).
- `index.css` définit les couleurs communes. `editorial.css` définit les grilles et les accents avec `--city-accent`. Une classe stable comme `city-rabat` fixe la couleur et ses descendants l’héritent.
- `InteractiveSection.tsx` affiche directement son contenu. Une transition de couleur confirme le survol et un bref déplacement accompagne le changement de panneau. Les règles `prefers-reduced-motion` neutralisent ces mouvements. Le circuit consulte aussi la préférence dans JavaScript et nettoie sa minuterie. À Rabat, la progression dépend des lettres choisies.
- `Circuit.tsx` stocke l’ordre fixe dans `presetRoute`. La liste suit cet ordre, et les coordonnées produisent les points du SVG. Le même index sélectionne le bouton, le détail et le point sur la carte. La carte reste un schéma sans distances.
- `Collection.tsx` stocke la recherche, la ville et la catégorie dans `useState`. Les gestionnaires d’événements mettent ces valeurs à jour. Les résultats et leur nombre sont recalculés pendant le rendu. Le score de Meknès est aussi dérivé des placements.

## Questions possibles

- **Que fait `useState` ?** Il conserve une valeur entre deux rendus. Son setter demande à React de recalculer l’interface.
- **Quelle différence entre props et état ?** Les props transmettent au composant les valeurs de son parent. L’état représente les valeurs qui évoluent lors de l’interaction, par exemple la ville sélectionnée dans le circuit.
- **Comment un événement change-t-il l’écran ?** Le clic transmet l’index au setter. Le nouveau rendu applique `aria-pressed` au bouton et met à jour le détail. Un filtre utilise `event.target.value`.
- **Comment fonctionne la navigation ?** `BrowserRouter` suit l’historique du navigateur. `Link` et `NavLink` changent sa route en conservant le document. En production, le serveur statique renvoie `index.html` pour une URL comme `/fes`.
- **Pourquoi des variables CSS ?** La même couleur s’applique aux éléments du circuit et de la fiche via l’héritage. Un point SVG utilise la couleur avec `fill` ou `stroke`.
- **Pourquoi utiliser SVG ?** Le `viewBox` fixe le repère et le navigateur redimensionne le dessin. Une polyligne relie les positions dans l’ordre du tableau.
- **Comment respecter la réduction du mouvement ?** Le CSS réduit la durée des transitions. `matchMedia` permet aussi de supprimer les changements automatiques côté JavaScript.
- **Où brancher Fetch ?** La future action d’un formulaire de planification enverra les villes choisies, le départ et l’option de retour à `POST /api/journeys/optimize`. Vérifier `response.ok` avant de lire le JSON, puis alimenter la liste et le SVG depuis les étapes renvoyées. L’aperçu actuel reste alimenté par son tableau local.
- **Quel est le rôle de Haversine ?** Calculer la distance à vol d’oiseau entre deux coordonnées. Le futur service comparerait au plus six ordres pour quatre villes avec départ imposé. En mode boucle, ce service additionnerait aussi le retour au départ. L’API de santé actuelle vérifie le processus Express.

Voir le [plan de l’algorithme](ALGORITHM.md) et le [contrat HTTP](API.md).
