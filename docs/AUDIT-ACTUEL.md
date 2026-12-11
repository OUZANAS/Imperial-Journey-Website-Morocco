# Voyage impérial au Maroc
Audit du code et guide de soutenance · 11 décembre 2026

## 01 · Ce que nous avons construit

Voyage impérial est un carnet culturel interactif consacré à Fès, Meknès, Rabat et Marrakech. Le visiteur découvre une ville, participe à son atelier, poursuit le circuit et recherche des lieux à visiter. Le client React porte aujourd’hui l’essentiel de cette expérience. Le serveur Express fournit une sonde de disponibilité.

### Une phrase pour ouvrir la présentation

« À Meknès, je peux reconstruire Bab Mansour avec deux clics par échange. La photo, les règles et le score sont traités dans le navigateur. Je peux ensuite montrer séparément la réponse HTTP de notre serveur. »

### Parcours de lecture

| Pages | Question du jury |
| --- | --- |
| 2–3 | Comment le projet démarre-t-il et comment une URL devient-elle une page ? |
| 4–5 | Comment fonctionnent le catalogue, la carte et le serveur ? |
| 6–7 | Quelles règles rendent les quatre jeux interactifs ? |
| 8 | Comment sont organisés les composants, les photos et les styles ? |
| 9–10 | Qu’a révélé l’audit et comment reproduire les vérifications ? |
| 11 | Comment faire la démonstration et répondre sur les évolutions prévues ? |

### Périmètre

Analyse de la copie de travail fondée sur `edabb70`, avec les nouveaux visuels et ateliers locaux. Revue des routes, fonctions, données, états React, effets, modules UI, styles, configurations, dépendances et contrat HTTP. Les modules générés et les bibliothèques externes sont identifiés par leur rôle. Les vérifications d’exécution concernent le projet local.

## 02 · Du lancement au premier écran

### Deux processus de développement

| Processus | Entrée | Responsabilité |
| --- | --- | --- |
| Client · Vite | `client/index.html` puis `src/main.tsx` | Sert le document, transforme TSX et CSS, recharge les modifications. Port 5173. |
| API · Node.js | `server/server.js` | Configure Express, répond aux requêtes HTTP et écoute sur la boucle locale. Port par défaut 5000. |

```
npm --prefix server start
npm --prefix client run dev
```

Chaque commande s’exécute dans un terminal distinct à la racine. Sur Windows, `npm.cmd` convient aussi. Les dépendances sont installées séparément avec `npm --prefix client ci` et `npm --prefix server ci` en utilisant leurs fichiers de verrouillage.

### La chaîne du rendu

1. Le navigateur reçoit `index.html` et trouve un élément portant l’identifiant `root`.
2. `createRoot(...).render(<App />)` monte l’application. Les imports de `index.css` et `editorial.css` appliquent le thème commun.
3. `App` installe le fournisseur de cache, les outils d’infobulles et de notifications, puis `BrowserRouter`. `SiteRoutes` sélectionne la page.
4. Au clic, un gestionnaire met à jour l’état. React réexécute le composant concerné et applique les changements au DOM. Les données éditoriales et les jeux sont disponibles localement.

### Ce que produit la compilation

`vite.config.js` configure React avec SWC, l’alias `@/` vers `client/src/` et le proxy de développement. PostCSS applique Tailwind et Autoprefixer. La commande de build écrit les fichiers à servir dans `client/dist/`. Le contrôle TypeScript se lance séparément. Pour des liens directs en production, l’hébergement doit servir les fichiers statiques existants, transmettre `/api` à Express et renvoyer `index.html` pour les routes de l’application.

## 03 · Routes et composants de navigation

