# Schéma de base de données — Printi_el_Jaw

## 1. Modèle conceptuel

Printi_el_Jaw sépare quatre domaines :

1. **Identité et accès** — comptes Supabase Auth, profils, rôles, permissions.
2. **Catalogue** — catégories, produits, variantes, stocks, personnalisations.
3. **Commerce** — paniers, commandes, paiements, livraisons, promotions.
4. **Services** — devis sur mesure, NFC, avis, contenu, notifications, audit.

Règles structurantes :

- Les montants sont des entiers en **millimes** (`35000` = `35,000 DT`).
- Les clés primaires métier sont des **UUID**.
- `profiles.id` référence `auth.users.id`.
- Les rôles vivent dans `user_roles`, jamais dans les métadonnées utilisateur modifiables.
- Les lignes de commande conservent un **instantané commercial** (nom, SKU, prix, image).
- Les données de démonstration portent `is_demo = true`.
- Les tables de référence (rôles, permissions, 24 gouvernorats) ne sont pas des données fictives.

Tables ajoutées au-delà de la liste initiale, nécessaires au métier :

- `cart_item_customizations` : deux personnalisations différentes restent deux lignes de panier.
- `coupon_products` / `coupon_categories` : ciblage des promotions.
- `nfc_jobs` : préparation NFC (`to_program`, `programmed`, `tested`, `ready`).
- `content_blocks` : sections d'accueil administrables.

## 2. Diagramme relationnel

```mermaid
erDiagram
  AUTH_USERS ||--|| PROFILES : "id"
  PROFILES ||--o{ USER_ROLES : "a"
  ROLES ||--o{ USER_ROLES : "attribue"
  ROLES ||--o{ ROLE_PERMISSIONS : "autorise"
  PERMISSIONS ||--o{ ROLE_PERMISSIONS : "compose"
  PROFILES ||--o{ ADDRESSES : "possede"

  CATEGORIES ||--o{ CATEGORIES : "parent"
  CATEGORIES ||--o{ PRODUCTS : "classe"
  PRODUCTS ||--o{ PRODUCT_IMAGES : "illustre"
  PRODUCTS ||--o{ PRODUCT_VARIANTS : "decline"
  COLORS ||--o{ PRODUCT_VARIANTS : "colore"
  MATERIALS ||--o{ PRODUCT_VARIANTS : "matiere"
  PRODUCTS ||--o{ CUSTOMIZATION_FIELDS : "personnalise"
  CUSTOMIZATION_FIELDS ||--o{ CUSTOMIZATION_OPTIONS : "propose"

  PROFILES ||--o{ CARTS : "panier"
  CARTS ||--o{ CART_ITEMS : "contient"
  PRODUCTS ||--o{ CART_ITEMS : "ajoute"
  CART_ITEMS ||--o{ CART_ITEM_CUSTOMIZATIONS : "options"
  PROFILES ||--o{ FAVORITES : "aime"
  PRODUCTS ||--o{ FAVORITES : "favori"

  PROFILES ||--o{ ORDERS : "passe"
  ORDERS ||--o{ ORDER_ITEMS : "lignes"
  ORDER_ITEMS ||--o{ ORDER_ITEM_CUSTOMIZATIONS : "perso"
  ORDERS ||--o{ ORDER_STATUS_HISTORY : "historique"
  ORDERS ||--o{ PAYMENTS : "encaisse"
  PRODUCTS ||--o{ STOCK_MOVEMENTS : "mouvemente"
  SHIPPING_ZONES ||--o{ ORDERS : "livre"
  SHIPPING_METHODS ||--o{ ORDERS : "mode"
  COUPONS ||--o{ COUPON_USAGES : "utilise"
  ORDERS ||--o{ COUPON_USAGES : "applique"
  COUPONS ||--o{ COUPON_PRODUCTS : "cible"
  COUPONS ||--o{ COUPON_CATEGORIES : "cible"

  PROFILES ||--o{ QUOTE_REQUESTS : "demande"
  QUOTE_REQUESTS ||--o{ QUOTE_FILES : "fichiers"
  QUOTE_REQUESTS ||--o| QUOTES : "devis"
  QUOTES ||--o| ORDERS : "convertit"

  PRODUCTS ||--o{ REVIEWS : "note"
  ORDERS ||--o{ REVIEWS : "apres_livraison"
  ORDER_ITEMS ||--o| NFC_JOBS : "prepare"
  NFC_LINKS ||--o{ NFC_SCAN_EVENTS : "scanne"
  NFC_JOBS }o--o| NFC_LINKS : "programme"

  PROFILES ||--o{ NOTIFICATIONS : "recoit"
  PROFILES ||--o{ AUDIT_LOGS : "agit"
```

