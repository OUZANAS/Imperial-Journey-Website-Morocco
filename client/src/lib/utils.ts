/* cn combine les classes conditionnelles, puis résout les conflits de classes utilitaires Tailwind. */
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  // clsx écarte les classes inactives. twMerge tranche les conflits, par exemple entre deux valeurs de padding.
  return twMerge(clsx(inputs))
}
