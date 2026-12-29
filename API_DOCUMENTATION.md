# Documentation API — Printi_el_Jaw

Base locale : `http://localhost:4000`

Documentation interactive : [http://localhost:4000/api/docs](http://localhost:4000/api/docs)

## Santé

### `GET /health`

Vérifie que l'API est opérationnelle.

Réponse `200` :

```json
{
  "status": "ok",
  "service": "printi-el-jaw-api",
  "version": "0.1.0",
  "timestamp": "2026-12-28T01:00:00.000Z",
  "timezone": "Africa/Tunis",
  "uptimeSeconds": 12,
  "environment": "development",
  "database": "unconfigured"
}
```

`database` vaut `unconfigured` tant que les clés Supabase ne sont pas renseignées, puis `ok` ou `error`. En production, le ping GitHub toutes les 10 minutes appelle cette route sur le site Netlify pour générer une vraie requête Supabase.

### `GET /api/v1/health`

Même contrat, préfixe versionné.

### `GET /health/live`

Ping léger pour l’hébergeur et le maintien en éveil. Ne interroge pas la base.

Réponse `200` :

```json
{ "status": "ok" }
```

## Catalogue

Tant que Supabase n'est pas configuré, l'API sert le catalogue de démonstration.

### `GET /api/v1/categories`

Liste les catégories visibles.

### `GET /api/v1/colors`

Liste les couleurs utilisées par les filtres.

### `GET /api/v1/products`

Paramètres :

| Paramètre | Description |
| --- | --- |
| `q` | Recherche sur le nom ou le SKU |
| `category` | Slug de catégorie, ou `nfc` pour cartes, porte-clés et plaques |
| `minPrice` / `maxPrice` | Bornes en millimes |
| `color` | Slug de couleur |
| `inStock` | `true` pour masquer les ruptures |
| `featured` | `true` pour les meilleures ventes |
| `isNew` | `true` pour les nouveautés |
| `sort` | `popular`, `price-asc`, `price-desc`, `new` |
| `page` | Page, défaut `1` |
| `limit` | Taille de page, défaut `9`, max `48` |

Les prix restent des entiers en millimes. L'affichage `35,000 DT` est fait côté frontend.

### `GET /api/v1/products/:slug`

Retourne la fiche produit : galerie, variantes, champs de personnalisation, caractéristiques et produits similaires. `404` si le produit est introuvable.

### `POST /api/v1/products/:slug/quote`

Recalcule le prix côté serveur. Corps :

```json
{
  "quantity": 2,
  "colorSlug": "noir",
  "customizations": {
    "color": "noir",
    "company_name": "Printi",
    "target_url": "https://printi.tn",
    "logo": "logo.png"
  }
}
```

Réponse : `unitPriceMillimes`, `totalMillimes`, `quantity`, `inStock`. Les montants restent en millimes. Une personnalisation incomplète ou un stock insuffisant renvoie `400`.

## Authentification

Tant que Supabase n'est pas configuré, l'API utilise des comptes de démonstration en mémoire.

Comptes démo :

- Client : `client@printi.tn` / `Client123!`
- Admin : `admin@printi.tn` / `Admin123!`

### `POST /api/v1/auth/register`

Crée un compte client. Le rôle `customer` est attribué côté serveur.

### `POST /api/v1/auth/login`

Retourne `accessToken`, `refreshToken` et l'utilisateur avec ses rôles.

### `POST /api/v1/auth/refresh`

Renouvelle la session.

### `GET /api/v1/auth/me`

Retourne l'utilisateur connecté. En-tête `Authorization: Bearer <token>`.

### `POST /api/v1/auth/logout`

Ferme la session côté client. Le jeton n'est plus envoyé ensuite.

### `POST /api/v1/auth/forgot-password`

Prépare une réinitialisation. En mode démo local, la réponse peut contenir `demoResetToken`.

### `POST /api/v1/auth/reset-password`

Met à jour le mot de passe avec le jeton de réinitialisation.

### `GET /api/v1/auth/staff-check`

Réservé aux rôles `super_admin`, `admin` et `employee`. Un client reçoit `403`.

Les rôles sont lus dans `user_roles`, jamais dans les métadonnées utilisateur.

## Panier et commandes

Les prix, coupons, stocks et frais de livraison sont recalculés côté serveur.

### `GET /api/v1/shipping-zones`

Liste les 24 gouvernorats.

### `POST /api/v1/cart/quote`

Recalcule le panier. Corps : `items`, `couponCode` facultatif, `governorateCode` facultatif.

### `GET /api/v1/cart` / `PUT /api/v1/cart` / `POST /api/v1/cart/merge`

Panier du compte connecté. La fusion combine le panier invité et le panier du compte.

### `POST /api/v1/orders`

Crée une commande en paiement à la livraison. Le client peut commander avec ou sans compte. Corps : `idempotencyKey`, `items`, `customer` (`firstName`, `lastName`, `phone`, `governorateCode`, `address` ; `email`, `city`, `postalCode` et `note` sont facultatifs).

### `GET /api/v1/orders/:reference`

Retourne la confirmation de commande.

Tant que Supabase n'est pas configuré, les commandes de démonstration sont conservées en mémoire.

## Espace client

Toutes les routes `/api/v1/account` exigent une session.

### `PATCH /api/v1/account/profile`

Met à jour le prénom, le nom et le téléphone.

### `GET|POST|PATCH|DELETE /api/v1/account/addresses`

Gère les adresses de livraison. Une adresse peut être définie par défaut.

### `GET /api/v1/account/orders`

Liste les commandes du compte.

### `GET /api/v1/account/orders/:reference`

Retourne le détail et l’historique de suivi.

### `GET|POST|DELETE /api/v1/account/favorites`

Gère les favoris du compte. `POST /account/favorites/merge` fusionne les favoris invités.

### `GET|POST /api/v1/account/reviews`

Un avis n’est accepté que pour un produit d’une commande livrée. Il reste en attente de validation.

## Impression sur mesure

### `POST /api/v1/quotes`

Crée une demande de devis. Corps `multipart/form-data` : informations personnelles, projet et fichiers `files` (STL, OBJ, PNG, JPG, PDF).

### `GET /api/v1/quotes/:reference`

Retourne le suivi d’une demande.

### `GET /api/v1/account/quotes`

Liste les devis du compte connecté.

### `GET /api/v1/account/quotes/:reference`

Détail d’un devis du compte.

### `POST /api/v1/account/quotes/:reference/accept`

Accepte un devis envoyé.

### `POST /api/v1/account/quotes/:reference/reject`

Refuse un devis envoyé.

Tant que Supabase n’est pas configuré, les devis de démonstration sont conservés en mémoire. Devis démo : `DV-2026-DEMO`.

## Administration

### `GET /api/v1/admin/dashboard`

Réservé aux rôles staff. Query : `range=today|7d|30d|year|custom`, plus `from` et `to` (`YYYY-MM-DD`) pour une période personnalisée. Fuseau `Africa/Tunis`.

Le chiffre d’affaires encaissé additionne les paiements réellement collectés, moins les remboursements. Les commandes non payées n’entrent pas dans ce total.

Réponse : KPI, séries, ventes par catégorie, produits, statuts, gouvernorats, dernières commandes, derniers clients, alertes de stock et nouvelles demandes de devis.

Tant que Supabase n’est pas configuré, les statistiques utilisent les commandes et devis de démonstration.

### Catalogue admin

Toutes ces routes exigent un rôle staff.

- `GET|POST /api/v1/admin/categories`
- `PATCH|DELETE /api/v1/admin/categories/:id`
- `POST /api/v1/admin/categories/:id/image` (`multipart/form-data`, champ `file`)
- `GET|POST /api/v1/admin/products`
- `GET|PATCH|DELETE /api/v1/admin/products/:id`
- `POST /api/v1/admin/products/:id/images` (`multipart/form-data`, champ `file`)
- `DELETE /api/v1/admin/products/:id/images/:imageId`
- `GET /api/v1/admin/stocks`
- `PATCH /api/v1/admin/stocks/:id` `{ "stockQuantity": 12 }`

Les images s’ajoutent uniquement par importation PNG, JPG ou WEBP. Un produit sans image ne peut pas être publié. La suppression archive le produit ou la catégorie.

## Sécurité déjà active

- Helmet
- CORS restreint à `CORS_ORIGINS`
- Rate limiting
- Corps JSON limité à 1 Mo

### Commerce admin

Toutes ces routes exigent un rôle staff.

- `GET /api/v1/admin/orders`
- `GET /api/v1/admin/orders/:reference`
- `PATCH /api/v1/admin/orders/:reference/status` `{ "status": "confirmed" }`
- `PATCH /api/v1/admin/orders/:reference/payment` `{ "paymentStatus": "paid" }`
- `PATCH /api/v1/admin/orders/:reference/notes` `{ "internalNotes": "..." }`
- `GET /api/v1/admin/orders/:reference/pdf?kind=order|delivery`
- `GET /api/v1/admin/customers`
- `GET /api/v1/admin/customers/:id`
- `GET /api/v1/admin/customers/export`
- `GET|POST /api/v1/admin/promotions`
- `PATCH /api/v1/admin/promotions/:id`
- `GET /api/v1/admin/shipping`
- `PATCH /api/v1/admin/shipping/:code`

Une annulation ou un retour restitue le stock une seule fois.

### `POST /api/v1/customization-files`

Import public d’une photo de référence ou d’un logo client (`multipart/form-data`, champ `file`). Formats : PNG, JPG, WEBP, SVG. 5 Mo maximum.

### Services et contenu

- `GET /api/v1/content`
- `GET /api/v1/n/:code`
- `GET|PATCH /api/v1/admin/quotes`
- `GET /api/v1/admin/quotes/:reference/pdf`
- `POST /api/v1/admin/quotes/:reference/convert`
- `GET|PATCH /api/v1/admin/nfc/jobs`
- `GET|POST|PATCH /api/v1/admin/nfc/links`
- `GET|PATCH /api/v1/admin/reviews`
- `GET|PATCH /api/v1/admin/notifications`
- `GET|POST /api/v1/admin/banners`
- `GET|POST /api/v1/admin/faqs`
- `GET|PATCH /api/v1/admin/settings`
- `GET /api/v1/admin/users`
- `PATCH /api/v1/admin/users/:id/roles`
