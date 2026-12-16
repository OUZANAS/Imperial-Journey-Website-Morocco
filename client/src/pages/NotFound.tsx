/* Écran de récupération du routeur client : son lien ramène à l’accueil depuis une URL inconnue. */
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { EditorialHeader } from "@/components/EditorialHeader";

// Le chemin générique * de React Router affiche cette page pour une adresse inconnue du site.
export default function NotFound() {
  return (
    <>
      <Navbar />
      <main className="editorial-wrap editorial-page">
        <EditorialHeader image={{ src: "/photos/door.jpg", caption: "La porte Bab Bou Jeloud à Fès" }}
          label="Erreur 404" title="Page introuvable" action={{ to: "/", label: "Retour à l’accueil" }}>
          Vérifiez l’adresse ou reprenez votre découverte depuis l’accueil.
        </EditorialHeader>
      </main>
      <Footer />
    </>
  );
}
