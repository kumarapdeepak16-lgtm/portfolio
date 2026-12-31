import { useEffect } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { safeUrl } from '../utils/safeUrl.ts';

export interface LightboxDocument {
  title: string;
  subtitle?: string;
  category?: string;
  imageUrl: string;
  metaLines?: string[];
  verificationUrl?: string;
}

interface DocumentLightboxModalProps {
  documentItem: LightboxDocument | null;
  onClose: () => void;
}

export function DocumentLightboxModal({ documentItem, onClose }: DocumentLightboxModalProps) {
  useEffect(() => {
    if (!documentItem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [documentItem, onClose]);

  if (!documentItem) return null;

  const imgSrc = safeUrl(documentItem.imageUrl);
  const verifyHref = safeUrl(documentItem.verificationUrl);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={documentItem.title}
      className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-[#050E1C]/80 p-4 sm:p-6 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="relative my-auto flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-lg border border-slate-300 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-white px-5 py-4 sm:px-7">
          <div className="min-w-0">
            {documentItem.category ? (
              <p className="font-mono text-[11px] font-medium tracking-wider text-[#1A4ED8] uppercase">
                {documentItem.category}
              </p>
            ) : null}
            <h3 className="mt-0.5 font-display text-base font-bold text-[#071324] sm:text-lg">
              {documentItem.title}
            </h3>
            {documentItem.subtitle ? (
              <p className="mt-0.5 text-xs text-slate-600">{documentItem.subtitle}</p>
            ) : null}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {verifyHref ? (
              <a
                href={verifyHref}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#071324] transition-colors hover:border-[#071324]"
              >
                <span>Verify Credential</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ) : null}
            <button
              type="button"
              aria-label="Close document preview"
              onClick={onClose}
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 text-slate-600 transition-colors hover:border-[#071324] hover:text-[#071324]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto bg-[#F6F7FA] p-4 sm:p-6">
          {imgSrc ? (
            <div className="mx-auto flex justify-center">
              <img
                src={imgSrc}
                alt={documentItem.title}
                referrerPolicy="no-referrer"
                className="max-h-[68vh] w-auto rounded border border-slate-200 bg-white object-contain shadow-sm"
              />
            </div>
          ) : null}
        </div>

        {(documentItem.metaLines && documentItem.metaLines.length > 0) || verifyHref ? (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-white px-5 py-3.5 sm:px-7">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
              {documentItem.metaLines?.map((line, i) => (
                <span key={i} className="font-mono text-[11px] tabular-nums">
                  {line}
                </span>
              ))}
            </div>
            {verifyHref ? (
              <a
                href={verifyHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex sm:hidden items-center gap-1 text-xs font-semibold text-[#1A4ED8]"
              >
                <span>Verify Credential</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
