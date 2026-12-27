import { useState } from 'react';
import { FileImage, Layers } from 'lucide-react';
import { safeUrl } from '../utils/safeUrl.ts';

interface MediaPlaceholderProps {
  src?: string;
  alt: string;
  label: string;
  sublabel?: string;
  aspectClass?: string;
  variant?: 'photo' | 'diagram';
  imgClassName?: string;
  onClick?: () => void;
}

export function MediaPlaceholder({
  src,
  alt,
  label,
  sublabel,
  aspectClass = 'aspect-[16/10]',
  variant = 'photo',
  imgClassName = 'object-cover object-center',
  onClick,
}: MediaPlaceholderProps) {
  const [failed, setFailed] = useState(false);
  const validSrc = safeUrl(src);
  const showImage = Boolean(validSrc && !failed);

  const Icon = variant === 'diagram' ? Layers : FileImage;

  return (
    <div
      onClick={onClick}
      className={`relative w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-50 ${aspectClass} ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      {showImage ? (
        <img
          src={validSrc}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className={`h-full w-full transition-transform duration-300 ${imgClassName}`}
        />
      ) : (
        <div className="blueprint-grid flex h-full w-full flex-col items-center justify-center px-6 py-8 text-center">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 bg-white text-[#0B1F3A]">
            <Icon className="h-4.5 w-4.5" strokeWidth={1.6} />
          </div>
          <p className="text-xs font-semibold tracking-wide text-slate-700">{label}</p>
          {sublabel ? (
            <p className="mt-1 max-w-xs text-xs text-slate-500">{sublabel}</p>
          ) : null}
        </div>
      )}
    </div>
  );
}
