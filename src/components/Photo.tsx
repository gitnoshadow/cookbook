import Image from "next/image";

export default function Photo({ src, alt, sizes, eager = false, className = "" }: { src: string; alt: string; sizes: string; eager?: boolean; className?: string }) {
  const optimized = src.startsWith("/") || src.startsWith("https://res.cloudinary.com/");
  return <Image src={src} alt={alt} fill sizes={sizes} loading={eager ? "eager" : "lazy"} unoptimized={!optimized} className={`object-cover ${className}`} />;
}
