import { useState } from 'react';

type Props = {
  name?: string | null;
  src?: string | null;
  size?: 'small' | 'medium' | 'large';
  className?: string;
};

export function Avatar({ name, src, size = 'medium', className = '' }: Props) {
  const [imageFailed, setImageFailed] = useState(false);
  const initial = name?.trim().charAt(0).toUpperCase() || 'I';

  return (
    <span className={`avatar avatar-${size} ${className}`.trim()} aria-label={name || 'Inkwell writer'}>
      {src && !imageFailed ? (
        <img src={src} alt="" onError={() => setImageFailed(true)} />
      ) : (
        initial
      )}
    </span>
  );
}
