import { Search } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router';
import { Input } from '@/components/ui/input';
import { getProductName } from '@/features/catalog/locale';
import { useProducts } from '@/hooks/useCatalog';

export function SearchBox({ onNavigate }: { onNavigate?: () => void }) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const locale = i18n.language === 'en' ? 'en' : 'fr';
  const suggestionsQuery = useProducts(
    { q: query.trim(), limit: 5 },
    query.trim().length > 0,
  );
  const suggestions = query.trim() ? (suggestionsQuery.data?.items ?? []) : [];

  return (
    <div className="relative w-full min-w-[220px] max-w-xs">
      <Search className="text-muted pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
      <Input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={t('nav.search')}
        aria-label={t('nav.search')}
        className="bg-surface h-10 rounded-full pr-3 pl-9"
        onKeyDown={(event) => {
          if (event.key === 'Enter' && query.trim()) {
            navigate(`/boutique?q=${encodeURIComponent(query.trim())}`);
            onNavigate?.();
          }
        }}
      />
      {suggestions.length > 0 ? (
        <ul className="border-border absolute z-30 mt-2 w-full overflow-hidden rounded-[12px] border bg-white shadow-md">
          {suggestions.map((product) => (
            <li key={product.id}>
              <Link
                to={`/produit/${product.slug}`}
                className="hover:bg-surface block px-3 py-2 text-sm"
                onClick={() => {
                  setQuery('');
                  onNavigate?.();
                }}
              >
                {getProductName(product, locale)}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
