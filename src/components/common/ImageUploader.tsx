import { useRef, useState } from 'react';
import { uploadToCloudinary, type CloudinaryUploadResult } from '@/utils/cloudinary';

interface Props {
  onUploadSuccess: (result: CloudinaryUploadResult) => void;
  onUploadError?: (error: string) => void;
  label?: string;
  hint?: string;
  accept?: string;
  maxSizeMB?: number;
  disabled?: boolean;
}

type UploadState = 'idle' | 'uploading' | 'success' | 'error';

export function ImageUploader({
  onUploadSuccess,
  onUploadError,
  label = 'Subir archivo',
  hint = 'JPG, PNG, WEBP o PDF. Maximo 5MB.',
  accept = 'image/jpeg,image/png,image/webp,application/pdf',
  maxSizeMB = 5,
  disabled = false,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<UploadState>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [preview, setPreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const processFile = async (file: File) => {
    setState('uploading');
    setErrorMsg('');
    setFileName(file.name);

    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => setPreview(event.target?.result as string);
      reader.readAsDataURL(file);
    } else {
      setPreview(null);
    }

    try {
      const result = await uploadToCloudinary(file, { maxSizeMB });
      setState('success');
      onUploadSuccess(result);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error desconocido';
      setState('error');
      setErrorMsg(message);
      setPreview(null);
      onUploadError?.(message);
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) void processFile(file);
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) void processFile(file);
  };

  const handleReset = () => {
    setState('idle');
    setPreview(null);
    setFileName('');
    setErrorMsg('');
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className="w-full">
      {label && <p className="mb-1 text-sm font-medium text-ink-secondary">{label}</p>}

      <div
        onClick={() => {
          if (!disabled && state !== 'uploading') inputRef.current?.click();
        }}
        onDrop={handleDrop}
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        className={[
          'relative rounded-lg border border-dashed p-5 text-center transition',
          disabled || state === 'uploading' ? 'cursor-not-allowed opacity-70' : 'cursor-pointer',
          isDragging || state === 'uploading'
            ? 'border-brand-500/60 bg-brand-500/10'
            : 'border-surface-border bg-surface-tertiary/45 hover:border-brand-500/50',
          state === 'success' ? 'border-emerald-500/50 bg-emerald-500/10' : '',
          state === 'error' ? 'border-red-500/50 bg-red-500/10' : '',
        ].join(' ')}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={handleFileChange}
          className="hidden"
          disabled={disabled || state === 'uploading'}
        />

        {state === 'idle' && (
          <div className="flex flex-col items-center gap-2">
            <UploadIcon />
            <p className="text-sm text-ink-secondary">
              <span className="font-medium text-brand-300">Haz clic para subir</span> o arrastra tu archivo aqui
            </p>
            {hint && <p className="text-xs text-ink-muted">{hint}</p>}
          </div>
        )}

        {state === 'uploading' && (
          <div className="flex flex-col items-center gap-3">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-500 border-t-transparent" />
            <p className="text-sm font-medium text-brand-300">Subiendo {fileName}...</p>
          </div>
        )}

        {state === 'success' && (
          <div className="flex flex-col items-center gap-3">
            {preview ? (
              <img
                src={preview}
                alt="Comprobante"
                className="max-h-48 rounded border border-surface-border object-contain"
              />
            ) : (
              <div className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-sm text-emerald-300">
                {fileName}
              </div>
            )}
            <p className="text-xs font-medium text-emerald-300">Archivo subido correctamente</p>
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                handleReset();
              }}
              className="text-xs text-ink-muted underline underline-offset-4 hover:text-ink-secondary"
            >
              Cambiar archivo
            </button>
          </div>
        )}

        {state === 'error' && (
          <div className="flex flex-col items-center gap-2">
            <p className="text-sm font-medium text-red-300">{errorMsg}</p>
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                handleReset();
              }}
              className="text-xs text-red-300 underline underline-offset-4 hover:text-red-200"
            >
              Intentar de nuevo
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function UploadIcon() {
  return (
    <svg className="h-9 w-9 text-ink-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M7.5 7.5L12 3m0 0l4.5 4.5M12 3v13.5"
      />
    </svg>
  );
}
