interface IconProps {
  src: string;
  alt: string;
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function Icon({ src, alt, className = "", size = "md" }: IconProps) {
  const sizeClasses = {
    sm: "w-5 h-5",
    md: "w-6 h-6",
    lg: "w-8 h-8",
  };

  return (
    <img
      src={src}
      alt={alt}
      className={`${sizeClasses[size]} object-contain ${className}`}
      style={{ filter: "brightness(0) saturate(100%) invert(37%) sepia(45%) saturate(826%) hue-rotate(127deg) brightness(92%) contrast(90%)" }}
    />
  );
}
