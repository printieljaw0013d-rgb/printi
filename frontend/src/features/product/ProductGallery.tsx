import { Heart, Maximize2 } from 'lucide-react';
import { useState, type MouseEvent } from 'react';
import { useTranslation } from 'react-i18next';
import type { CatalogProductImage } from '@printi/shared';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { getImageAlt } from '@/features/catalog/locale';
import { cn } from '@/utils/cn';

export function ProductGallery({
  images,
  locale,
  favorite,
  favoriteLabel,
  onToggleFavorite,
}: {
  images: CatalogProductImage[];
  locale: string;
  favorite: boolean;
  favoriteLabel: string;
  onToggleFavorite: () => void;
}) {
  const { t } = useTranslation();
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState({ x: 50, y: 50, active: false });
  const [open, setOpen] = useState(false);
  const current = images[index] ?? images[0];

  if (!current) {
    return null;
  }

  function handleMove(event: MouseEvent<HTMLButtonElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    setZoom({
      x: ((event.clientX - rect.left) / rect.width) * 100,
      y: ((event.clientY - rect.top) / rect.height) * 100,
      active: true,
    });
  }

  return (
    <div>
      <div className="relative">
        <button
          type="button"
          className="relative block w-full overflow-hidden rounded-[12px]"
          onMouseMove={handleMove}
          onMouseLeave={() => setZoom((state) => ({ ...state, active: false }))}
          onClick={() => setOpen(true)}
          aria-label={t('product.zoom')}
        >
          <img
            src={current.src}
            alt={getImageAlt(current, locale)}
            className="h-[280px] w-full object-cover transition-transform duration-200 md:h-[360px]"
            style={
              zoom.active
                ? { transform: 'scale(1.8)', transformOrigin: `${zoom.x}% ${zoom.y}%` }
                : undefined
            }
          />
        </button>
        <button
          type="button"
          aria-label={favoriteLabel}
          onClick={onToggleFavorite}
          className="text-navy absolute top-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm"
        >
          <Heart className={cn('h-4 w-4', favorite && 'fill-orange text-orange')} />
        </button>
        <span className="text-navy absolute right-3 bottom-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90">
          <Maximize2 className="h-4 w-4" />
        </span>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-3">
        {images.map((image, imageIndex) => (
          <button
            key={`${image.src}-${imageIndex}`}
            type="button"
            onClick={() => setIndex(imageIndex)}
            className={cn(
              'overflow-hidden rounded-[10px] border',
              imageIndex === index ? 'border-orange' : 'border-border',
            )}
          >
            <img
              src={image.src}
              alt={getImageAlt(image, locale)}
              className="h-20 w-full object-cover"
            />
          </button>
        ))}
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-4xl p-3">
          <DialogTitle className="sr-only">{t('product.zoom')}</DialogTitle>
          <img
            src={current.src}
            alt={getImageAlt(current, locale)}
            className="max-h-[80vh] w-full rounded-[10px] object-contain"
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
