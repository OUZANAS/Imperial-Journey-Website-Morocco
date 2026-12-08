# Guide de soutenance

## Démonstration à ce stade

Présenter le site existant, ouvrir une page de ville et montrer `/api/health` directement puis via Vite. Expliquer le rôle de chacun des deux processus. Le circuit animé et la collection actuels servent de référence visuelle pour la migration.

## Fichiers d’entrée

| Fichier | Rôle et lignes à expliquer | Question possible |
| --- | --- | --- |
| `client/index.html` | Le conteneur `#root` reçoit l’application. Le script de type module charge le point d’entrée. Sans l’élément, le montage React échoue | Pourquoi Vite commence-t-il par un fichier HTML ? Ce fichier décrit la page chargée par le navigateur et référence le module JavaScript d’entrée |
| `client/src/main.tsx` | `createRoot` vient de React DOM. `App` est le composant racine et `index.css` applique le thème. Sans `render`, React ne monte aucun composant | À quoi sert JSX ? Il décrit l’interface dans le code et le compilateur le transforme en appels JavaScript |
| `client/src/App.tsx` | `BrowserRouter` fournit le contexte de navigation, `Routes` sélectionne la route et `useLocation` donne le chemin utilisé par la transition. Sans la route générique, les URLs inconnues perdent la page 404 | Pourquoi la navigation interne ne recharge-t-elle pas le document entier ? React Router utilise l’historique du navigateur pour changer la vue |
| `client/vite.config.js` | `loadEnv` charge le préfixe `API_` dans la configuration. `fileURLToPath` transforme l’URL locale de `src` en chemin pour l’alias. Le proxy transmet `/api` à Express. Sans le proxy, l’URL relative de santé sur le port 5173 ne rejoint pas Express | Quelle différence entre un proxy Vite et CORS ? Le premier relaie une requête côté serveur de développement. Le second indique au navigateur quelles origines peuvent lire la réponse directe |
| `server/server.js` | `dotenv/config` charge les variables avant leur lecture. `express()` crée l’application. `app.use` enregistre CORS puis la réponse 404 en fin de chaîne. `app.get` associe une méthode et un chemin à un gestionnaire. Sans `listen`, aucun port ne reçoit de requête | Pourquoi placer le gestionnaire 404 après la route de santé ? Express traite les gestionnaires dans leur ordre d’enregistrement |
| `server/.env.example` | Modèle à copier en local. `PORT` désigne le service HTTP, `CLIENT_URL` l’origine du navigateur et `MONGODB_URI` la future connexion aux données | Est-ce que `status: ok` prouve que MongoDB fonctionne ? Le gestionnaire actuel répond uniquement pour le processus Express |

## Questions sur les fonctionnalités à venir

- **État, props et événements.** `useState` mémorise la sélection et une mise à jour déclenche un nouveau rendu. Les props transmettent les données du parent à l’enfant. L’événement du bouton déclenche le calcul. `useEffect` convient au chargement qui dépend d’un identifiant ou à la gestion d’un abonnement avec nettoyage.
- **Fetch, promesses, async/await.** `fetch` renvoie une promesse. `await` attend son règlement dans la fonction asynchrone. Une réponse HTTP 404 peut résoudre la promesse, donc on vérifie `response.ok` avant d’utiliser le résultat.
- **HTTP et Mongoose.** GET lit, POST soumet un calcul ou crée une ressource, et PATCH met à jour une partie d’un document. Un schéma Mongoose décrit les champs et leurs validations. Une requête MongoDB filtre les documents selon des critères.
- **Tableaux, boucles et récursion.** L’ordre est un tableau de villes. Une boucle parcourt les étapes voisines. La récursion fixe une ville puis permute les restantes jusqu’au cas de base. Quatre villes donnent six ordres avec un départ imposé.
- **Complexité et distance.** Le nombre d’ordres croît selon une factorielle. Le coût reste limité ici par les quatre villes. Haversine calcule une distance géographique. La démonstration doit préciser cette unité.
