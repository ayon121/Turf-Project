// Turf photos are URLs from any website, so we use a plain <img> instead of next/image
// (next/image would need every image host listed in next.config.ts).
export default function TurfImage({ src, alt, className = "" }: { src?: string; alt: string; className?: string }) {
  if (!src) {
    return (
      <div className={`flex items-center justify-center bg-green-50 text-sm text-green-700 ${className}`}>
        No photo
      </div>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className={`object-cover ${className}`} loading="lazy" />;
}
