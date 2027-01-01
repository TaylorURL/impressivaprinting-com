import Picture from '@components/ui/Picture.jsx';

// Built-in photos have WebP and AVIF copies at two widths; an uploaded one is a single file.
export default function ProjectPhoto({
  photo,
  alt,
  sizes,
  className = '',
  eager = false,
  priority = false,
}) {
  if (photo.url) {
    return (
      <img
        src={photo.url}
        alt={alt}
        width={photo.width}
        height={photo.height}
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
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
      eager={eager}
      priority={priority}
      className={className}
    />
  );
}
