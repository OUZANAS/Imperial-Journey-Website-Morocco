import { useState } from "react";

export default function EditorialPhoto({ src, eager = false }: { src: string; eager?: boolean }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="editorial-photo">
      <img
        src={failed ? "/placeholder.svg" : src}
        alt=""
        loading={eager ? "eager" : "lazy"}
        onError={() => setFailed(true)}
        data-fallback={failed}
      />
    </div>
  );
}