## 3. Tables

Toutes les tables ont `created_at` et `updated_at`, sauf les tables d'événements en ajout seul (`nfc_scan_events`, `audit_logs`, `order_status_history`, `stock_movements`, `coupon_usages`).

### Identité

| Table              | PK                         | Points clés                                    | Suppression                 |
| ------------------ | -------------------------- | ---------------------------------------------- | --------------------------- |
| `profiles`         | `id` = `auth.users.id`     | email, téléphone `+216`, locale `fr/en/ar`     | CASCADE depuis Auth         |
| `roles`            | UUID                       | `super_admin`, `admin`, `employee`, `customer` | RESTRICT si encore attribué |
| `permissions`      | UUID                       | code unique `resource.action`                  | RESTRICT                    |
| `user_roles`       | `(user_id, role_id)`       | attribution serveur                            | CASCADE profil              |
| `role_permissions` | `(role_id, permission_id)` | matrice serveur                                | CASCADE                     |
| `addresses`        | UUID                       | gouvernorat, ville, adresse, défaut            | CASCADE profil              |

### Catalogue

| Table                   | PK   | Points clés                             | Suppression           |
| ----------------------- | ---- | --------------------------------------- | --------------------- |
| `categories`            | UUID | slug unique, parent, visibilité, ordre  | RESTRICT si produits  |
| `colors`                | UUID | nom FR/EN, hex                          | RESTRICT si variante  |
| `materials`             | UUID | PLA, PETG, etc.                         | RESTRICT si variante  |
| `products`              | UUID | SKU, slug, prix millimes, stock, SEO    | RESTRICT si commandes |
| `product_images`        | UUID | chemin Storage, ordre, image principale | CASCADE produit       |
| `product_variants`      | UUID | SKU, couleur, matière, stock            | CASCADE produit       |
| `customization_fields`  | UUID | type, obligatoire, supplément, ordre    | CASCADE produit       |
| `customization_options` | UUID | choix de liste                          | CASCADE champ         |

### Commerce

| Table                       | PK                         | Points clés                                    | Suppression        |
| --------------------------- | -------------------------- | ---------------------------------------------- | ------------------ |
| `carts`                     | UUID                       | `user_id` ou `guest_token`                     | CASCADE            |
| `cart_items`                | UUID                       | hash de personnalisation unique par panier     | CASCADE panier     |
| `cart_item_customizations`  | UUID                       | valeur + fichier                               | CASCADE ligne      |
| `favorites`                 | `(user_id, product_id)`    | favoris client                                 | CASCADE            |
| `orders`                    | UUID                       | référence unique, invité possible, idempotence | RESTRICT           |
| `order_items`               | UUID                       | instantané nom/SKU/prix/image                  | CASCADE commande   |
| `order_item_customizations` | UUID                       | perso + fichier conservés                      | CASCADE ligne      |
| `order_status_history`      | UUID                       | chaque changement historisé                    | CASCADE commande   |
| `payments`                  | UUID                       | encaissé / remboursé en millimes               | CASCADE commande   |
| `stock_movements`           | UUID                       | entrée, sortie, réservation, restitution       | RESTRICT produit   |
| `shipping_zones`            | UUID                       | 24 gouvernorats, frais, seuil gratuit          | RESTRICT           |
| `shipping_methods`          | UUID                       | transporteurs                                  | RESTRICT           |
| `coupons`                   | UUID                       | fixe ou %, dates, plafonds                     | RESTRICT si usages |
| `coupon_products`           | `(coupon_id, product_id)`  | ciblage                                        | CASCADE            |
| `coupon_categories`         | `(coupon_id, category_id)` | ciblage                                        | CASCADE            |
| `coupon_usages`             | UUID                       | limite par client                              | RESTRICT           |

### Services

