import { Link } from "react-router-dom";

export default function SiteBrand({ onClick }: { onClick?: () => void }) {
  return <Link to="/" className="site-brand" onClick={onClick} aria-label="Rihla · Accueil">
    <img src="/rihla.svg" alt="" width="41" height="46" />
    <span className="site-brand-name">Rihla</span>
  </Link>;
}
