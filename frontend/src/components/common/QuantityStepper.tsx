import { Minus, Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';

export function QuantityStepper({
  value,
  min = 1,
  max = 99,
  onChange,
}: {
  value: number;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
}) {
  const { t } = useTranslation();

  return (
    <div className="border-border inline-flex items-center rounded-[10px] border">
      <Button
        variant="ghost"
        size="icon"
        aria-label={t('design.decrease')}
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
      >
        <Minus className="h-4 w-4" />
      </Button>
      <span className="text-navy min-w-8 text-center text-sm font-medium">{value}</span>
      <Button
        variant="ghost"
        size="icon"
        aria-label={t('design.increase')}
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
      >
        <Plus className="h-4 w-4" />
      </Button>
    </div>
  );
}
