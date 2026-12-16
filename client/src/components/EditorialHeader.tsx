/* Entête éditorial : met à jour le titre de l’onglet et distingue un lien de page d’une ancre du document. */
import { Link } from "react-router-dom";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import EditorialPhoto from "./EditorialPhoto";

export function EditorialHeader({ label, title, children, image, action, secondaryAction }: {
  label: string;
  title: string;
  children: ReactNode;
  image?: { src: string; caption?: string; credit?: string };
  action?: { to: string; label: string };
  secondaryAction?: { href: string; label: string };
}) {
  // Le titre de l’onglet suit le dossier affiché, y compris lors d’une navigation sans rechargement.
  useEffect(() => {
    document.title = `${title} — Rihla`;
  }, [title]);

  return (
    <section className={`editorial-header ${image ? "editorial-header-photo" : ""}`}>
      <div className="editorial-heading">
        <p className="editorial-label">{label}</p>
        <h1>{title}</h1>
        <p className="editorial-intro">{children}</p>
        {/* Une cible commençant par # déplace le lecteur dans la page. Link prend en charge les changements de route. */}
        {action && (action.to.startsWith("#") ? (
          <a href={action.to} className="site-action">{action.label} <ArrowDown size={17} aria-hidden="true" /></a>
        ) : (
          <Link to={action.to} className="site-action">{action.label} <ArrowUpRight size={17} aria-hidden="true" /></Link>
        ))}
        {secondaryAction && <a className="city-workshop-link" href={secondaryAction.href}>{secondaryAction.label} <ArrowDown size={16} aria-hidden="true" /></a>}
      </div>
      {/* La présence de la photo active la grille à deux colonnes de l’en-tête sur grand écran. */}
      {image && (
        <figure className="editorial-figure">
          <EditorialPhoto src={image.src} eager />
          {image.caption && <figcaption>{image.credit ? <a href={image.credit}>{image.caption}</a> : image.caption}</figcaption>}
        </figure>
      )}
    </section>
  );
}
