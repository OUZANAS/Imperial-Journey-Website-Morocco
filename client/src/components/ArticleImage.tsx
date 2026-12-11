import { useState, type ImgHTMLAttributes } from "react";

export default function ArticleImage({ src, alt, className, ...props }: ImgHTMLAttributes<HTMLImageElement>) {
  const [failedSource, setFailedSource] = useState<string>();
  if (src && failedSource === src) {
    return <span className={`article-image-unavailable ${className ?? ""}`}>Photo indisponible{alt && ` · ${alt}`}</span>;
  }
  return <img {...props} src={src} alt={alt} className={className} onError={() => setFailedSource(src)} />;
}
