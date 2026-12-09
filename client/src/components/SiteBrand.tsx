import { Link } from "react-router-dom";
import { Compass } from "lucide-react";

export default function SiteBrand({ onClick }: { onClick?: () => void }) {
  return (
    <Link to="/" className="site-brand" onClick={onClick}>
      <span className="site-brand-mark"><Compass size={25} strokeWidth={1.3} aria-hidden="true" /></span>
      <span>
        <span className="site-brand-name">Voyage <em>impérial</em></span>
        <small>Les villes du Maroc</small>
      </span>
    </Link>
  );
}
