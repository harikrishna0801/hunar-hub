import { useState, useEffect } from 'react';
import { Package } from 'lucide-react';

// Product photo that falls back to a neutral icon when missing or broken.
// The parent supplies the fixed-size frame; the image fills it with object-cover.
const ProductImage = ({ src, alt, iconSize = 32 }) => {
  const [failed, setFailed] = useState(false);
  useEffect(() => { setFailed(false); }, [src]);

  if (!src || failed) {
    return <Package size={iconSize} style={{ color: 'var(--color-border)' }} aria-hidden="true" />;
  }
  return (
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
    />
  );
};

export default ProductImage;
