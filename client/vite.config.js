import { fileURLToPath } from "node:url";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";
import { componentTagger } from "lovable-tagger";

export default defineConfig(({ mode }) => {
  // Le préfixe API_ limite les variables chargées pour configurer le serveur de développement.
  const env = loadEnv(mode, process.cwd(), "API_");

  return {
    // Le marquage des composants est limité au développement. filter retire l’entrée inactive en production.
    plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
    resolve: {
      // Le préfixe @/ dans un import désigne le dossier src du client.
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
      },
    },
    build: {
      // Mettre en cache séparément les bibliothèques de requêtes et de validation.
      rollupOptions: { output: { manualChunks: { validation: ["zod"], queries: ["@tanstack/react-query"] } } },
    },
    server: {
      port: 5173,
      // Conserve le port prévu dans CLIENT_URL pour éviter un changement silencieux d’origine.
      strictPort: true,
      // Par exemple, /api/health garde son chemin quand Vite transmet la requête à Express.
      proxy: {
        // Le navigateur appelle /api sur le port du frontend. Vite transmet la requête au serveur Express configuré.
        "/api": env.API_PROXY_TARGET || "http://127.0.0.1:5000",
      },
    },
  };
});
