import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';
import { resolveNfcLink } from '@/services/admin-services.service';

export function NfcRedirectPage() {
  const { code = '' } = useParams();
  const { t } = useTranslation();
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    resolveNfcLink(code)
      .then((result) => {
        if (!cancelled) {
          window.location.replace(result.destinationUrl);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError(true);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [code]);

  return (
    <main className="mx-auto max-w-xl px-4 py-16">
      <h1 className="text-navy text-3xl font-semibold">{t('nfc.redirectTitle')}</h1>
      <p className="text-muted mt-3">{error ? t('nfc.redirectError') : t('nfc.redirecting')}</p>
    </main>
  );
}
