import { Link } from "react-router-dom";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import EditorialPhoto from "./EditorialPhoto";

export function EditorialHeader({ label, title, children, image, action }: {
  label: string;
  title: string;
  children: ReactNode;
  image?: { src: string; caption?: string; credit?: string };
  action?: { to: string; label: string };
}) {
  useEffect(() => {
    document.title = `${title} — Voyage impérial`;
  }, [title]);

  return (
    <section className={`editorial-header ${image ? "editorial-header-photo" : ""}`}>
      <div className="editorial-heading">
        <p className="editorial-label">{label}</p>
        <h1>{title}</h1>
        <p className="editorial-intro">{children}</p>
        {action && (action.to.startsWith("#") ? (
          <a href={action.to} className="site-action">{action.label} <ArrowDown size={17} aria-hidden="true" /></a>
        ) : (
          <Link to={action.to} className="site-action">{action.label} <ArrowUpRight size={17} aria-hidden="true" /></Link>
        ))}
      </div>
      {image && (
        <figure className="editorial-figure">
          <EditorialPhoto src={image.src} eager />
          {image.caption && <figcaption>{image.credit ? <a href={image.credit}>{image.caption}</a> : image.caption}</figcaption>}
        </figure>
      )}
    </section>
  );
}
