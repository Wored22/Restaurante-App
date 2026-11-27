import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import {
  Alert,
  Button,
  Card,
  ImageDropzone,
  Input,
  SectionHeader,
  Select,
  Textarea,
  type ImageUploadItem,
} from '@/components';
import { useActualizarMiRestaurante, useMiRestaurante } from '@/features/admin/hooks/useAdmin';
import { IMAGEN_RESTAURANTE_REFERENCIA } from '@/lib/env';
import { ApiError } from '@/lib/schemas';

export function CuentaSection() {
  const { data: restaurante, isLoading, isError, error, refetch } = useMiRestaurante();
  const actualizarMutation = useActualizarMiRestaurante();

  const [rol, setRol] = useState('Administrador');
  const [nombreDraft, setNombreDraft] = useState<string | null>(null);
  const [descripcion, setDescripcion] = useState('');
  const [direccionDraft, setDireccionDraft] = useState<string | null>(null);
  const [telefonoDraft, setTelefonoDraft] = useState<string | null>(null);
  const [ciudad, setCiudad] = useState('');
  const [imagenes, setImagenes] = useState<ImageUploadItem[]>([]);

  const nombre = nombreDraft ?? restaurante?.nombre ?? '';
  const direccion = direccionDraft ?? restaurante?.direccion ?? '';
  const telefono = telefonoDraft ?? restaurante?.telefono ?? '';

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      await actualizarMutation.mutateAsync({
        nombre: nombre.trim(),
        direccion: direccion.trim() || 'Sin dirección',
        telefono: telefono.trim() || undefined,
      });
      setNombreDraft(null);
      setDireccionDraft(null);
      setTelefonoDraft(null);
      toast.success('Datos de cuenta guardados.');
    } catch (error) {
      toast.error(
        error instanceof ApiError ? error.message : 'No se pudo actualizar el restaurante.',
      );
    }
  };

  if (isLoading) {
    return (
      <section>
        <SectionHeader title="MI CUENTA" />
        <Card className="text-muted-foreground">Cargando información del restaurante...</Card>
      </section>
    );
  }

  if (isError || !restaurante) {
    return (
      <section>
        <SectionHeader title="MI CUENTA" />
        <Alert variant="error" className="mb-4">
          {error instanceof Error
            ? error.message
            : 'No se pudo cargar la información del restaurante.'}
        </Alert>
        <Button variant="secondary" onClick={() => refetch()}>
          Reintentar
        </Button>
      </section>
    );
  }

  return (
    <section>
      <SectionHeader title="MI CUENTA" />

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-6 items-start">
        <Card>
          <Select id="ctaRol" label="Rol" value={rol} onChange={(e) => setRol(e.target.value)}>
            <option value="Administrador">Administrador</option>
            <option value="Encargado">Encargado</option>
          </Select>

          <Input
            id="ctaNombre"
            type="text"
            label="Nombre Del Restaurante"
            value={nombre}
            onChange={(e) => setNombreDraft(e.target.value)}
            placeholder="Ingresar Nombre Comercial"
            required
          />

          <Textarea
            id="ctaDesc"
            label="Descripción"
            rows={4}
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            placeholder="Escribir Algún Comentario Sobre El Restaurante"
          />

          <ImageDropzone
            inputId="ctaUrlImg"
            label="Subir Imagen Del Restaurante"
            images={imagenes}
            referenceImages={IMAGEN_RESTAURANTE_REFERENCIA}
            onAdd={(item) => setImagenes((prev) => [...prev, item])}
            onRemove={(idx) => setImagenes((prev) => prev.filter((_, i) => i !== idx))}
            onLimitReached={() => toast.error('Máximo 10 imágenes permitidas.')}
          />
        </Card>

        <Card>
          <Input
            id="ctaDireccion"
            type="text"
            label="Dirección"
            value={direccion}
            onChange={(e) => setDireccionDraft(e.target.value)}
            placeholder="Escribe Dirección Exacta"
            required
          />

          <Input
            id="ctaTelefono"
            type="text"
            label="Teléfono De Pedidos"
            value={telefono}
            onChange={(e) => setTelefonoDraft(e.target.value)}
            placeholder="Añade Un Número"
          />

          <Input
            id="ctaCiudad"
            type="text"
            label="Ciudad"
            value={ciudad}
            onChange={(e) => setCiudad(e.target.value)}
            placeholder="Añade La Ciudad"
          />

          <Button type="submit" className="mt-2" disabled={actualizarMutation.isPending}>
            {actualizarMutation.isPending ? 'Guardando...' : 'Aplicar Y Guardar'}
          </Button>
        </Card>
      </form>
    </section>
  );
}
