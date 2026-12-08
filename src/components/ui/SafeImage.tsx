"use client";

import { useState } from "react";
import Image, { type ImageProps } from "next/image";
import { ImageOff } from "lucide-react";

/**
 * next/image with a designed fallback: a missing or empty asset renders a quiet
 * placeholder instead of the browser's broken-image icon and raw alt text.
 */
export default function SafeImage({ alt, className, ...props }: ImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="absolute inset-0 flex items-center justify-center bg-bg-3"
      >
        <ImageOff size={22} className="text-text-3" aria-hidden />
      </div>
    );
  }

  return <Image alt={alt} className={className} onError={() => setFailed(true)} {...props} />;
}
