import { useState, type FormEvent } from 'react';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import {
  Badge,
  Button,
  Card,
  DishCard,
  ImageDropzone,
  Input,
  SectionHeader,
  Select,
  Textarea,
  type ImageUploadItem,
} from '@/components';
import { useCategoriasAdmin, useGuardarProducto } from '@/features/admin/hooks/useAdmin';
import type { ProductoResponse } from '@/features/admin/types/admin.types';
import { IMAGENES_REFERENCIA } from '@/lib/env';
import { ApiError } from '@/lib/schemas';

interface ProductoFormSectionProps {
  productoEditar: ProductoResponse | null;
  onVolverACarta: () => void;
}

export function ProductoFormSection({
  productoEditar,
  onVolverACarta,
}: ProductoFormSectionProps) {
  const { data: categorias = [], isLoading: cargandoCategorias, isError: errorCategorias } =
    useCategoriasAdmin();
  const guardarMutation = useGuardarProducto();

  const [nombre, setNombre] = useState(productoEditar?.nombre ?? '');
  const [precio, setPrecio] = useState(
    productoEditar ? String(productoEditar.precioActual) : '',
  );
  const [descripcion, setDescripcion] = useState(productoEditar?.descripcion ?? '');
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState<number | null>(
    productoEditar?.categoriaId ?? null,
  );
  const [imagenes, setImagenes] = useState<ImageUploadItem[]>([]);

  const categoriaId = categoriaSeleccionada ?? categorias[0]?.id ?? 0;
  const categoriaNombre = categorias.find((c) => c.id === categoriaId)?.nombre ?? 'Entrantes';
  const precioPreview = Number(precio || 28.5);
  const imgPreview = imagenes[0]?.url ?? IMAGENES_REFERENCIA[0];
  const disponible = productoEditar?.disponible ?? true;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!categoriaId) {
      toast.error('Crea o selecciona una categoría primero.');
      return;
    }

    try {
      await guardarMutation.mutateAsync({
        id: productoEditar?.id,
        payload: {
          categoriaId,
          nombre: nombre.trim(),
          descripcion: descripcion.trim() || undefined,
          precioActual: Number(precio),
        },
      });
      toast.success(productoEditar ? 'Producto actualizado.' : 'Producto añadido a la carta.');
      onVolverACarta();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'No se pudo guardar el producto.');
    }
  };

  return (
    <section>
      <SectionHeader
        title={
          productoEditar
            ? `EDITAR PRODUCTO: ${productoEditar.nombre.toUpperCase()}`
            : 'AÑADIR PRODUCTOS'
        }
        action={
          <Button variant="secondary" onClick={onVolverACarta}>
            <ArrowLeft className="w-4 h-4" />
            Volver a Carta
          </Button>
        }
      />

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-[1.35fr_0.65fr] gap-6 items-start"
      >
        <Card>
          <Input
            id="prodNombre"
            type="text"
            label="Nombre Del Producto"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Ingresar Nombre De Producto"
            required
          />

          <Input
            id="prodPrecio"
            type="number"
            label="Precio (Soles)"
            step="0.10"
            min="0"
            value={precio}
            onChange={(e) => setPrecio(e.target.value)}
            placeholder="S/. 0.00"
            required
          />

          <Textarea
            id="prodDesc"
            label="Descripción"
            rows={4}
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            placeholder="Escribir Algún Comentario"
          />

          <Select
            id="prodCategoria"
            label="Categoría"
            value={categoriaId}
            onChange={(e) => setCategoriaSeleccionada(Number(e.target.value))}
            disabled={cargandoCategorias || errorCategorias || categorias.length === 0}
            required
          >
            {cargandoCategorias && <option value={0}>Cargando categorías...</option>}
            {errorCategorias && <option value={0}>Error al cargar categorías</option>}
            {!cargandoCategorias && !errorCategorias && categorias.length === 0 && (
              <option value={0}>Sin categorías disponibles</option>
            )}
            {categorias.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.nombre}
              </option>
            ))}
          </Select>

          <ImageDropzone
            inputId="prodUrlImg"
            label="Subir Imagen Del Producto"
            images={imagenes}
            referenceImages={IMAGENES_REFERENCIA}
            onAdd={(item) => setImagenes((prev) => [...prev, item])}
            onRemove={(idx) => setImagenes((prev) => prev.filter((_, i) => i !== idx))}
            onLimitReached={() => toast.error('Máximo 10 imágenes.')}
          />
        </Card>

        <Card className="text-center">
          <p className="text-left text-sm font-semibold text-muted-foreground mb-4">
            Visualización De Tarjeta
          </p>

          <div className="mb-5">
            <DishCard
              title={nombre.trim() || 'Ensalada Mixta'}
              description={
                descripcion.trim() || 'Ensalada de verduras frescas con aderezo especial'
              }
              price={Number.isFinite(precioPreview) ? precioPreview : 28.5}
              categoryLabel={categoriaNombre}
              imageUrl={imgPreview}
              statusBadge={
                <Badge variant={disponible ? 'success' : 'destructive'}>
                  {disponible ? 'En venta' : 'Pausado'}
                </Badge>
              }
            />
          </div>

          <Button type="submit" disabled={guardarMutation.isPending}>
            {guardarMutation.isPending ? 'Guardando...' : 'Aplicar Y Guardar'}
          </Button>
        </Card>
      </form>
    </section>
  );
}