| Destination | Fichier dans client/src/pages | Ce que le visiteur y fait |
| --- | --- | --- |
| / | Index.tsx | Choisir une ville, un dossier culturel ou le circuit. |
| /fes · /meknes | Fes.tsx · Meknes.tsx | Explorer les métiers ou monuments et jouer avec la rosace ou la façade. |
| /rabat · /marrakech | Rabat.tsx · Marrakech.tsx | Parcourir le patrimoine, composer une inscription ou un parfum. |
| /arts · /music · /cinema | Arts.tsx · Music.tsx · Cinema.tsx | Changer de panneau thématique puis rejoindre une ville. |
| /circuit · /collection | Circuit.tsx · Collection.tsx | Sélectionner une étape, animer le circuit ou filtrer les 14 lieux. |
| /about · chemin inconnu | About.tsx · NotFound.tsx | Lire les explications du projet ou revenir à l’accueil. |

`/credits-photos.html` est un document public indépendant. Les 11 routes nommées et le chemin générique sont déclarés dans `App.tsx`.

### Suivre un clic jusqu’au prochain atelier

`Navbar` utilise `mobileOpen` pour le menu mobile et `section` pour le groupe développé. `closeMenus` remet les deux valeurs à leur état initial. Un écouteur temporaire détecte le clic extérieur. Échap referme le niveau ouvert et rend le focus à son déclencheur.

`CityIntro` récupère le titre et l’image dans `cityStories`. Son lien interne `#atelier` conduit au jeu de la page. À la fin de l’atelier de Meknès, un `Link` demande `/rabat#atelier`. Après le rendu, l’effet de `SiteRoutes` donne le focus à la section et la fait défiler dans la fenêtre.

### Réutiliser une structure avec des données différentes

`navigation.ts` fournit la liste ordonnée des villes à la navigation et aux ateliers. `CityNext` trouve la ville courante avec `findIndex` et lit ses voisines. `EditorialHeader` compose titre, action et légende, puis met à jour `document.title`. `InteractiveSection` encadre le contenu transmis par `children`. Les onglets associent un déclencheur et un panneau par une valeur commune.

## 04 · Deux algorithmes visibles sur le site

### Rechercher dans le carnet

Dans `Collection.tsx`, les 14 fiches possèdent un identifiant, un nom, une ville, une catégorie et une description. `Set` extrait les catégories distinctes. Trois états conservent les choix du visiteur. Le résultat est dérivé des entrées à chaque rendu.

```
query = "  MÉDERSA  "       → searchText(query) = "medersa"
ville = "Fès"              → comparaison avec entry.city
catégorie = "Monument"     → comparaison avec entry.category
résultat                   → Medersa Bou Inania
```

`searchText` retire les espaces de bord, applique les minuscules françaises, décompose les caractères Unicode avec NFD et enlève les signes diacritiques. `filter` combine les trois critères avec ET. La recherche textuelle utilise `includes` sur le nom et la description. Changer la ville en Rabat vide cet exemple. `reset` efface les trois champs et rend les 14 fiches visibles. Le coût du parcours croît avec le nombre de fiches et la longueur des textes examinés.

### Synchroniser la carte et les étapes

`Circuit.tsx` définit `presetRoute` dans l’ordre Fès, Meknès, Rabat, Marrakech. `selected` est l’index commun au bouton actif, au point sur le SVG et à la fiche. Ainsi, sélectionner Rabat revient à choisir l’index 2 dans les trois vues.

```
x = 56 + (longitude + 8) × 80
y = 65 + (34,1 − latitude) × 57
prochain index = (index courant + 1) modulo 4
```

Les deux premières expressions placent les villes dans le repère du dessin. La troisième fait revenir la lecture de 3 à 0. En lecture, un intervalle avance toutes les 2,8 secondes. Une sélection manuelle arrête la lecture. L’effet nettoie l’intervalle et l’écoute de `prefers-reduced-motion` à la pause ou au démontage. La carte sert à expliquer l’ordre géographique du parcours.

## 05 · Le serveur et son contrat HTTP

### Lire server/server.js dans l’ordre