| Table             | PK    | Points clés                             | Suppression          |
| ----------------- | ----- | --------------------------------------- | -------------------- |
| `quote_requests`  | UUID  | statuts de devis, gouvernorat           | RESTRICT si converti |
| `quote_files`     | UUID  | fichiers privés                         | CASCADE demande      |
| `quotes`          | UUID  | prix, délai, commentaire admin          | CASCADE demande      |
| `reviews`         | UUID  | uniquement après livraison              | CASCADE produit      |
| `nfc_links`       | UUID  | `/n/:code`, destination, actif          | RESTRICT             |
| `nfc_scan_events` | UUID  | stats agrégées, IP hashée               | CASCADE lien         |
| `nfc_jobs`        | UUID  | à programmer / programmé / testé / prêt | CASCADE ligne        |
| `banners`         | UUID  | hero administrable                      | —                    |
| `faqs`            | UUID  | questions FR/EN                         | —                    |
| `content_blocks`  | UUID  | sections d'accueil                      | —                    |
| `notifications`   | UUID  | admin et client                         | CASCADE profil       |
| `site_settings`   | `key` | WhatsApp, devise, démo                  | —                    |
| `audit_logs`      | UUID  | actions sensibles                       | RESTRICT             |

## 4. Index et unicité

- Unicité : `profiles.email`, `products.sku`, `products.slug`, `categories.slug`, `orders.reference`, `orders.idempotency_key`, `coupons.code`, `nfc_links.code`, `carts.guest_token`.
- Unicité partielle : un panier actif par utilisateur ; une adresse par défaut par utilisateur ; une image principale par produit.
- Index de lecture : produits publiés, commandes par statut/date, stock, devis par statut, scans NFC par lien.

## 5. RLS

- Catalogue publié, catégories visibles, bannières, FAQ et paramètres publics : lecture `anon` + `authenticated`.
- Un client lit et modifie uniquement ses profil, adresses, panier, favoris, commandes, devis et avis.
- Le personnel passe par `public.has_permission(code)`.
- Un client n'obtient jamais une permission admin, même en appelant l'API directement.
- Le backend utilise la clé `service_role` uniquement côté serveur. Cette clé contourne RLS et ne doit jamais atteindre le frontend.

## 6. Storage

| Bucket            | Visibilité | Contenu            |
| ----------------- | ---------- | ------------------ |
| `product-images`  | public     | photos catalogue   |
| `category-images` | public     | visuels catégories |
| `banners`         | public     | bannières          |
| `customer-logos`  | privé      | logos clients      |
| `custom-3d-files` | privé      | STL / OBJ          |
| `quote-files`     | privé      | fichiers de devis  |
| `avatars`         | privé      | photos de profil   |
| `documents`       | privé      | PDF internes       |

Les fichiers privés sont servis par URL signée temporaire. Les SVG clients ne sont jamais injectés dans le DOM.

## 7. Seeds

- `supabase/seed.sql` : rôles, permissions, 24 gouvernorats, modes de livraison, paramètres.
- `supabase/seed.demo.sql` : catalogue, commandes, devis, promotions de démonstration (`is_demo = true`).
- Les visuels temporaires sont dans `frontend/public/demo/` et doivent être remplacés.

## 8. Migrations

| Fichier                       | Contenu                                       |
| ----------------------------- | --------------------------------------------- |
| `20261228000100_helpers.sql`  | triggers `updated_at`                         |
| `20261228000200_identity.sql` | profils, rôles, permissions, adresses         |
| `20261228000300_catalog.sql`  | catalogue et personnalisations                |
| `20261228000400_commerce.sql` | panier, commandes, stocks, livraison, coupons |
| `20261228000500_services.sql` | devis, NFC, avis, contenu, audit              |
| `20261228000600_rls.sql`      | politiques RLS                                |
| `20261228000700_storage.sql`  | buckets et politiques Storage                 |

## 9. Application

1. Créer un projet Supabase.
2. Renseigner `SUPABASE_URL`, `SUPABASE_ANON_KEY` et `SUPABASE_SERVICE_ROLE_KEY` dans `backend/.env`.
3. Lier le projet : `npx supabase link`.
4. Pousser le schéma : `npx supabase db push`.
5. Charger les références : exécuter `supabase/seed.sql` dans le SQL Editor.
6. En développement uniquement : `npm run db:seed:demo`.

Sans Docker, `npx supabase start` n'est pas disponible. Les migrations ont été validées localement avec PGlite.
