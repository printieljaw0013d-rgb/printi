import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Price } from '@/components/common/Price';
import { QuantityStepper } from '@/components/common/QuantityStepper';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toCartInput } from '@/features/cart/map';
import { quoteCart } from '@/services/commerce.service';
import { useCartStore } from '@/stores/cart-store';

export function CartPage() {
  const { t } = useTranslation();
  const { items, removeItem, setQuantity } = useCartStore();
  const [coupon, setCoupon] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const quoteQuery = useQuery({
    queryKey: ['cart-quote', items, appliedCoupon],
    queryFn: () =>
      quoteCart({
        items: toCartInput(items),
        couponCode: appliedCoupon || undefined,
      }),
    enabled: items.length > 0,
    retry: false,
  });

  const quote = quoteQuery.data;
  const fallbackTotal = items.reduce((sum, line) => sum + line.priceMillimes * line.quantity, 0);

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-navy text-3xl font-semibold">{t('cart.title')}</h1>
      {items.length === 0 ? (
        <p className="text-muted mt-4">{t('cart.empty')}</p>
      ) : (
        <div className="mt-6 space-y-4">
          {items.map((line) => (
            <div
              key={line.lineId ?? line.productId}
              className="border-border flex flex-wrap items-center gap-4 rounded-[12px] border p-4"
            >
              <img src={line.imageSrc} alt="" className="h-16 w-16 rounded-lg object-cover" />
              <div className="min-w-40 flex-1">
                <p className="text-navy font-medium">{line.name}</p>
                {line.customizations && Object.keys(line.customizations).length > 0 ? (
                  <p className="text-muted mt-1 text-xs">
                    {Object.values(line.customizations).filter(Boolean).join(' · ')}
                  </p>
                ) : null}
                <Price millimes={line.priceMillimes} className="mt-1 block text-sm" />
              </div>
              <QuantityStepper
                value={line.quantity}
                onChange={(value) => setQuantity(line.lineId ?? line.productId, value)}
              />
              <Price millimes={line.priceMillimes * line.quantity} />
              <Button variant="ghost" onClick={() => removeItem(line.lineId ?? line.productId)}>
                {t('cart.remove')}
              </Button>
            </div>
          ))}

          <div className="flex flex-wrap gap-2">
            <Input
              value={coupon}
              onChange={(event) => setCoupon(event.target.value)}
              placeholder={t('cart.coupon')}
              className="max-w-xs"
            />
            <Button variant="outline" onClick={() => setAppliedCoupon(coupon.trim().toUpperCase())}>
              {t('cart.applyCoupon')}
            </Button>
          </div>
          {quoteQuery.isError ? <p className="text-danger text-sm">{t('cart.quoteError')}</p> : null}

          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>{t('cart.subtotal')}</span>
              <Price millimes={quote?.subtotalMillimes ?? fallbackTotal} />
            </div>
            {quote?.discountMillimes ? (
              <div className="flex justify-between">
                <span>{t('cart.discount')}</span>
                <Price millimes={-quote.discountMillimes} />
              </div>
            ) : null}
            <div className="flex items-center justify-between">
              <span className="text-navy font-semibold">{t('cart.total')}</span>
              <Price millimes={quote ? quote.subtotalMillimes - quote.discountMillimes : fallbackTotal} />
            </div>
            <p className="text-muted">{t('cart.shippingLater')}</p>
          </div>

          <Button asChild>
            <Link to="/checkout">{t('cart.checkout')}</Link>
          </Button>
        </div>
      )}
      <Button asChild variant="outline" className="mt-6">
        <Link to="/boutique">{t('home.discover')}</Link>
      </Button>
    </main>
  );
}
