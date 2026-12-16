import { useState, type ImgHTMLAttributes } from "react";

export default function ArticleImage({ src, alt, className, sizes = "(max-width: 767px) 96vw, (max-width: 1279px) 48vw, 600px", ...props }: ImgHTMLAttributes<HTMLImageElement>) {
  // Mémoriser la source en échec permet de présenter son texte de secours et de tenter une autre source.
  const [failedSource, setFailedSource] = useState<string>();
  // En cas d’échec, évite de relancer le même téléchargement à chaque rendu du composant.
  if (src && failedSource === src) {
    return <span className={`article-image-unavailable ${className ?? ""}`}>Photo indisponible{alt && ` · ${alt}`}</span>;
  }
  // Pour les photos locales, le navigateur choisit entre 480 et 960 pixels selon sizes et la densité de l’écran.
  const srcSet = src?.startsWith("/photos/") ? `${src.replace(/\.jpg$/, "-480.jpg")} 480w, ${src} 960w` : undefined;
  // Les images éloignées de l’écran sont différées. Les propriétés reçues peuvent donner priorité au visuel principal.
  return (
    <img loading="lazy" decoding="async" srcSet={srcSet} sizes={srcSet ? sizes : undefined}
      {...props} src={src} alt={alt} className={className} onError={() => setFailedSource(src)} />
  );
}
