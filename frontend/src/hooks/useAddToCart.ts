import type { CatalogProduct } from '@printi/shared';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { getProductName, getSellingPrice } from '@/features/catalog/locale';
import { useCartStore } from '@/stores/cart-store';
import { notify } from '@/utils/notify';

export function useAddToCart() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const addItem = useCartStore((state) => state.addItem);

  return (product: CatalogProduct) => {
    if (product.isCustomizable) {
      navigate(`/produit/${product.slug}`);
      return;
    }

    addItem({
      productId: product.id,
      slug: product.slug,
      name: getProductName(product, i18n.language),
      imageSrc: product.imageSrc,
      priceMillimes: getSellingPrice(product),
    });
    notify.success(t('design.added'));
  };
}
