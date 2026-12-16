/* Fournit un titre, un sous-titre et une grille de lecture commune ; children porte le contenu de chaque ville. */
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface InteractiveSectionProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  className?: string;
  inverted?: boolean;
}

const InteractiveSection = ({
  title,
  subtitle,
  children,
  className,
  inverted = false,
}: InteractiveSectionProps) => {
  // La variante inverted adapte le contraste du fond et des textes. children reçoit le contenu du guide.
  return (
    <section
      className={cn(
        "py-12 md:py-20",
        inverted ? "bg-gray-900 text-white" : "bg-background text-foreground",
        className
      )}
    >
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto text-center mb-12 md:mb-16">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-serif font-bold mb-4">
            {title}
          </h2>
          {subtitle && (
            <p className={cn("text-lg md:text-xl", inverted ? "text-gray-300" : "text-gray-600")}>
              {subtitle}
            </p>
          )}
        </div>
        <div>{children}</div>
      </div>
    </section>
  );
};

export default InteractiveSection;
