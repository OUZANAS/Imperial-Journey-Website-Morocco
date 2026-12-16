import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { EditorialHeader } from "@/components/EditorialHeader";

export default function About() {
  return <>
    <Navbar />
    <main className="editorial-wrap editorial-page">
      {/* L’action ouvre l’accueil sur le formulaire grâce à l’ancre #planifier traitée dans App.tsx. */}
      <EditorialHeader label="À propos de Rihla" title="Un voyage à composer" action={{ to: "/#planifier", label: "Préparer mon voyage" }}
        image={{ src: "/photos/about.jpg" }}>
        Rihla signifie « voyage » en arabe. Ce projet culturel et académique vous invite à parcourir le Maroc à travers les gestes de ses artisans, ses paysages et ses musiques.
      </EditorialHeader>
      <section className="editorial-section">
        <h2>Comment les étapes sont-elles choisies ?</h2>
        <p className="editorial-intro">Indiquez une ville de départ et une durée de 1 à 30 jours. Vous pouvez fixer toutes les autres villes. Si vous laissez ce choix ouvert, Rihla propose environ une étape tous les deux jours et privilégie les villes proches à vol d’oiseau.</p>
        <p className="editorial-intro">Les trois propositions varient les étapes, leur ordre ou les balades sur place. Vérifiez les temps de transport et les conditions de visite. Vous pouvez conserver un parcours dans ce navigateur sans créer de compte.</p>
        <p className="editorial-intro">Chaque guide est accessible librement. Lancez une visite filmée sur YouTube ou essayez un jeu. Le bouton « Comment jouer ? » ouvre une démonstration muette.</p>
      </section>
    </main>
    <Footer />
  </>;
}
