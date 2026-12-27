import React from "react";
import Image from "next/image";

interface LogoProps {
  className?: string;
  imageClassName?: string;
  imageStyle?: React.CSSProperties;
  sizes?: string;
  priority?: boolean;
}

export default function Logo({
  className = "w-20 h-30 sm:w-24 sm:h-36",
  imageClassName = "",
  imageStyle,
  sizes = "(max-width: 639px) 80px, 96px",
  priority = false,
}: LogoProps) {
  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      <Image
        src="/le-logo.png"
        alt="Asma Khan's Literature Edit Logo"
        fill
        sizes={sizes}
        priority={priority}
        className={`object-contain object-left ${imageClassName}`}
        style={imageStyle}
      />
    </div>
  );
}
