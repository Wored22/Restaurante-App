import { useState } from 'react';
import { esUrlSegura } from '@/lib/format';
import './DropzoneImagen.css';

export interface ImagenItem {
  nombre: string;
  url: string;
  progreso: number;
}

interface DropzoneImagenProps {
  inputId: string;
  label: string;
  imagenes: ImagenItem[];
  imagenesReferencia: readonly string[];
  onAgregar: (item: ImagenItem) => void;
  onEliminar: (index: number) => void;
  onLimiteAlcanzado?: () => void;
}

export function DropzoneImagen({
  inputId,
  label,
  imagenes,
  imagenesReferencia,
  onAgregar,
  onEliminar,
  onLimiteAlcanzado,
}: DropzoneImagenProps) {
  const [urlInput, setUrlInput] = useState('');

  const handleAgregar = () => {
    if (imagenes.length >= 10) {
      onLimiteAlcanzado?.();
      return;
    }

    const limpia = urlInput.trim();
    const fallback = imagenesReferencia[imagenes.length % imagenesReferencia.length] ?? '';
    const urlFinal = limpia && esUrlSegura(limpia) ? limpia : fallback;

    onAgregar({
      nombre: `Image 0${imagenes.length + 1}. Png`,
      url: urlFinal,
      progreso: 100,
    });
    setUrlInput('');
  };

  return (
    <div className="form-group">
      <label htmlFor={inputId}>{label}</label>
      <div className="dropzone-box">
        <div className="dropzone-box__icon" aria-hidden="true">
          🖼️
        </div>
        <p className="dropzone-box__hint">Subir imágenes (máx. 10)</p>
        <input
          type="url"
          id={inputId}
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          placeholder="https://images.unsplash.com/..."
          className="dropzone-box__input"
        />
        <button type="button" className="btn-cargar-img" onClick={handleAgregar}>
          Cargar Imágenes
        </button>
      </div>
      <small className="dropzone-small">Puedes subir hasta 10 imágenes</small>

      {imagenes.length > 0 && (
        <div className="lista-archivos">
          {imagenes.map((img, idx) => (
            <div key={`${img.nombre}-${idx}`} className="archivo-item">
              <img src={img.url} alt={img.nombre} className="archivo-item__thumb" width={36} height={36} />
              <div className="archivo-item__meta">
                <div className="archivo-item__name" title={img.nombre}>
                  {img.nombre}
                </div>
                <div className="progreso-barra">
                  <div className="progreso-fill" style={{ width: `${img.progreso}%` }} />
                </div>
              </div>
              <span className="archivo-item__status">
                {img.progreso === 100 ? 'Subido' : `${img.progreso}%`}
              </span>
              <button
                type="button"
                className="archivo-item__delete"
                onClick={() => onEliminar(idx)}
                aria-label={`Eliminar ${img.nombre}`}
              >
                🗑️
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
