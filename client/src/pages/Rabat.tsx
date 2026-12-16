/* Rabat associe patrimoine, cinéma et atelier de composition du nom de la ville en arabe. */
import ArticleImage from "@/components/ArticleImage";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CityWorkshop from "@/components/games/CityWorkshop";
import { CityIntro, CityNext } from "@/components/CityDetails";
import InteractiveSection from "@/components/InteractiveSection";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const Rabat = () => {
  return (
    <>
      <Navbar />
      
      <main className="editorial-body city-rabat">
      {/* Le guide commun charge les balades de Rabat avant les rubriques consacrées au cinéma. */}
      <CityIntro city="rabat" />
      
      <InteractiveSection
        title="La Capitale du Cinéma Marocain"
        subtitle="Un pôle culturel en pleine croissance avec de nombreux festivals et productions"
      >


        {/* La valeur de chaque déclencheur correspond au panneau de même valeur ; Radix gère le clavier. */}
        <Tabs defaultValue="festivals" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-8">
            <TabsTrigger value="festivals">Festivals</TabsTrigger>
            <TabsTrigger value="studios">Studios</TabsTrigger>
            <TabsTrigger value="acteurs">Acteurs & Réalisateurs</TabsTrigger>
          </TabsList>
          
          <TabsContent value="festivals" className="animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-serif text-2xl font-semibold mb-4 text-morocco-blue">
                  Festivals Internationaux
                </h3>
                <p className="text-gray-700 mb-4">
                  Rabat accueille plusieurs festivals de cinéma prestigieux, dont le Festival International du Film de Femmes et le Festival du Court Métrage Méditerranéen.
                </p>
                <p className="text-gray-700 mb-4">
                  Ces événements attirent des cinéastes du monde entier et servent de plateforme aux talents marocains émergents pour présenter leurs œuvres sur la scène internationale.
                </p>
                <ul className="space-y-2 mb-6">
                  <li className="flex items-start">
                    <span className="text-morocco-blue mr-2">●</span>
                    <span>Projections en plein air sur les sites historiques</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-morocco-blue mr-2">●</span>
                    <span>Masterclasses avec des cinéastes renommés</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-morocco-blue mr-2">●</span>
                    <span>Compétitions de films documentaires et de fiction</span>
                  </li>
                </ul>
              </div>
              <div className="city-article-photo rounded-xl overflow-hidden shadow-lg">
                <ArticleImage
                  src="/photos/cinema.jpg"
                  alt="La façade du cinéma Rialto à Casablanca"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="studios" className="animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-serif text-2xl font-semibold mb-4 text-morocco-blue">
                  Studios et Productions
                </h3>
                <p className="text-gray-700 mb-4">
                  Le Centre Cinématographique Marocain (CCM), basé à Rabat, joue un rôle essentiel dans la promotion et le développement de l'industrie cinématographique nationale.
                </p>
                <p className="text-gray-700 mb-4">
                  La capitale abrite également plusieurs studios de production qui collaborent avec des équipes internationales pour des coproductions.
                </p>
                <ul className="space-y-2 mb-6">
                  <li className="flex items-start">
                    <span className="text-morocco-blue mr-2">●</span>
                    <span>Infrastructures modernes de post-production</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-morocco-blue mr-2">●</span>
                    <span>École de cinéma formant la nouvelle génération</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-morocco-blue mr-2">●</span>
                    <span>Soutien financier aux productions nationales</span>
                  </li>
                </ul>
              </div>
              <div className="city-article-photo rounded-xl overflow-hidden shadow-lg">
                <ArticleImage
                  src="/photos/studio.jpg"
                  alt="Décor des studios Atlas à Ouarzazate"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="acteurs" className="animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-serif text-2xl font-semibold mb-4 text-morocco-blue">
                  Talents Marocains
                </h3>
                <p className="text-gray-700 mb-4">
                  Rabat a vu naître et a formé de nombreux acteurs et réalisateurs qui ont contribué au rayonnement du cinéma marocain tant au niveau national qu'international.
                </p>
                <p className="text-gray-700 mb-4">
                  Des figures comme Nabil Ayouch, Maryam Touzani et Nezha Rahil font partie des personnalités qui ont mis le cinéma marocain sur la carte mondiale.
                </p>
                <ul className="space-y-2 mb-6">
                  <li className="flex items-start">
                    <span className="text-morocco-blue mr-2">●</span>
                    <span>Films sélectionnés dans des festivals prestigieux</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-morocco-blue mr-2">●</span>
                    <span>Aborde des thèmes sociaux contemporains</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-morocco-blue mr-2">●</span>
                    <span>Mélange d'influences traditionnelles et modernes</span>
                  </li>
                </ul>
              </div>
              <div className="city-article-photo rounded-xl overflow-hidden shadow-lg">
                <ArticleImage
                  src="/photos/ayouch.jpg"
                  alt="Nabil Ayouch"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </InteractiveSection>
      
      <section className="py-20 bg-gray-900 text-white">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="font-serif text-3xl md:text-4xl font-bold mb-4">
                Patrimoine Historique
              </h2>
              <p className="text-xl text-gray-300">
                L'alliance unique entre monuments historiques et rayonnement culturel
              </p>
            </div>
            
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12">
              <div className="rounded-xl overflow-hidden">
                <ArticleImage
                  src="/photos/tower.jpg"
                  alt="La tour Hassan à Rabat"
                  className="w-full h-64 object-cover"
                />
                <div className="bg-morocco-blue p-6">
                  <h3 className="font-serif text-xl font-semibold mb-2">
                    Tour Hassan
                  </h3>
                  <p className="text-gray-100 mb-4">
                    Ce minaret inachevé de la fin du XIIe siècle devait être la plus grande mosquée du monde. Aujourd'hui, ses ruines imposantes et le mausolée de Mohammed V témoignent de l'histoire glorieuse et de la continuité de la monarchie marocaine.
                  </p>
                </div>
              </div>
              
              <div className="rounded-xl overflow-hidden">
                <ArticleImage
                  src="/photos/kasbah.jpg"
                  alt="Entrée fortifiée de la kasbah des Oudayas"
                  className="w-full h-64 object-cover"
                />
                <div className="bg-morocco-sand p-6">
                  <h3 className="font-serif text-xl font-semibold mb-2 text-gray-800">
                    Kasbah des Oudayas
                  </h3>
                  <p className="text-gray-700 mb-4">
                    Cette citadelle aux murs rouges surplombe l'embouchure du Bouregreg. Avec ses ruelles aux murs bleu et blanc, son jardin andalou et son café maure, elle offre un havre de paix et une vue exceptionnelle sur l'océan.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Le même cadre d’atelier délègue la règle de jeu au composant de cette ville. */}
      <CityWorkshop city="rabat" />
      {/* Le bouton de fin adapte sa destination à l’étape qui suit Rabat dans le voyage. */}
      <CityNext city="rabat" />
      </main>
      <Footer />
    </>
  );
};

export default Rabat;
