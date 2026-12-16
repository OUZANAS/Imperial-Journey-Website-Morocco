/* Suit le franchissement du seuil mobile de 768 pixels et libère son écoute à la destruction du composant. */
import * as React from "react"

const MOBILE_BREAKPOINT = 768

export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>(undefined)

  React.useEffect(() => {
    // Le seuil de 767 px correspond au dernier pixel avant le mode large de ces composants d’interface.
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
    const onChange = () => {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    }
    // L’événement change se déclenche au franchissement du seuil et évite de recalculer à chaque pixel.
    mql.addEventListener("change", onChange)
    setIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    return () => mql.removeEventListener("change", onChange)
  }, [])

  // Au premier rendu, la mesure peut manquer. La double négation fournit toujours un booléen.
  return !!isMobile
}
