/* PostCSS applique Tailwind et Autoprefixer pendant la compilation des feuilles de style. */
export default {
  plugins: {
    // Tailwind transforme ses directives en règles CSS avant l’ajout des préfixes de compatibilité.
    tailwindcss: {},
    autoprefixer: {},
  },
}
