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
      
      <main className="editorial-body">
      <CityIntro city="rabat" />
      
      <section id="explore" className="py-16 bg-morocco-blue/10">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-xl shadow-lg p-6 md:p-8 mb-12">
              <h2 className="font-serif text-3xl font-bold mb-4 text-gray-900 border-b border-gray-200 pb-4">
                Journal de Bord - La Capitale
              </h2>
              
              <div className="flex flex-col md:flex-row items-center md:items-start gap-6 py-4">
                <div className="w-full md:w-1/3 text-center">
                  <div className="mb-4">
                    <div className="inline-block rounded-full bg-morocco-blue/20 p-4">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-morocco-blue" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                      </svg>
                    </div>
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-gray-900">Où Sommes-Nous</h3>
                  <p className="text-gray-600 mt-2">
                    Troisième étape du circuit impérial, capitale administrative du Royaume.
                  </p>
                </div>
                
                <div className="w-full md:w-1/3 text-center">
                  <div className="mb-4">
                    <div className="inline-block rounded-full bg-morocco-blue/20 p-4">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-morocco-blue" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-gray-900">À Découvrir</h3>
                  <p className="text-gray-600 mt-2">
                    Tour Hassan, Kasbah des Oudayas, patrimoine et modernité cinématographique.
                  </p>
                </div>
                
                <div className="w-full md:w-1/3 text-center">
                  <div className="mb-4">
                    <div className="inline-block rounded-full bg-morocco-blue/20 p-4">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-morocco-blue" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                      </svg>
                    </div>
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-gray-900">Expériences</h3>
                  <p className="text-gray-600 mt-2">
                    Calligraphie arabe, cinéma marocain et architecture andalou-mauresque.
                  </p>
                </div>
              </div>
            </div>
            
            <div className="aspect-w-16 aspect-h-9 mb-12">
              <iframe
                className="w-full h-[400px] rounded-xl shadow-lg"
                src="https://www.youtube.com/embed/sPlUc-O5RJQ"
                title="Découvrir Rabat"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            </div>
          </div>
        </div>
      </section>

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
      <CityNext city="rabat" />
      </main>
      <Footer />
    </>
  );
};

export default Rabat;