1. `import "dotenv/config"` charge l’environnement. `PORT` et `CLIENT_URL` ont des valeurs par défaut. `express()` crée l’application.
2. `app.use(cors({ origin: clientUrl }))` configure l’origine que le navigateur peut autoriser à lire une réponse inter-origines. Ce mécanisme relève du navigateur. Une future API avec comptes devra contrôler les autorisations côté serveur.
3. `app.get("/api/health", ...)` envoie un objet via `response.json`. Express le sérialise et renseigne son type de contenu.
4. Le middleware suivant renvoie un statut 404 et une erreur JSON aux requêtes qui arrivent jusqu’à lui.
5. `app.listen` écoute sur `127.0.0.1`. Son callback journalise l’adresse quand le processus est prêt.

| Requête locale vérifiée | Statut | Corps ou résultat |
| --- | --- | --- |
| GET 127.0.0.1:5000/api/health | 200 | {"status":"ok"} |
| GET 127.0.0.1:5173/api/health | 200 | Même JSON, transmis par le proxy Vite. |
| GET 127.0.0.1:5173/api/missing | 404 | {"error":"Route not found"} |
| GET 127.0.0.1:5173/missing | 200 | Vite sert le document de la SPA. React affiche ensuite la page introuvable. |

### Exercice de soutenance

Ouvrir la même requête de santé dans le navigateur puis dans Postman. Montrer la méthode, le chemin, le statut HTTP et le corps. Expliquer que la sonde vérifie la disponibilité d’Express. Elle ne mesure aucune connexion à une base. Une interface déjà chargée peut continuer à faire tourner les jeux pendant une interruption de l’API, car leurs événements modifient l’état React.

### Stockage dans cette version

Les fiches et itinéraires résident dans les modules du client. Les choix du joueur vivent en mémoire. Le modèle Supabase hérité se trouve dans `client/src/integrations/supabase/` et reste en dehors du graphe du client actif. Le modèle MongoDB et les futurs contrats de voyage sont décrits dans `docs/DATABASE.md` et `docs/API.md`.

## 06 · Les jeux de géométrie et d’observation

### Le contrat commun

`CityWorkshop.tsx` associe chaque ville à une consigne, une image, un indice, une leçon et un composant `Game`. Le parent possède `round` et `complete`. L’enfant reçoit le numéro de manche et un callback `onFinish`. Le parent peut ainsi afficher la conclusion sans connaître la règle de victoire du jeu.

Changer `key={round}` remonte le jeu avec son état initial. La clé de l’indice referme aussi le panneau au redémarrage. Des références DOM permettent de placer le focus sur la conclusion, puis sur le jeu quand on recommence.

### Fès · Rotation modulaire

Les cases sont lues de gauche à droite puis de haut en bas. Un entier de 0 à 3 représente un nombre de quarts de tour. Dans `TileStudio.rotate(index)`, `map` produit une copie et modifie uniquement la case choisie. Le CSS transforme son entier en angle en le multipliant par 90°.

```
Cible                     [0, 1, 3, 2]
Avant le dernier clic     [3, 1, 3, 2]
Rotation en case 0        (3 + 1) % 4 = 0
Après le clic             [0, 1, 3, 2]  → victoire
```

Le compteur additionne les cases bien orientées. La victoire est calculée sur le nouveau tableau. À cet instant, la variable du rendu précédent contient encore l’ancien plateau.

### Meknès · Permutation de quatre fragments

Dans `GatePuzzle.choose(index)`, le premier clic mémorise une position. Le second copie le tableau et échange ses deux valeurs. Exemple sur la première manche, avec des indices commençant à zéro : `[2,0,3,1] → [0,2,3,1] → [0,1,3,2] → [0,1,2,3]`. Les échanges portent sur (0,1), (1,3), puis (2,3).

L’invariant est simple : chaque fragment reste présent exactement une fois. Le jeu se termine quand `piece === index` partout. La colonne du fragment vaut `piece % 2` et la ligne vaut `Math.floor(piece / 2)`. Ces valeurs positionnent les quatre découpes CSS d’une même photographie.

