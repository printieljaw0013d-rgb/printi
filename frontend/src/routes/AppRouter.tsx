import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { AuthBootstrap } from '@/components/auth/AuthBootstrap';
import { ScrollToTop } from '@/components/common/ScrollToTop';
import { RequireAuth, RequireStaff } from '@/components/auth/RequireAuth';
import { AccountLayout } from '@/layouts/AccountLayout';
import { AdminLayout } from '@/layouts/AdminLayout';
import { PublicLayout } from '@/layouts/PublicLayout';
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage';
import { LoginPage } from '@/pages/auth/LoginPage';
import { RegisterPage } from '@/pages/auth/RegisterPage';
import { ResetPasswordPage } from '@/pages/auth/ResetPasswordPage';
import { AccountAddressesPage } from '@/pages/account/AccountAddressesPage';
import { AccountFavoritesPage } from '@/pages/account/AccountFavoritesPage';
import { AccountOrderDetailPage } from '@/pages/account/AccountOrderDetailPage';
import { AccountOrdersPage } from '@/pages/account/AccountOrdersPage';
import { AccountProfilePage } from '@/pages/account/AccountProfilePage';
import { AccountQuoteDetailPage } from '@/pages/account/AccountQuoteDetailPage';
import { AccountQuotesPage } from '@/pages/account/AccountQuotesPage';
import { AccountReviewsPage } from '@/pages/account/AccountReviewsPage';
import { BootstrapPage } from '@/pages/public/BootstrapPage';
import { CartPage } from '@/pages/public/CartPage';
import { CheckoutPage } from '@/pages/public/CheckoutPage';
import { OrderConfirmationPage } from '@/pages/public/OrderConfirmationPage';
import { DesignSystemPage } from '@/pages/public/DesignSystemPage';
import { FavoritesPage } from '@/pages/public/FavoritesPage';
import { ForbiddenPage } from '@/pages/public/ForbiddenPage';
import { HomePage } from '@/pages/public/HomePage';
import { CustomPrintPage } from '@/pages/public/CustomPrintPage';
import { ProductPage } from '@/pages/public/ProductPage';
import { QuoteTrackingPage } from '@/pages/public/QuoteTrackingPage';
import { ShopPage } from '@/pages/public/ShopPage';
import { AdminCategoriesPage } from '@/pages/admin/AdminCategoriesPage';
import { AdminCustomizationsPage } from '@/pages/admin/AdminCustomizationsPage';
import { AdminOrderDetailPage } from '@/pages/admin/AdminOrderDetailPage';
import { AdminOrdersPage } from '@/pages/admin/AdminOrdersPage';
import { AdminProductFormPage } from '@/pages/admin/AdminProductFormPage';
import { AdminProductsPage } from '@/pages/admin/AdminProductsPage';
import { AdminPromotionsPage } from '@/pages/admin/AdminPromotionsPage';
import { AdminQuoteDetailPage } from '@/pages/admin/AdminQuoteDetailPage';
import { AdminQuotesPage } from '@/pages/admin/AdminQuotesPage';
import { AdminSettingsPage } from '@/pages/admin/AdminSettingsPage';
import { AdminShippingPage } from '@/pages/admin/AdminShippingPage';
import { AdminUsersPage } from '@/pages/admin/AdminUsersPage';
import { NfcRedirectPage } from '@/pages/public/NfcRedirectPage';

export function AppRouter() {
  return (
    <BrowserRouter>
      <AuthBootstrap />
      <ScrollToTop />
      <Routes>
        <Route path="/etat" element={<BootstrapPage />} />
        <Route path="/design-system" element={<DesignSystemPage />} />
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/boutique" element={<ShopPage />} />
          <Route path="/produit/:slug" element={<ProductPage />} />
          <Route path="/panier" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/commande/:reference" element={<OrderConfirmationPage />} />
          <Route path="/favoris" element={<FavoritesPage />} />
          <Route path="/sur-mesure" element={<CustomPrintPage />} />
          <Route path="/devis/:reference" element={<QuoteTrackingPage />} />
          <Route path="/n/:code" element={<NfcRedirectPage />} />
          <Route path="/connexion" element={<LoginPage />} />
          <Route path="/inscription" element={<RegisterPage />} />
          <Route path="/mot-de-passe-oublie" element={<ForgotPasswordPage />} />
          <Route path="/reinitialisation" element={<ResetPasswordPage />} />
          <Route path="/acces-refuse" element={<ForbiddenPage />} />
          <Route
            path="/compte"
            element={
              <RequireAuth>
                <AccountLayout />
              </RequireAuth>
            }
          >
            <Route index element={<AccountProfilePage />} />
            <Route path="adresses" element={<AccountAddressesPage />} />
            <Route path="commandes" element={<AccountOrdersPage />} />
            <Route path="commandes/:reference" element={<AccountOrderDetailPage />} />
            <Route path="favoris" element={<AccountFavoritesPage />} />
            <Route path="avis" element={<AccountReviewsPage />} />
            <Route path="devis" element={<AccountQuotesPage />} />
            <Route path="devis/:reference" element={<AccountQuoteDetailPage />} />
          </Route>
        </Route>
        <Route
          path="/admin"
          element={
            <RequireStaff>
              <AdminLayout />
            </RequireStaff>
          }
        >
          <Route index element={<Navigate to="/admin/produits" replace />} />
          <Route path="dashboard" element={<Navigate to="/admin/produits" replace />} />
          <Route path="commandes" element={<AdminOrdersPage />} />
          <Route path="commandes/:reference" element={<AdminOrderDetailPage />} />
          <Route path="produits" element={<AdminProductsPage />} />
          <Route path="produits/nouveau" element={<AdminProductFormPage />} />
          <Route path="produits/:id" element={<AdminProductFormPage />} />
          <Route path="categories" element={<AdminCategoriesPage />} />
          <Route path="personnalisations" element={<AdminCustomizationsPage />} />
          <Route path="stocks" element={<Navigate to="/admin/produits" replace />} />
          <Route path="clients" element={<Navigate to="/admin/produits" replace />} />
          <Route path="clients/:id" element={<Navigate to="/admin/produits" replace />} />
          <Route path="devis" element={<AdminQuotesPage />} />
          <Route path="devis/:reference" element={<AdminQuoteDetailPage />} />
          <Route path="nfc" element={<Navigate to="/admin/produits" replace />} />
          <Route path="promotions" element={<AdminPromotionsPage />} />
          <Route path="avis" element={<Navigate to="/admin/produits" replace />} />
          <Route path="livraison" element={<AdminShippingPage />} />
          <Route path="contenu" element={<Navigate to="/admin/produits" replace />} />
          <Route path="statistiques" element={<Navigate to="/admin/produits" replace />} />
          <Route path="utilisateurs" element={<AdminUsersPage />} />
          <Route path="parametres" element={<AdminSettingsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
