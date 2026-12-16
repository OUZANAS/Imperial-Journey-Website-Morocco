import { Link } from "react-router-dom";

// Le menu fournit onClick pour se refermer au retour à l’accueil. Le pied de page peut réutiliser le logo seul.
export default function SiteBrand({ onClick }: { onClick?: () => void }) {
  return <Link to="/" className="site-brand" onClick={onClick} aria-label="Rihla · Accueil">
    <img src="/rihla.svg" alt="" width="41" height="46" />
    <span className="site-brand-name">Rihla</span>
  </Link>;
}