## 07 · Les jeux de langue et de composition

### Rabat · Construire un préfixe valide

`LetterStudio` garde le mot en cours et un message de retour. Le modèle est الرباط. Le premier clic attendu est alif. Si le joueur propose bā’, la fonction `choose` actualise le message et conserve le mot. Après un bon choix, elle concatène le caractère puis compare le résultat au modèle.

```
Ordre des six choix : alif → lām → rā’ → bā’ → alif → ṭā’
Index attendu       : longueur du préfixe accepté
Victoire            : nouvelle chaîne identique au modèle
```

L’état conserve les caractères dans l’ordre de lecture. L’attribut `dir="rtl"` et le moteur de composition du navigateur donnent la présentation arabe. L’indexation par `word.length` convient à ces six lettres simples. Généraliser le jeu à des caractères composés demanderait de définir l’unité de saisie, par exemple un graphème.

### Marrakech · Une composition libre à trois couches

`PerfumeStudio` conserve trois indices de notes, l’étape affichée et le booléen `bottled`. Chaque couche propose deux ingrédients. `null` signifie « à choisir ». L’indice 0 est un véritable choix. Le compteur teste donc explicitement `note !== null`.

| Action | État des notes | Conséquence |
| --- | --- | --- |
| Commencer | [null, null, null] | La tête est la première couche disponible. |
| Choisir menthe, rose et santal | [1, 0, 0] | Les trois notes sont remplies. La mise en flacon devient disponible. |
| Revenir au cœur et choisir jasmin | [1, 1, 0] | La tête et le fond restent identiques. |
| Mettre en flacon | [1, 1, 0] | Le jeu verrouille l’accord, décrit le résultat et appelle onFinish. |

Il existe 2 × 2 × 2 = 8 accords. Le joueur expérimente une préférence personnelle. Le programme vérifie que les trois couches ont été composées. `Math.min(step + 1, 2)` empêche de dépasser la dernière étape.

### Question de recul

« Que coûte une action ? » Avec quatre cases, six lettres ou trois couches, les tailles sont bornées. Pour un plateau généralisé à n pièces, copier le tableau et vérifier toutes les positions coûte O(n) en temps et O(n) en espace temporaire. L’échange de deux valeurs seul est constant.

## 08 · Ressources, composants et outillage

### Comment une photo arrive à l’écran

1. Une page fournit un chemin du type `/photos/meknes.jpg` et un texte alternatif, ou une légende associée.
2. `ArticleImage` construit un `srcSet` de deux versions locales. `sizes` décrit la place prévue et le navigateur choisit une ressource suivant la largeur et la densité d’affichage.
3. `EditorialPhoto` signale le visuel principal comme prioritaire. Les visuels secondaires profitent du chargement différé. Les rapports d’aspect en CSS réservent une place avant le décodage.
4. En cas d’échec, `failedSource` mémorise le chemin et le composant affiche un message. La collection comprend 48 photographies et une couverture illustrée, chacune en deux tailles. Les crédits sont accessibles dans le pied de page.

### Cartographie du code réutilisé

| Ensemble | Rôle et exemple |
| --- | --- |
| Composants UI actifs | Huit modules : badge, button, card, tabs, tooltip, toast, toaster et sonner. Les primitives Radix gèrent notamment les interactions d’onglets. |
| Styles | index.css fixe le thème commun. editorial.css organise cartes et photos. circuit.css, collection.css et workshops.css couvrent les vues spécialisées. |
| Utilitaires | cn combine clsx et tailwind-merge. Le hook useToast diffuse les changements d’une petite liste aux abonnés. |
| Réserve UI | 41 autres modules UI existent sur disque, dont sidebar, form, chart et carousel. Ils restent hors du parcours d’imports de main.tsx. |
| Composants hérités | Hero, AnimatedHero, CityCard, AnimatedImageCard, OptimizedImage, AnimationHelper, FadeTransition et ParallaxBackground appartiennent à la génération précédente de l’interface. |

