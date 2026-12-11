/* La palette d’épices change dans la page ; la composition du parfum dispose de son propre état dans l’atelier. */
import React, { useState } from "react";
import ArticleImage from "@/components/ArticleImage";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CityWorkshop from "@/components/games/CityWorkshop";
import { CityIntro, CityNext } from "@/components/CityDetails";
import InteractiveSection from "@/components/InteractiveSection";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface SpiceColorPickerProps {
  colors: string[];
  activeColor: string;
  onChange: (color: string) => void;
}

const SpiceColorPicker: React.FC<SpiceColorPickerProps> = ({ colors, activeColor, onChange }) => {
  return (
    <div className="flex space-x-2 my-3">
      {colors.map((color) => (
        <button
          key={color}
          className={`w-8 h-8 rounded-full transition-transform ${activeColor === color ? 'transform scale-125 ring-2 ring-white ring-offset-2' : ''}`}
          style={{ backgroundColor: color }}
          onClick={() => onChange(color)}
          aria-label={`Couleur ${color}`} aria-pressed={activeColor === color}
        />
      ))}
    </div>
  );
};

const Marrakech = () => {
  const [spiceColor, setSpiceColor] = useState("#C53030");
  const backgroundColor = {
    "#C53030": "#FECACA",
    "#B45309": "#FDE68A",
    "#047857": "#A7F3D0",
    "#1E40AF": "#BFDBFE",
  }[spiceColor] ?? "#FECACA";

  return (
    <>
      <Navbar />
      
      <main className="editorial-body">
      <CityIntro city="marrakech" />
      
      <section id="explore" className="py-16 bg-morocco-red/10">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-xl shadow-lg p-6 md:p-8 mb-12">
              <h2 className="font-serif text-3xl font-bold mb-4 text-gray-900 border-b border-gray-200 pb-4">
                Journal de Bord - La Ville Rouge
              </h2>
              
              <div className="flex flex-col md:flex-row items-center md:items-start gap-6 py-4">
                <div className="w-full md:w-1/3 text-center">
                  <div className="mb-4">
                    <div className="inline-block rounded-full bg-morocco-red/20 p-4">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-morocco-red" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                      </svg>
                    </div>
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-gray-900">Où Sommes-Nous</h3>
                  <p className="text-gray-600 mt-2">
                    Dernière étape du circuit impérial, au pied du Haut-Atlas.
                  </p>
                </div>
                
                <div className="w-full md:w-1/3 text-center">
                  <div className="mb-4">
                    <div className="inline-block rounded-full bg-morocco-red/20 p-4">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-morocco-red" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-gray-900">À Découvrir</h3>
                  <p className="text-gray-600 mt-2">
                    Place Jemaa el-Fna, médina labyrinthique, Jardin Majorelle, souks animés.
                  </p>
                </div>
                
                <div className="w-full md:w-1/3 text-center">
                  <div className="mb-4">
                    <div className="inline-block rounded-full bg-morocco-red/20 p-4">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-morocco-red" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                      </svg>
                    </div>
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-gray-900">Expériences</h3>
                  <p className="text-gray-600 mt-2">
                    Musique gnaoua, gastronomie, artisanat, parfums et traditions berbères.
                  </p>
                </div>
              </div>
            </div>
            
            <div className="aspect-w-16 aspect-h-9 mb-12">
              <iframe
                className="w-full h-[400px] rounded-xl shadow-lg"
                src="https://www.youtube.com/embed/pPyVG0OfFDM"
                title="Découvrir Marrakech"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            </div>
          </div>
        </div>
      </section>

      <InteractiveSection
        title="Place Jemaa el-Fna - Le Cœur Battant"
        subtitle="Une symphonie vivante de sons, de couleurs et de saveurs qui ne s'arrête jamais"
      >

        {/* La valeur de chaque déclencheur correspond au panneau de même valeur ; Radix gère le clavier. */}
        <Tabs defaultValue="spectacles" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-8">
            <TabsTrigger value="spectacles">Spectacles</TabsTrigger>
            <TabsTrigger value="gastro">Gastronomie</TabsTrigger>
            <TabsTrigger value="artisanat">Artisanat</TabsTrigger>
          </TabsList>
          
          <TabsContent value="spectacles" className="animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-serif text-2xl font-semibold mb-4 text-morocco-red">
                  Les Halkas - Cercles de Spectacles
                </h3>
                <p className="text-gray-700 mb-4">
                  Sur la place Jemaa el-Fna, les conteurs, acrobates, charmeurs de serpents et musiciens forment des cercles appelés "halkas" où les spectateurs se rassemblent pour profiter du spectacle.
                </p>
                <p className="text-gray-700 mb-4">
                  Ces traditions orales perpétuent des histoires anciennes et des légendes marocaines transmises de génération en génération.
                </p>
                <ul className="space-y-2 mb-6">
                  <li className="flex items-start">
                    <span className="text-morocco-red mr-2">●</span>
                    <span>Conteurs traditionnels (Hakawati)</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-morocco-red mr-2">●</span>
                    <span>Acrobates berbères et jongleurs</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-morocco-red mr-2">●</span>
                    <span>Musiciens Gnaoua aux rythmes hypnotiques</span>
                  </li>
                </ul>
              </div>
              <div className="city-article-photo rounded-xl overflow-hidden shadow-lg">
                <ArticleImage
                  src="/photos/marrakech.jpg"
                  alt="La place Jemaa el-Fna à Marrakech"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
              <div className="city-article-photo rounded-xl overflow-hidden shadow-lg">
                <ArticleImage
                  src="/photos/musiclive.jpg"
                  alt="Des musiciens gnaoua à Tanger"
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <h3 className="font-serif text-2xl font-semibold mb-4 text-morocco-red">
                  La Musique Omniprésente
                </h3>
                <p className="text-gray-700 mb-4">
                  La place s'anime de sons de tambours, de flûtes et d'instruments à cordes jouant des rythmes traditionnels berbères, arabes et gnaouas.
                </p>
                <p className="text-gray-700 mb-4">
                  Chaque soir, des groupes de musiciens transforment la place en une scène à ciel ouvert où les traditions musicales ancestrales rencontrent les influences contemporaines.
                </p>
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="gastro" className="animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-serif text-2xl font-semibold mb-4 text-morocco-red">
                  Le Grand Restaurant en Plein Air
                </h3>
                <p className="text-gray-700 mb-4">
                  Chaque soir, la place Jemaa el-Fna se transforme en un immense restaurant à ciel ouvert où des dizaines de stands proposent une variété de plats traditionnels marocains.
                </p>
                <p className="text-gray-700 mb-4">
                  Des brochettes grillées aux escargots, en passant par les soupes harira et les desserts sucrés, c'est une véritable fête pour les papilles.
                </p>
                <ul className="space-y-2 mb-6">
                  <li className="flex items-start">
                    <span className="text-morocco-red mr-2">●</span>
                    <span>Tajines mijotés aux épices parfumées</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-morocco-red mr-2">●</span>
                    <span>Couscous traditionnels du vendredi</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-morocco-red mr-2">●</span>
                    <span>Jus d'orange frais pressés à la demande</span>
                  </li>
                </ul>
                <div>
                  <h4 className="font-medium text-sm mb-2">Palette d'épices</h4>
                  <ArticleImage src="/photos/spices.jpg" alt="Étal d’épices dans un marché de Marrakech" className="w-full h-48 object-cover rounded-lg" />
                  <SpiceColorPicker 
                    colors={["#C53030", "#B45309", "#047857", "#1E40AF"]}
                    activeColor={spiceColor}
                    onChange={setSpiceColor}
                  />
                  <div 
                    className="p-3 rounded-lg mt-3 transition-colors duration-500"
                    style={{ backgroundColor: backgroundColor }}
                  >
                    <div className="flex items-center">
                      <div 
                        className="w-6 h-6 rounded-full mr-2"
                        style={{ backgroundColor: spiceColor }}
                      />
                      <span className="font-medium">
                        {spiceColor === "#C53030" && "Paprika pimenté"}
                        {spiceColor === "#B45309" && "Curcuma doré"}
                        {spiceColor === "#047857" && "Coriandre fraîche"}
                        {spiceColor === "#1E40AF" && "Cumin aromatique"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="city-article-photo rounded-xl overflow-hidden shadow-lg">
                <ArticleImage
                  src="/photos/food.jpg"
                  alt="Msemen et thé marocain"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="artisanat" className="animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-serif text-2xl font-semibold mb-4 text-morocco-red">
                  Les Trésors des Souks
                </h3>
                <p className="text-gray-700 mb-4">
                  Autour de la place Jemaa el-Fna s'étend un labyrinthe de souks où les artisans perpétuent des techniques vieilles de plusieurs siècles.
                </p>
                <p className="text-gray-700 mb-4">
                  Chaque quartier est spécialisé dans un artisanat particulier : le cuir, le métal, le bois, les textiles ou encore la poterie.
                </p>
                <ul className="space-y-2 mb-6">
                  <li className="flex items-start">
                    <span className="text-morocco-red mr-2">●</span>
                    <span>Tapis berbères aux motifs géométriques</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-morocco-red mr-2">●</span>
                    <span>Lanternes en métal ajouré</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-morocco-red mr-2">●</span>
                    <span>Marqueterie et objets en bois de thuya</span>
                  </li>
                </ul>
              </div>
              <div className="city-article-photo rounded-xl overflow-hidden shadow-lg">
                <ArticleImage
                  src="/photos/craft.jpg"
                  alt="Lanternes dans le souk de Marrakech"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </InteractiveSection>

      {/* Le même cadre d’atelier délègue la règle de jeu au composant de cette ville. */}
      <CityWorkshop city="marrakech" />
      <CityNext city="marrakech" />
      </main>
      <Footer />
    </>
  );
};

export default Marrakech;
