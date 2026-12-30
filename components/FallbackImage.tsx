"use client";

import React, { useState } from "react";

interface FallbackImageProps {
  src: string;
  alt: string;
  className?: string;
  fallback: React.ReactNode;
}

export function FallbackImage({
  src,
  alt,
  className = "",
  fallback,
}: FallbackImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return <>{fallback}</>;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}
