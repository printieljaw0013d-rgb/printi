import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { fetchAdminBanners, fetchAdminFaqs, saveAdminBanner, saveAdminFaq } from '@/services/admin-services.service';
import { notify } from '@/utils/notify';

export function AdminContentPage() {
  const { t } = useTranslation();
  const bannersQuery = useQuery({ queryKey: ['admin-banners'], queryFn: fetchAdminBanners });
  const faqsQuery = useQuery({ queryKey: ['admin-faqs'], queryFn: fetchAdminFaqs });
  const banner = bannersQuery.data?.[0];
  const [titleFr, setTitleFr] = useState<string | null>(null);
  const [titleEn, setTitleEn] = useState<string | null>(null);
  const [faq, setFaq] = useState({ questionFr: '', questionEn: '', answerFr: '', answerEn: '' });

  return (
    <div className="space-y-8">
      <h1 className="text-navy text-3xl font-semibold">{t('admin.nav.content')}</h1>
      {banner ? (
        <section className="space-y-3 rounded-[12px] border bg-white p-4">
          <h2 className="text-navy text-xl font-semibold">{t('admin.services.banner')}</h2>
          <Input value={titleFr ?? banner.titleFr} onChange={(event) => setTitleFr(event.target.value)} />
          <Input value={titleEn ?? banner.titleEn} onChange={(event) => setTitleEn(event.target.value)} />
          <Button
            onClick={async () => {
              try {
                await saveAdminBanner({
                  id: banner.id,
                  titleFr: titleFr ?? banner.titleFr,
                  titleEn: titleEn ?? banner.titleEn,
                  subtitleFr: banner.subtitleFr,
                  subtitleEn: banner.subtitleEn,
                  isActive: banner.isActive,
                });
                notify.success(t('admin.catalog.saved'));
                await bannersQuery.refetch();
              } catch {
                notify.error(t('admin.catalog.saveError'));
              }
            }}
          >
            {t('admin.catalog.save')}
          </Button>
        </section>
      ) : null}
      <section className="space-y-3">
        <h2 className="text-navy text-xl font-semibold">{t('home.faqTitle')}</h2>
        {(faqsQuery.data ?? []).map((item) => (
          <article key={item.id} className="rounded-[12px] border bg-white p-4">
            <p className="font-medium">{item.questionFr}</p>
            <p className="text-muted mt-1 text-sm">{item.answerFr}</p>
          </article>
        ))}
        <div className="grid gap-3 rounded-[12px] border bg-white p-4">
          <Input
            value={faq.questionFr}
            onChange={(event) => setFaq((current) => ({ ...current, questionFr: event.target.value }))}
            placeholder="Question FR"
          />
          <Input
            value={faq.questionEn}
            onChange={(event) => setFaq((current) => ({ ...current, questionEn: event.target.value }))}
            placeholder="Question EN"
          />
          <Textarea
            value={faq.answerFr}
            onChange={(event) => setFaq((current) => ({ ...current, answerFr: event.target.value }))}
            placeholder="Réponse FR"
          />
          <Textarea
            value={faq.answerEn}
            onChange={(event) => setFaq((current) => ({ ...current, answerEn: event.target.value }))}
            placeholder="Answer EN"
          />
          <Button
            onClick={async () => {
              try {
                await saveAdminFaq(faq);
                setFaq({ questionFr: '', questionEn: '', answerFr: '', answerEn: '' });
                await faqsQuery.refetch();
                notify.success(t('admin.catalog.saved'));
              } catch {
                notify.error(t('admin.catalog.saveError'));
              }
            }}
          >
            {t('admin.services.addFaq')}
          </Button>
        </div>
      </section>
    </div>
  );
}
