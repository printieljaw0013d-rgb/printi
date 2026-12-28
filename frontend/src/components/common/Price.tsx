import { formatPriceFromMillimes } from '@printi/shared';
import { useTranslation } from 'react-i18next';
import { cn } from '@/utils/cn';

export function Price({ millimes, className }: { millimes: number; className?: string }) {
  const { i18n } = useTranslation();
  const locale = i18n.language === 'en' ? 'en' : 'fr';

  return (
    <span className={cn('text-orange text-lg font-semibold', className)}>
      {formatPriceFromMillimes(millimes, locale)}
    </span>
  );
}
