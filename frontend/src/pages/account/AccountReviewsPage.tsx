import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { createAccountReview, fetchAccountOrder, fetchAccountOrders, fetchAccountReviews } from '@/services/account.service';
import { notify } from '@/utils/notify';

export function AccountReviewsPage() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === 'en' ? 'en' : 'fr';
  const queryClient = useQueryClient();
  const reviewsQuery = useQuery({ queryKey: ['account-reviews'], queryFn: fetchAccountReviews });
  const ordersQuery = useQuery({ queryKey: ['account-orders'], queryFn: fetchAccountOrders });
  const delivered = (ordersQuery.data ?? []).find((order) => order.status === 'delivered');
  const detailQuery = useQuery({
    queryKey: ['account-order', delivered?.reference],
    queryFn: () => fetchAccountOrder(delivered!.reference),
    enabled: Boolean(delivered),
  });
  const [rating, setRating] = useState('5');
  const [comment, setComment] = useState('');
  const product = detailQuery.data?.items[0];
  const createMutation = useMutation({
    mutationFn: createAccountReview,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['account-reviews'] });
      setComment('');
      notify.success(t('account.reviewSaved'));
    },
  });

  return (
    <div>
      <h1 className="text-navy text-3xl font-semibold">{t('account.reviews')}</h1>
      <div className="mt-6 space-y-3">
        {(reviewsQuery.data ?? []).map((review) => (
          <div key={review.id} className="border-border rounded-[12px] border p-4">
            <p className="text-navy font-medium">
              {locale === 'en' ? review.productNameEn : review.productNameFr} · {review.rating}/5
            </p>
            <p className="text-muted text-sm">{review.comment}</p>
            <p className="text-muted mt-1 text-xs">{t(`account.reviewStatus.${review.status}`)}</p>
          </div>
        ))}
      </div>
      {delivered && product ? (
        <form
          className="mt-8 max-w-lg space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            createMutation.mutate({
              orderReference: delivered.reference,
              productSlug: product.slug,
              rating: Number(rating),
              comment,
            });
          }}
        >
          <p className="text-navy font-medium">
            {t('account.reviewFor')} {locale === 'en' ? product.nameEn : product.nameFr}
          </p>
          <Input value={rating} onChange={(event) => setRating(event.target.value)} type="number" min={1} max={5} />
          <Textarea value={comment} onChange={(event) => setComment(event.target.value)} />
          <Button type="submit">{t('account.sendReview')}</Button>
        </form>
      ) : (
        <p className="text-muted mt-6">{t('account.reviewLocked')}</p>
      )}
    </div>
  );
}
