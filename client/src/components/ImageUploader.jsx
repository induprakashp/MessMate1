import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Trash2, AlertCircle } from 'lucide-react';
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_SIZE_BYTES } from '../utils/constants';
import { resolveImageUrl } from '../utils/formatters';

export default function ImageUploader({
  label = 'Photograph (Optional)',
  file,
  existingImageUrl = '',
  onFileChange,
  onRemoveExisting,
}) {
  const inputRef = useRef(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!file) {
      setPreviewUrl('');
      return undefined;
    }
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  const handleSelect = (e) => {
    setError('');
    const selected = e.target.files?.[0];
    if (!selected) return;

    if (!ALLOWED_IMAGE_TYPES.includes(selected.type)) {
      setError('Unsupported file type. Please choose JPG, JPEG, PNG, or WEBP.');
      e.target.value = '';
      return;
    }

    if (selected.size > MAX_IMAGE_SIZE_BYTES) {
      setError('Image size must be 5 MB or smaller.');
      e.target.value = '';
      return;
    }

    onFileChange(selected);
  };

  const handleClear = () => {
    setError('');
    if (inputRef.current) inputRef.current.value = '';
    if (file) {
      onFileChange(null);
    } else if (existingImageUrl && onRemoveExisting) {
      onRemoveExisting();
    }
  };

  const activePreview = previewUrl || resolveImageUrl(existingImageUrl);

  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-ink">{label}</label>

      {activePreview ? (
        <div className="relative overflow-hidden rounded-2xl border border-gray-200 bg-surface p-2">
          <img
            src={activePreview}
            alt="Selected preview"
            className="max-h-56 w-full rounded-xl object-contain bg-white"
          />
          <button
            type="button"
            onClick={handleClear}
            className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-danger transition hover:bg-red-100"
          >
            <Trash2 size={14} /> Remove Image
          </button>
        </div>
      ) : (
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 bg-surface px-4 py-6 text-center transition hover:border-primary/50 hover:bg-primary-light/20">
          <ImagePlus size={28} className="mb-2 text-primary" />
          <span className="text-sm font-semibold text-ink">Click to upload photo</span>
          <span className="mt-1 text-xs text-muted">JPG, JPEG, PNG or WEBP • Max 5 MB</span>
          <input
            ref={inputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            onChange={handleSelect}
            className="hidden"
          />
        </label>
      )}

      {error && (
        <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-danger">
          <AlertCircle size={13} /> {error}
        </p>
      )}
    </div>
  );
}
