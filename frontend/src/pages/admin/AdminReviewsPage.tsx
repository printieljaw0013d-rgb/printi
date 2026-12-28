import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { fetchAdminReviews, updateAdminReview } from '@/services/admin-services.service';

export function AdminReviewsPage() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === 'en' ? 'en' : 'fr';
  const reviewsQuery = useQuery({ queryKey: ['admin-reviews'], queryFn: fetchAdminReviews });

  return (
    <div className="space-y-4">
      <h1 className="text-navy text-3xl font-semibold">{t('admin.nav.reviews')}</h1>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t('admin.commerce.customer')}</TableHead>
            <TableHead>{t('admin.catalog.product')}</TableHead>
            <TableHead>{t('admin.services.rating')}</TableHead>
            <TableHead>{t('admin.catalog.status')}</TableHead>
            <TableHead />
          </TableRow>
        </TableHeader>
        <TableBody>
          {(reviewsQuery.data ?? []).map((review) => (
            <TableRow key={review.id}>
              <TableCell>{review.customerName}</TableCell>
              <TableCell>{locale === 'en' ? review.productNameEn : review.productNameFr}</TableCell>
              <TableCell>{review.rating}/5</TableCell>
              <TableCell>{t(`admin.services.reviewStatus.${review.status}`)}</TableCell>
              <TableCell className="flex gap-2">
                <Button
                  size="sm"
                  onClick={async () => {
                    await updateAdminReview(review.id, 'published');
                    await reviewsQuery.refetch();
                  }}
                >
                  {t('admin.services.publish')}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    await updateAdminReview(review.id, 'rejected');
                    await reviewsQuery.refetch();
                  }}
                >
                  {t('admin.services.reject')}
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