### Pourquoi distinguer dépendance, import et usage ?

Une entrée dans `package.json` rend une bibliothèque disponible. Un import la relie à un module. Un composant rendu lui donne un rôle dans une interaction. Le fournisseur React Query est monté dans `App`, alors que les pages actuelles lisent leurs tableaux locaux. De même, `AnimatedImageCard.tsx` décrit un zoom au survol, mais les cartes de l’accueil passent par `EditorialPhoto`.

## 09 · Audit du code et points à défendre

| Priorité | Constat vérifiable | Conséquence et suite proposée |
| --- | --- | --- |
| Haute pour la livraison | Les deux package.json proposent des commandes de développement, mais aucun script test. | Les contrôles Chrome ont été exécutés localement. Intégrer les règles de victoire, les filtres et les contrats HTTP à une suite versionnée. |
| Normale · qualité | ESLint signale trois erreurs : interfaces vides dans ui/command.tsx et ui/textarea.tsx, import require dans tailwind.config.ts. Sept avertissements Fast Refresh restent également présents. | Une CI exigeant un lint réussi s’arrêterait. Corriger ces déclarations et l’import lors d’un changement de maintenance. |
| Normale · typage | tsconfig.app.json désactive strict, noImplicitAny et noUnusedLocals. | La compilation actuelle accepte des cas qu’un mode strict signalerait. Durcir progressivement les options avec les tests correspondants. |
| Normale · données | Les villes sont décrites dans navigation.ts, cityStories.ts et presetRoute. Collection.tsx relie les couleurs aux noms de ville. | Renommer un libellé ou réordonner un seul tableau peut désynchroniser des écrans. Choisir une clé stable commune lors de la migration des données. |
| Normale · déploiement | Express écoute uniquement sur la boucle locale. Le proxy /api appartient au serveur de développement Vite. | Vérifier séparément le routage de production, l’accès à une URL de ville ouverte directement et l’accès à la sonde. |
| Faible · maintenance | Le graphe actif utilise 8 des 49 modules UI du dépôt. Deux moteurs de notification sont montés. | Inventorier les consommateurs avant toute suppression et mesurer le résultat sur le bundle. |
| Faible · console React | Sur /collection, React signale la propriété DOM fetchPriority transmise par EditorialPhoto à ArticleImage. Les photos se chargent. | Vérifier l’attribut émis et adapter son orthographe à la version React utilisée, puis contrôler la console en développement. |
| Faible · dépendances externes | Les images du site sont locales. Les vidéos intégrées et les polices distantes dépendent du réseau. | Pour la soutenance, démontrer d’abord les fonctions locales et vérifier la lecture vidéo sur le réseau de la salle. |

### Limites de la preuve

L’audit couvre la version locale et ses fichiers de verrouillage. Les parcours au clavier constituent des vérifications ciblées. Une certification d’accessibilité, une mesure de charge, un audit de déploiement distant et la validation historique de tout le contenu demanderaient des vérifications distinctes. La persistance et l’optimisation sont des évolutions fonctionnelles documentées.

## 10 · Contrôles reproductibles

