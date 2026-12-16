import { // Le point de montage #root vient de index.html ; React y rend toute l’application.
createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import './editorial.css'
import './rihla.css'

// Le premier rendu de App installe le routeur et le cache partagé pour toutes les pages.
createRoot(document.getElementById("root")!).render(<App />);
