import { useState } from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';
import { Button } from '@/components/Button';
import { esUrlSegura } from '@/lib/format';

export interface ImageUploadItem {
  nombre: string;
  url: string;
  progreso: number;
}

interface ImageDropzoneProps {
  inputId: string;
  label: string;
  images: ImageUploadItem[];
  referenceImages: readonly string[];
  onAdd: (item: ImageUploadItem) => void;
  onRemove: (index: number) => void;
  onLimitReached?: () => void;
}

export function ImageDropzone({
  inputId,
  label,
  images,
  referenceImages,
  onAdd,
  onRemove,
  onLimitReached,
}: ImageDropzoneProps) {
  const [urlInput, setUrlInput] = useState('');

  const handleAgregar = () => {
    if (images.length >= 10) {
      onLimitReached?.();
      return;
    }

    const limpia = urlInput.trim();
    const fallback = referenceImages[images.length % referenceImages.length] ?? '';
    const urlFinal = limpia && esUrlSegura(limpia) ? limpia : fallback;

    onAdd({
      nombre: `Image 0${images.length + 1}. Png`,
      url: urlFinal,
      progreso: 100,
    });
    setUrlInput('');
  };

  return (
    <div className="mb-4 last:mb-0">
      <label htmlFor={inputId} className="block text-xs font-semibold text-muted-foreground mb-1.5">
        {label}
      </label>
      <div className="border-[1.5px] border-dashed border-info/50 bg-info-soft/60 rounded-lg p-5 text-center mb-2">
        <div className="flex justify-center text-info mb-1" aria-hidden="true">
          <ImagePlus className="w-7 h-7" />
        </div>
        <p className="text-xs text-muted-foreground">Subir imágenes (máx. 10)</p>
        <input
          type="url"
          id={inputId}
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          placeholder="https://images.unsplash.com/..."
          className="mt-2 w-full px-3 py-2 bg-card border border-input-border rounded-md text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
        />
        <Button
          variant="primary"
          size="sm"
          className="mt-2.5 bg-info text-info-foreground hover:opacity-90"
          onClick={handleAgregar}
        >
          Cargar Imágenes
        </Button>
      </div>
      <small className="text-xs text-muted-foreground">Puedes subir hasta 10 imágenes</small>

      {images.length > 0 && (
        <div className="flex flex-col gap-2 mt-2.5">
          {images.map((img, idx) => (
            <div
              key={`${img.nombre}-${idx}`}
              className="flex items-center justify-between gap-3 border border-border rounded-lg px-3 py-2 bg-surface"
            >
              <img
                src={img.url}
                alt={img.nombre}
                className="w-9 h-9 object-cover rounded-md shrink-0"
                width={36}
                height={36}
              />
              <div className="flex-1 min-w-0">
                <div className="text-xs font-semibold truncate" title={img.nombre}>
                  {img.nombre}
                </div>
                <div className="h-1.5 bg-border rounded-full overflow-hidden mt-1">
                  <div
                    className="h-full bg-primary rounded-full"
                    style={{ width: `${img.progreso}%` }}
                  />
                </div>
              </div>
              <span className="text-[11px] text-muted-foreground shrink-0">
                {img.progreso === 100 ? 'Subido' : `${img.progreso}%`}
              </span>
              <Button
                variant="icon"
                onClick={() => onRemove(idx)}
                aria-label={`Eliminar ${img.nombre}`}
              >
                <Trash2 className="w-3.5 h-3.5 text-destructive" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
