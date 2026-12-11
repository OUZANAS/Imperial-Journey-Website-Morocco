/* Les onglets séparent la mission, le projet et les ressources utiles au visiteur. */
import React from "react";
import { EditorialHeader } from "@/components/EditorialHeader";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const About = () => {
  return (
    <>
      <Navbar />
      
      <main className="editorial-body editorial-wrap editorial-page">
        <EditorialHeader image={{ src: "/photos/about.jpg", caption: "Le patio de la médersa Ben Youssef à Marrakech" }}
          label="Le projet" title="À propos du circuit"
          action={{ to: "/circuit", label: "Découvrir le circuit" }}>
          Un projet académique consacré au patrimoine culturel des villes impériales du Maroc.
        </EditorialHeader>
        <section className="mt-2">
          {/* La valeur de chaque déclencheur correspond au panneau de même valeur ; Radix gère le clavier. */}
          <Tabs defaultValue="mission" className="max-w-5xl mx-auto">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="mission">Notre Mission</TabsTrigger>
              <TabsTrigger value="project">Le Projet</TabsTrigger>
              <TabsTrigger value="team">Ressources</TabsTrigger>
            </TabsList>
            
            <TabsContent value="mission" className="mt-6 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="bg-morocco-blue/5 border-none">
                  <CardContent className="p-6">
                    <div className="w-12 h-12 rounded-full bg-morocco-blue/20 flex items-center justify-center text-morocco-blue mb-4 text-xl">
                      🔍
                    </div>
                    <h3 className="font-serif text-xl font-semibold mb-3">Explorer</h3>
                    <p className="text-gray-700">
                      Offrir une plateforme digitale permettant d'explorer en profondeur le patrimoine culturel, 
                      architectural et artistique des quatre villes impériales du Maroc.
                    </p>
                  </CardContent>
                </Card>
                
                <Card className="bg-morocco-green/5 border-none">
                  <CardContent className="p-6">
                    <div className="w-12 h-12 rounded-full bg-morocco-green/20 flex items-center justify-center text-morocco-green mb-4 text-xl">
                      🎓
                    </div>
                    <h3 className="font-serif text-xl font-semibold mb-3">Éduquer</h3>
                    <p className="text-gray-700">
                      Proposer un contenu pédagogique interactif pour sensibiliser le public, 
                      particulièrement les jeunes générations, à la richesse du patrimoine marocain.
                    </p>
                  </CardContent>
                </Card>
                
                <Card className="bg-morocco-red/5 border-none">
                  <CardContent className="p-6">
                    <div className="w-12 h-12 rounded-full bg-morocco-red/20 flex items-center justify-center text-morocco-red mb-4 text-xl">
                      🌍
                    </div>
                    <h3 className="font-serif text-xl font-semibold mb-3">Préserver</h3>
                    <p className="text-gray-700">
                      Contribuer à la préservation et à la valorisation du patrimoine culturel immatériel 
                      en documentant les traditions, les savoir-faire et les expressions artistiques.
                    </p>
                  </CardContent>
                </Card>
              </div>
              
              <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                <div className="p-8">
                  <h3 className="font-serif text-2xl font-semibold mb-4 text-center">
                    Notre Vision
                  </h3>
                  <p className="text-gray-700 mb-6 max-w-3xl mx-auto text-center">
                    Le Circuit Impérial ambitionne de devenir la référence digitale pour la découverte du patrimoine 
                    culturel des villes impériales marocaines, en offrant une expérience immersive, interactive et éducative.
                  </p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                      <h4 className="font-serif text-xl font-medium mb-3">Pour les visiteurs</h4>
                      <ul className="space-y-2">
                        <li className="flex items-start">
                          <span className="text-morocco-blue mr-2">✓</span>
                          <span>Une préparation approfondie avant un voyage physique au Maroc</span>
                        </li>
                        <li className="flex items-start">
                          <span className="text-morocco-blue mr-2">✓</span>
                          <span>Une expérience virtuelle immersive pour ceux qui ne peuvent pas voyager</span>
                        </li>
                        <li className="flex items-start">
                          <span className="text-morocco-blue mr-2">✓</span>
                          <span>Un complément culturel pour approfondir une visite déjà effectuée</span>
                        </li>
                      </ul>
                    </div>
                    
                    <div>
                      <h4 className="font-serif text-xl font-medium mb-3">Pour le patrimoine</h4>
                      <ul className="space-y-2">
                        <li className="flex items-start">
                          <span className="text-morocco-green mr-2">✓</span>
                          <span>Documentation et archivage numériques des expressions culturelles</span>
                        </li>
                        <li className="flex items-start">
                          <span className="text-morocco-green mr-2">✓</span>
                          <span>Sensibilisation à l'importance de la préservation patrimoniale</span>
                        </li>
                        <li className="flex items-start">
                          <span className="text-morocco-green mr-2">✓</span>
                          <span>Valorisation des savoir-faire traditionnels auprès des nouvelles générations</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="project" className="mt-6 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h3 className="font-serif text-2xl font-semibold mb-4">
                    Genèse du Projet
                  </h3>
                  <p className="text-gray-700 mb-6">
                    Le projet Circuit Impérial est né d'une volonté de conjuguer nouvelles technologies et patrimoine 
                    culturel pour offrir une expérience d'apprentissage innovante. Face aux défis de préservation 
                    des savoirs traditionnels et à l'intérêt croissant pour le tourisme culturel, notre équipe a imaginé 
                    cette plateforme interactive qui dépasse les frontières du guide touristique classique.
                  </p>
                  
                  <Card className="bg-morocco-blue/5 border-none p-4">
                    <CardContent className="p-2">
                      <h4 className="font-medium mb-2">Perspectives futures</h4>
                      <p className="text-sm text-gray-700">
                        Notre ambition est d'étendre le Circuit Impérial à d'autres villes historiques du Maroc et 
                        de développer des applications mobiles permettant des visites guidées géolocalisées et en réalité augmentée.
                      </p>
                    </CardContent>
                  </Card>
                </div>
                
                <div>
                  <h3 className="font-serif text-2xl font-semibold mb-4">
                    Évolution du Projet
                  </h3>
                  
                  <p className="text-gray-700">Les dossiers culturels, le circuit prédéfini et le répertoire fonctionnent dans cette version. L’optimisation et la sauvegarde des visites sont prévues dans la suite du projet.</p>
                </div>
              </div>
              
              <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                <div className="p-8">
                  <h3 className="font-serif text-2xl font-semibold mb-6 text-center">
                    Nos Objectifs
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <Card>
                      <CardContent className="p-4">
                        <div className="text-3xl mb-2 text-center">🎨</div>
                        <h4 className="font-medium mb-2 text-center">Documentation</h4>
                        <p className="text-sm text-gray-600">
                          Archivage numérique et documentation détaillée des expressions culturelles et artistiques des villes impériales.
                        </p>
                      </CardContent>
                    </Card>
                    
                    <Card>
                      <CardContent className="p-4">
                        <div className="text-3xl mb-2 text-center">🔄</div>
                        <h4 className="font-medium mb-2 text-center">Interactivité</h4>
                        <p className="text-sm text-gray-600">
                          Création d'expériences immersives permettant aux utilisateurs d'interagir avec le patrimoine culturel.
                        </p>
                      </CardContent>
                    </Card>
                    
                    <Card>
                      <CardContent className="p-4">
                        <div className="text-3xl mb-2 text-center">🌐</div>
                        <h4 className="font-medium mb-2 text-center">Accessibilité</h4>
                        <p className="text-sm text-gray-600">
                          Développement de contenus multilingues pour toucher un public international et diversifié.
                        </p>
                      </CardContent>
                    </Card>
                    
                    <Card>
                      <CardContent className="p-4">
                        <div className="text-3xl mb-2 text-center">🤝</div>
                        <h4 className="font-medium mb-2 text-center">Collaboration</h4>
                        <p className="text-sm text-gray-600">
                          Partenariats avec institutions culturelles, universités et acteurs locaux pour enrichir les contenus.
                        </p>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="team" className="mt-6">
              <div className="editorial-grid culture-grid">
                <article className="editorial-card editorial-card-body">
                  <h3>Les dossiers culturels</h3>
                  <p>Approfondissez les thèmes abordés dans les pages des villes.</p>
                  <Link className="editorial-link" to="/arts">Découvrir les savoir-faire ↗</Link>
                </article>
                <article className="editorial-card editorial-card-body">
                  <h3>Les étapes du voyage</h3>
                  <p>Parcourez le circuit prédéfini et ouvrez les fiches des villes.</p>
                  <Link className="editorial-link" to="/circuit">Voir le circuit ↗</Link>
                </article>
                <article className="editorial-card editorial-card-body">
                  <h3>Les photographies</h3>
                  <p>Les légendes des grandes images des villes donnent accès aux crédits et aux licences sur Wikimedia Commons.</p>
                </article>
              </div>
            </TabsContent>
          </Tabs>
          
          <div className="mt-12 text-center">
            <Button asChild size="lg" className="mr-4">
              <Link to="/circuit">Découvrir le Circuit</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to="/">Retour à l'Accueil</Link>
            </Button>
          </div>
      </section>
      
      </main>
      <Footer />
    </>
  );
};

export default About;
