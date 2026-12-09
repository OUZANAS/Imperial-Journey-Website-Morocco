import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { EditorialHeader } from "@/components/EditorialHeader";

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main className="editorial-wrap editorial-page">
        <EditorialHeader label="Erreur 404" title="Page introuvable" action={{ to: "/", label: "Retour à l’accueil" }}>
          Vérifiez l’adresse ou reprenez votre découverte depuis l’accueil.
        </EditorialHeader>
      </main>
      <Footer />
    </>
  );
}
