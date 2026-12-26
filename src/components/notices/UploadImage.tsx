"use client";

import Image, { type ImageProps } from "next/image";

/** next/image for uploaded files: asks the uploads route for a copy sized to the screen. */
export function UploadImage({ alt, ...props }: Omit<ImageProps, "loader" | "src"> & { src: string }) {
  return <Image {...props} alt={alt} loader={({ src, width }) => `${src}?w=${width}`} />;
}
