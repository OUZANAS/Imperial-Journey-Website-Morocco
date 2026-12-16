/* Le visuel principal est prioritaire ; les cartes chargent leur photo à proximité de la zone visible. */
import ArticleImage from "./ArticleImage";

export default function EditorialPhoto({ src, eager = false }: { src: string; eager?: boolean }) {
  return (
    <div className="editorial-photo">
      {/* sizes décrit la largeur prévue pour aider le navigateur à choisir la bonne résolution dans srcSet. */}
      <ArticleImage src={src} alt="" loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : "auto"}
        sizes={eager ? "(max-width: 640px) 94vw, (max-width: 1340px) 52vw, 670px" : "(max-width: 640px) 92vw, (max-width: 850px) 48vw, 360px"} />
    </div>
  );
}
