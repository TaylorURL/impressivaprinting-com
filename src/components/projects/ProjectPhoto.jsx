import Picture from '@components/ui/Picture.jsx';

// Built-in photos have WebP and AVIF copies at two widths; an uploaded one is a single file.
export default function ProjectPhoto({ photo, alt, sizes, className = '' }) {
  if (photo.url) {
    return (
      <img
        src={photo.url}
        alt={alt}
        width={photo.width}
        height={photo.height}
        loading="lazy"
        decoding="async"
        className={className}
      />
    );
  }
  return (
    <Picture
      src={photo.src}
      alt={alt}
      width={photo.width}
      height={photo.height}
      sizes={sizes}
      className={className}
    />
  );
}
