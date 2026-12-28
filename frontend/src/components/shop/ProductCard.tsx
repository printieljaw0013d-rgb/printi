import { Heart, ShoppingCart, Star } from 'lucide-react';
import { Link } from 'react-router';
import { Price } from '@/components/common/Price';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/utils/cn';

export interface ProductCardProps {
  name: string;
  description: string;
  priceMillimes: number;
  imageSrc: string;
  imageAlt: string;
  href?: string;
  badge?: string;
  addLabel: string;
  favoriteLabel: string;
  isFavorite?: boolean;
  onAdd?: () => void;
  onToggleFavorite?: () => void;
}

export function ProductCard({
  name,
  description,
  priceMillimes,
  imageSrc,
  imageAlt,
  href,
  badge,
  addLabel,
  favoriteLabel,
  isFavorite = false,
  onAdd,
  onToggleFavorite,
}: ProductCardProps) {
  const media = (
    <img src={imageSrc} alt={imageAlt} className="h-44 w-full object-cover" />
  );

  return (
    <Card className="overflow-hidden">
      <div className="relative">
        {href ? <Link to={href}>{media}</Link> : media}
        {badge ? (
          <Badge className="absolute top-3 left-3 gap-1" variant="orange">
            <Star className="h-3 w-3 fill-white" />
            {badge}
          </Badge>
        ) : null}
        <button
          type="button"
          aria-label={favoriteLabel}
          onClick={onToggleFavorite}
          className="text-navy absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-sm"
        >
          <Heart className={cn('h-4 w-4', isFavorite && 'fill-orange text-orange')} />
        </button>
      </div>
      <div className="flex flex-col gap-2 p-4">
        {href ? (
          <Link to={href} className="text-navy text-base font-semibold hover:text-orange">
            {name}
          </Link>
        ) : (
          <h3 className="text-navy text-base font-semibold">{name}</h3>
        )}
        <p className="text-muted text-sm">{description}</p>
        <div className="mt-2 flex items-center justify-between gap-3">
          <Price millimes={priceMillimes} />
          <Button
            size="sm"
            variant="outline"
            className="border-orange text-orange hover:bg-orange hover:text-white whitespace-nowrap"
            onClick={onAdd}
          >
            <ShoppingCart className="h-4 w-4" />
            {addLabel}
          </Button>
        </div>
      </div>
    </Card>
  );
}
