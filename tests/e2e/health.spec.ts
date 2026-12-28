import { expect, test } from '@playwright/test';

test("la page d'accueil affiche la vitrine Printi_el_Jaw", async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/idée|idea/i);
  await expect(
    page.getByRole('banner').getByText(/Livraison partout en Tunisie|Delivery across Tunisia/),
  ).toBeVisible();
  await expect(page.getByRole('heading', { name: /meilleures ventes|bestsellers/i })).toBeVisible();
});

test('la boutique affiche le catalogue et les filtres', async ({ page }) => {
  await page.goto('/boutique');
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/produits|products/i);
  await expect(page.getByText(/Lampe Lune 3D|3D Moon Lamp/)).toBeVisible();
});

test('la fiche produit NFC affiche la personnalisation', async ({ page }) => {
  await page.goto('/produit/carte-nfc-personnalisee');
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    /Carte NFC personnalisée|Custom NFC card/,
  );
  await expect(page.getByText(/35,000 DT/)).toBeVisible();
  await expect(page.getByText(/En stock|In stock/)).toBeVisible();
  await expect(page.getByRole('button', { name: /Ajouter au panier|Add to cart/ })).toBeVisible();
});

test('la page de connexion est accessible', async ({ page }) => {
  await page.goto('/connexion');
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/Connexion|Sign in/);
  await expect(page.getByRole('button', { name: /Se connecter|Sign in/ })).toBeVisible();
});

test("la page d'état communique avec l'API", async ({ page }) => {
  await page.goto('/etat');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByText(/API connectée|API connected/)).toBeVisible();
});

test('un client ne peut pas ouvrir l’administration', async ({ page }) => {
  await page.goto('/connexion');
  await page.getByLabel(/E-mail|Email/).fill('client@printi.tn');
  await page.getByLabel(/Mot de passe|Password/).fill('Client123!');
  await page.getByRole('button', { name: /Se connecter|Sign in/ }).click();
  await expect(page).toHaveURL(/compte/);
  await page.goto('/admin');
  await expect(page).toHaveURL(/acces-refuse/);
});

test('un admin voit le tableau de bord', async ({ page }) => {
  await page.goto('/connexion?next=/admin/dashboard');
  await page.getByLabel(/E-mail|Email/).fill('admin@printi.tn');
  await page.getByLabel(/Mot de passe|Password/).fill('Admin123!');
  await page.getByRole('button', { name: /Se connecter|Sign in/ }).click();
  await expect(page.getByRole('heading', { name: /Tableau de bord|Dashboard/ })).toBeVisible();
  await expect(page.getByText(/Chiffre d'affaires encaissé|Collected revenue/)).toBeVisible();
  await expect(page.getByRole('cell', { name: 'PJ-2026-A001' })).toBeVisible();
});

test('un admin voit la liste des commandes', async ({ page }) => {
  await page.goto('/connexion?next=/admin/commandes');
  await page.getByLabel(/E-mail|Email/).fill('admin@printi.tn');
  await page.getByLabel(/Mot de passe|Password/).fill('Admin123!');
  await page.getByRole('button', { name: /Se connecter|Sign in/ }).click();
  await expect(page.getByRole('heading', { name: /Commandes|Orders/ })).toBeVisible();
  await expect(page.getByText('PJ-2026-A001')).toBeVisible();
});

test('un admin voit les demandes de devis', async ({ page }) => {
  await page.goto('/connexion?next=/admin/devis');
  await page.getByLabel(/E-mail|Email/).fill('admin@printi.tn');
  await page.getByLabel(/Mot de passe|Password/).fill('Admin123!');
  await page.getByRole('button', { name: /Se connecter|Sign in/ }).click();
  await expect(page.getByRole('heading', { name: /Demandes de devis|Quote requests/ })).toBeVisible();
  await expect(page.getByText('DV-2026-DEMO')).toBeVisible();
});

test('un admin voit la liste des produits', async ({ page }) => {
  await page.goto('/connexion?next=/admin/produits');
  await page.getByLabel(/E-mail|Email/).fill('admin@printi.tn');
  await page.getByLabel(/Mot de passe|Password/).fill('Admin123!');
  await page.getByRole('button', { name: /Se connecter|Sign in/ }).click();
  await expect(page.getByRole('heading', { name: /Produits|Products/ })).toBeVisible();
  await expect(page.getByText(/Lampe Lune 3D|3D Moon Lamp/)).toBeVisible();
});
