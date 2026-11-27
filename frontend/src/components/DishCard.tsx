import type { ReactNode } from 'react';
import { Badge } from '@/components/Badge';
import { formatearMoneda } from '@/lib/format';

interface DishCardProps {
  title: string;
  description?: string | null;
  price: number;
  imageUrl: string;
  categoryLabel?: string;
  statusBadge?: ReactNode;
  footer?: ReactNode;
}

export function DishCard({
  title,
  description,
  price,
  imageUrl,
  categoryLabel,
  statusBadge,
  footer,
}: DishCardProps) {
  return (
    <article className="bg-card text-card-foreground border border-border rounded-xl overflow-hidden flex flex-col shadow-xs min-w-0 text-left">
      <div className="relative h-40 w-full shrink-0 bg-muted">
        <img
          src={imageUrl}
          alt={title}
          className="w-full h-full object-cover"
          width={320}
          height={160}
        />
        {categoryLabel && (
          <Badge variant="primary" className="absolute top-2 right-2">
            {categoryLabel}
          </Badge>
        )}
      </div>
      <div className="p-4 flex-1 flex flex-col justify-between min-w-0">
        <div className="min-w-0">
          <h3 className="text-base font-bold truncate" title={title}>
            {title}
          </h3>
          {description && (
            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{description}</p>
          )}
        </div>

        <div className="mt-3.5">
          <div className="flex items-center justify-between gap-2">
            <strong className="text-primary text-base font-bold">
              S/. {formatearMoneda(price)}
            </strong>
            {statusBadge}
          </div>
          {footer && <div className="mt-3">{footer}</div>}
        </div>
      </div>
    </article>
  );
}
