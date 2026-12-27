import { useRef, useState, type ChangeEvent } from 'react';
import { FileText, Loader2, Trash2, Upload } from 'lucide-react';
import { auth } from '../firebase.ts';
import { deleteMediaFile, uploadMediaFile } from '../utils/api.ts';
import { prepareFileForUpload } from '../utils/imageOptimize.ts';
import { safeUrl } from '../utils/safeUrl.ts';

interface MediaUploadControlProps {
  token: string;
  label: string;
  value: string;
  accept: 'image' | 'pdf';
  helperText?: string;
  onChange: (nextUrl: string) => void;
}

export function MediaUploadControl({
  token,
  label,
  value,
  accept,
  helperText,
  onChange,
}: MediaUploadControlProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  const safeValue = safeUrl(value);

  const getFreshToken = async (): Promise<string> => {
    if (auth.currentUser) {
      return auth.currentUser.getIdToken();
    }
    return token;
  };

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setError(null);
    setNote(null);

    if (accept === 'pdf' && file.type !== 'application/pdf') {
      setError('Please select a valid PDF document.');
      return;
    }
    if (accept === 'image' && !file.type.startsWith('image/')) {
      setError('Please select a PNG, JPEG, WebP, or GIF image.');
      return;
    }

    setUploading(true);
    try {
      const activeToken = await getFreshToken();
      const prepared = await prepareFileForUpload(file);
      const uploaded = await uploadMediaFile(activeToken, prepared.dataBase64, file.name);
      if (value && value.startsWith('/api/media/')) {
        await deleteMediaFile(activeToken, value);
      }
      onChange(uploaded.url);
      const kb = Math.max(1, Math.round(uploaded.sizeBytes / 1024));
      setNote(`Uploaded (${kb} KB). Remember to click Save Changes.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = async () => {
    setError(null);
    setNote(null);
    try {
      const activeToken = await getFreshToken();
      if (value && value.startsWith('/api/media/')) {
        await deleteMediaFile(activeToken, value);
      }
      onChange('');
      setNote('Removed. Click Save Changes to persist.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Remove failed.');
    }
  };

  return (
    <div className="rounded-md border border-slate-200 bg-slate-50 p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-slate-700">{label}</span>
        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="file"
            accept={accept === 'pdf' ? 'application/pdf' : 'image/png,image/jpeg,image/webp,image/gif'}
            onChange={handleFile}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#0B1F3A] hover:border-[#0B1F3A] disabled:opacity-60"
          >
            {uploading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Upload className="h-3.5 w-3.5" />
            )}
            <span>{safeValue ? 'Replace' : accept === 'pdf' ? 'Upload PDF' : 'Upload Image'}</span>
          </button>
          {safeValue ? (
            <button
              type="button"
              onClick={handleRemove}
              aria-label={`Remove ${label}`}
              className="inline-flex items-center gap-1 rounded border border-red-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-red-700 hover:bg-red-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Remove</span>
            </button>
          ) : null}
        </div>
      </div>

      {safeValue ? (
        accept === 'image' ? (
          <div className="mt-3 overflow-hidden rounded border border-slate-200 bg-white">
            <img
              src={safeValue}
              alt={label}
              referrerPolicy="no-referrer"
              className="max-h-40 w-full object-contain bg-slate-100"
            />
          </div>
        ) : (
          <div className="mt-3 flex items-center gap-2 rounded border border-slate-200 bg-white px-3 py-2 text-xs">
            <FileText className="h-4 w-4 shrink-0 text-[#1D4ED8]" />
            <a
              href={safeValue}
              target="_blank"
              rel="noopener noreferrer"
              className="truncate font-medium text-[#1D4ED8] hover:underline"
            >
              View uploaded PDF document
            </a>
          </div>
        )
      ) : null}

      {helperText && !error && !note ? (
        <p className="mt-2 text-[11px] text-slate-500">{helperText}</p>
      ) : null}
      {error ? <p className="mt-2 text-[11px] font-medium text-red-700">{error}</p> : null}
      {note ? <p className="mt-2 text-[11px] font-medium text-[#1D4ED8]">{note}</p> : null}
    </div>
  );
}
