"use client";

import { useEffect, useState } from "react";

type Props = {
  /** Preferido: proxy `/api/uploads/...` o URL absoluta ya válida. */
  srcProxy: string;
  /** Si el proxy falla, intentar carga directa al API (`BACK_URL` + `/uploads/...`). */
  srcDirecto: string | null;
  alt: string;
  className?: string;
};

export function ImagenConFallback({ srcProxy, srcDirecto, alt, className }: Props) {
  const [src, setSrc] = useState(srcProxy);

  useEffect(() => {
    setSrc(srcProxy);
  }, [srcProxy]);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => {
        if (srcDirecto && src !== srcDirecto) {
          setSrc(srcDirecto);
        }
      }}
    />
  );
}
