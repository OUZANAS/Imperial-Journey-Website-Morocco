/* Meknès présente les monuments, puis le puzzle qui permet de recomposer la façade de Bab Mansour. */
import ArticleImage from "@/components/ArticleImage";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CityWorkshop from "@/components/games/CityWorkshop";
import { CityIntro, CityNext } from "@/components/CityDetails";
import InteractiveSection from "@/components/InteractiveSection";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const Meknes = () => {
  return (
    <>
      <Navbar />
      
      <main className="editorial-body">
      <CityIntro city="meknes" />
      
      <section id="explore" className="py-16 bg-morocco-sand/20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-xl shadow-lg p-6 md:p-8 mb-12">
              <h2 className="font-serif text-3xl font-bold mb-4 text-gray-900 border-b border-gray-200 pb-4">
                Journal de Bord Impérial
              </h2>
              
              <div className="flex flex-col md:flex-row items-center md:items-start gap-6 py-4">
                <div className="w-full md:w-1/3 text-center">
                  <div className="mb-4">
                    <div className="inline-block rounded-full bg-morocco-ochre/20 p-4">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-morocco-ochre" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                      </svg>
                    </div>
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-gray-900">Où Sommes-Nous</h3>
                  <p className="text-gray-600 mt-2">
                    Deuxième étape du circuit impérial, à 60 km à l'ouest de Fès.
                  </p>
                </div>
                
                <div className="w-full md:w-1/3 text-center">
                  <div className="mb-4">
                    <div className="inline-block rounded-full bg-morocco-ochre/20 p-4">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-morocco-ochre" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-gray-900">À Découvrir</h3>
                  <p className="text-gray-600 mt-2">
                    Bab Mansour, greniers royaux, écuries impériales et médina authentique.
                  </p>
                </div>
                
                <div className="w-full md:w-1/3 text-center">
                  <div className="mb-4">
                    <div className="inline-block rounded-full bg-morocco-ochre/20 p-4">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-morocco-ochre" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                      </svg>
                    </div>
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-gray-900">Expériences</h3>
                  <p className="text-gray-600 mt-2">
                    Architecture monumentale, artisanat traditionnel et halqa (spectacles de rue).
                  </p>
                </div>
              </div>
            </div>
            
            <div className="aspect-w-16 aspect-h-9 mb-12">
              <iframe
                className="w-full h-[400px] rounded-xl shadow-lg"
                src="https://www.youtube.com/embed/KT7OCLhL5UM"
                title="Découvrir Meknès"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            </div>
          </div>
        </div>
      </section>

      <InteractiveSection
        title="Patrimoine Impérial"
        subtitle="Explorez les sites majeurs de l'héritage de Moulay Ismaïl, le Sultan bâtisseur"
      >


        {/* La valeur de chaque déclencheur correspond au panneau de même valeur ; Radix gère le clavier. */}
        <Tabs defaultValue="bab-mansour" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-8">
            <TabsTrigger value="bab-mansour">Bab Mansour</TabsTrigger>
            <TabsTrigger value="greniers">Greniers Royaux</TabsTrigger>
            <TabsTrigger value="medina">Médina</TabsTrigger>
          </TabsList>
          
          <TabsContent value="bab-mansour" className="animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-serif text-2xl font-semibold mb-4 text-morocco-ochre">
                  La Porte Monumentale
                </h3>
                <p className="text-gray-700 mb-4">
                  Bab Mansour est considérée comme l'une des plus belles portes monumentales du Maroc et même d'Afrique du Nord. Construite entre 1732 et 1733 sous le règne de Moulay Ismaïl, elle fut achevée par son fils Moulay Abdallah.
                </p>
                <p className="text-gray-700 mb-4">
                  Son nom vient de son architecte, El-Mansour, un chrétien converti à l'Islam. La porte est ornée de colonnes de marbre provenant des ruines romaines de Volubilis.
                </p>
                <ul className="space-y-2 mb-6">
                  <li className="flex items-start">
                    <span className="text-morocco-ochre mr-2">●</span>
                    <span>Mosaïques complexes en zellige et calligraphie</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-morocco-ochre mr-2">●</span>
                    <span>Colonnes corinthiennes en marbre de Volubilis</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-morocco-ochre mr-2">●</span>
                    <span>Symbolique de puissance et raffinement architectural</span>
                  </li>
                </ul>
              </div>
              <div className="city-article-photo rounded-xl overflow-hidden shadow-lg">
                <ArticleImage
                  src="/photos/meknes.jpg"
                  alt="La porte Bab Mansour à Meknès"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="greniers" className="animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-serif text-2xl font-semibold mb-4 text-morocco-ochre">
                  Heri Souani - Les Greniers
                </h3>
                <p className="text-gray-700 mb-4">
                  Les Greniers Royaux, ou Heri Souani, constituaient une structure ingénieuse servant à stocker d'immenses quantités de grains et de fourrage pour l'armée et la population en cas de siège.
                </p>
                <p className="text-gray-700 mb-4">
                  Ce bâtiment massif était doté d'un système de ventilation naturelle qui permettait de conserver les provisions au frais et au sec pendant des années.
                </p>
                <ul className="space-y-2 mb-6">
                  <li className="flex items-start">
                    <span className="text-morocco-ochre mr-2">●</span>
                    <span>Architecture fonctionnelle avant-gardiste</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-morocco-ochre mr-2">●</span>
                    <span>Système de refroidissement naturel</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-morocco-ochre mr-2">●</span>
                    <span>Capacité de stockage pour plusieurs années</span>
                  </li>
                </ul>
              </div>
              <div className="city-article-photo rounded-xl overflow-hidden shadow-lg">
                <ArticleImage
                  src="/photos/granary.jpg"
                  alt="Les arches du complexe royal de Meknès"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="medina" className="animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-serif text-2xl font-semibold mb-4 text-morocco-ochre">
                  Médina Authentique
                </h3>
                <p className="text-gray-700 mb-4">
                  Moins touristique que celle de Fès, la médina de Meknès offre une expérience plus authentique de la vie marocaine. Ses ruelles étroites regorgent d'artisans perpétuant des techniques ancestrales.
                </p>
                <p className="text-gray-700 mb-4">
                  Entourée de remparts imposants qui s'étendent sur plus de 40 km, elle abrite de nombreux souks, ateliers d'artisanat et pâtisseries traditionnelles.
                </p>
                <ul className="space-y-2 mb-6">
                  <li className="flex items-start">
                    <span className="text-morocco-ochre mr-2">●</span>
                    <span>Souks authentiques sans foule touristique</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-morocco-ochre mr-2">●</span>
                    <span>Artisans du damasquinage et du travail du cuivre</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-morocco-ochre mr-2">●</span>
                    <span>Pâtisseries traditionnelles renommées</span>
                  </li>
                </ul>
              </div>
              <div className="city-article-photo rounded-xl overflow-hidden shadow-lg">
                <ArticleImage
                  src="/photos/medina.jpg"
                  alt="Une ruelle de la médina de Meknès"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </InteractiveSection>

      {/* Le même cadre d’atelier délègue la règle de jeu au composant de cette ville. */}
      <CityWorkshop city="meknes" />
      <CityNext city="meknes" />
      </main>
      <Footer />
    </>
  );
};

export default Meknes;
