import { NFC_JOB_STATUSES } from '@printi/shared';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  createAdminNfcLink,
  fetchAdminNfcJobs,
  fetchAdminNfcLinks,
  updateAdminNfcJob,
  updateAdminNfcLink,
} from '@/services/admin-services.service';
import { notify } from '@/utils/notify';

export function AdminNfcPage() {
  const { t } = useTranslation();
  const jobsQuery = useQuery({ queryKey: ['admin-nfc-jobs'], queryFn: fetchAdminNfcJobs });
  const linksQuery = useQuery({ queryKey: ['admin-nfc-links'], queryFn: fetchAdminNfcLinks });
  const [destinationUrl, setDestinationUrl] = useState('https://');

  return (
    <div className="space-y-8">
      <h1 className="text-navy text-3xl font-semibold">{t('admin.nav.nfc')}</h1>
      <section className="space-y-3">
        <h2 className="text-navy text-xl font-semibold">{t('admin.services.nfcJobs')}</h2>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t('admin.commerce.reference')}</TableHead>
              <TableHead>{t('admin.commerce.customer')}</TableHead>
              <TableHead>{t('admin.services.support')}</TableHead>
              <TableHead>{t('admin.catalog.status')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {(jobsQuery.data ?? []).map((job) => (
              <TableRow key={job.id}>
                <TableCell>{job.orderReference}</TableCell>
                <TableCell>{job.customerName}</TableCell>
                <TableCell>{t(`admin.services.supportType.${job.supportType}`)}</TableCell>
                <TableCell>
                  <Select
                    value={job.status}
                    onChange={async (event) => {
                      await updateAdminNfcJob(job.id, event.target.value, job.linkToProgram);
                      await jobsQuery.refetch();
                    }}
                  >
                    {NFC_JOB_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {t(`admin.services.nfcStatus.${status}`)}
                      </option>
                    ))}
                  </Select>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>
      <section className="space-y-3">
        <h2 className="text-navy text-xl font-semibold">{t('admin.services.nfcLinks')}</h2>
        <div className="flex flex-wrap gap-2">
          <Input value={destinationUrl} onChange={(event) => setDestinationUrl(event.target.value)} className="max-w-md" />
          <Button
            onClick={async () => {
              try {
                await createAdminNfcLink(destinationUrl);
                setDestinationUrl('https://');
                await linksQuery.refetch();
                notify.success(t('admin.catalog.saved'));
              } catch {
                notify.error(t('admin.catalog.saveError'));
              }
            }}
          >
            {t('admin.services.createLink')}
          </Button>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {(linksQuery.data ?? []).map((link) => (
            <article key={link.id} className="rounded-[12px] border bg-white p-4">
              <p className="text-navy font-semibold">{link.code}</p>
              <p className="text-muted mt-1 break-all text-sm">{link.destinationUrl}</p>
              <p className="mt-1 text-sm">
                {t('admin.services.scans')} : {link.scanCount}
              </p>
              <div className="mt-3" dangerouslySetInnerHTML={{ __html: link.qrSvg }} />
              <p className="text-muted mt-2 break-all text-xs">{link.publicUrl}</p>
              <Button
                className="mt-3"
                variant="outline"
                onClick={async () => {
                  await updateAdminNfcLink(link.id, { destinationUrl: link.destinationUrl, isActive: !link.isActive });
                  await linksQuery.refetch();
                }}
              >
                {link.isActive ? t('admin.commerce.inactive') : t('admin.commerce.active')}
              </Button>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