| Contrôle | Commande ou méthode | Résultat observé |
| --- | --- | --- |
| Build de production | npm --prefix client run build | Réussi. JS principal 459,43 kB, soit 131,58 kB gzip selon Vite. |
| TypeScript | Depuis client, npx tsc --noEmit -p tsconfig.app.json. Répéter avec tsconfig.node.json. | Les deux contrôles réussissent. |
| Syntaxe serveur | node --check server/server.js | Réussi. |
| Analyse statique | npm --prefix client run lint | 3 erreurs et 7 avertissements. |
| Dépendances | npm --prefix client audit et npm --prefix server audit. Également exécutés avec --omit=dev. | Les rapports npm obtenus indiquent 0 avis dans chaque périmètre au moment du contrôle. |
| Intégration HTTP | GET de santé direct et via Vite, route API inconnue, route de page inconnue | Statuts et formats détaillés en page 5. |
| Jeux en Chrome privé | 1440, 390 et 320 pixels. Quatre jeux enchaînés | Indices, échange, saisie clavier, erreur de lettre, composition modifiable, focus et redémarrage vérifiés. |
| Images et routes en Chrome | 1440, 768, 390 et 320 pixels, panneaux de contenu inclus | 152 états contrôlés, 49 sources locales décodées, aucun débordement horizontal ni exception JavaScript relevés. |
| Filtrage du catalogue | Saisir MÉDERSA entouré d’espaces, choisir Rabat, puis réinitialiser. | Une fiche « Medersa Bou Inania », puis zéro, puis 14 résultats. |

### Comment l’inventaire a été établi

Le parcours débute à `main.tsx`, résout les imports relatifs et l’alias `@/`, et suit les modules locaux jusqu’à épuisement. Le graphe contient 41 fichiers avec les CSS importés. Les types effacés à la compilation et les paquets tiers sont hors de ce décompte. Les configurations, le serveur et la page statique de crédits ont été examinés séparément.

### Comment vérifier les annotations

Une comparaison avant/après a transpilé chaque module TS/TSX exécutable de `src` ainsi que le serveur et la configuration Vite en supprimant les commentaires. Les empreintes du JavaScript émis sont identiques. Ce contrôle complète les vérifications de build et de comportement. Les annotations expliquent surtout les règles, les données dérivées et le cycle de vie des écouteurs.

## 11 · Démonstration et questions du jury

### Un parcours de cinq minutes

1. Ouvrir l’accueil puis Meknès. Utiliser « Jouer à l’atelier ». Montrer la photo modèle, échanger deux fragments et expliquer pourquoi l’ensemble des pièces est conservé.
2. Terminer le puzzle, suivre le lien vers Rabat, proposer une lettre incorrecte puis la bonne. Montrer que le mot accepté reste un préfixe valide.
3. Ouvrir le carnet, rechercher « médersa », choisir Rabat puis réinitialiser. Relier le compteur affiché à la longueur du tableau filtré.
4. Sur le circuit, sélectionner Rabat puis lancer et arrêter la lecture. Montrer la correspondance entre bouton, carte et fiche.
5. Ouvrir `/api/health`, montrer la réponse JSON et situer la logique de chaque côté de la requête.

### Questions courtes, réponses précises

**Pourquoi copier les tableaux ?** Le nouveau tableau décrit le prochain état et conserve le précédent pour le rendu en cours. Le jeu peut immédiatement tester cette copie avant même le prochain affichage.

**Que reste-t-il après actualisation ?** Les données éditoriales sont relues depuis les modules. Les filtres, l’étape choisie et les manches reprennent leurs valeurs initiales. Un carnet durable demanderait une identité de voyage et une écriture persistante.

**Pourquoi la carte n’affiche-t-elle pas un trajet routier ?** Sa projection place quatre coordonnées dans un SVG. L’ordre provient du tableau prédéfini et aucune requête de guidage routier n’est effectuée.

**Quel algorithme est prévu pour optimiser le circuit ?** Le document `docs/ALGORITHM.md` propose de fixer le départ, de permuter les n − 1 autres villes et d’additionner les distances de Haversine des étapes consécutives, avec un retour facultatif. Quatre villes donnent 3! = 6 candidats. Le coût prévu est Θ(n × (n − 1)!) si chaque candidat est parcouru intégralement. La distance géographique serait une estimation en kilomètres. Cette fonction reste à implémenter côté serveur.

**Où montrer la preuve dans le dépôt ?** Ouvrir `components/games/Workshops.tsx` pour un calcul, `pages/Collection.tsx` pour un filtre, `pages/Circuit.tsx` pour l’effet de lecture et `server/server.js` pour une réponse HTTP.
