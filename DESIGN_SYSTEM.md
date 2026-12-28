# Design System — Printi_el_Jaw

Vitrine locale : [http://localhost:5173/design-system](http://localhost:5173/design-system)

## Couleurs

| Token          | Valeur    | Usage                        |
| -------------- | --------- | ---------------------------- |
| `navy`         | `#031D35` | Titres, header secondaire    |
| `navy-dark`    | `#00182D` | Barre supérieure             |
| `orange`       | `#FF7900` | CTA, prix, navigation active |
| `orange-hover` | `#E96B00` | Survol des boutons           |
| `surface`      | `#F8F9FA` | Fond secondaire              |
| `border`       | `#E5E7EB` | Bordures                     |
| `ink`          | `#081B30` | Texte principal              |
| `muted`        | `#64748B` | Texte secondaire             |
| `success`      | `#16A34A` | Succès                       |
| `danger`       | `#DC2626` | Erreur                       |

## Typographie

Poppins 400 / 500 / 600 / 700.

## Formes

- Coins : 8 à 12 px
- Ombres légères
- Logo original conservé dans `frontend/public/logo.jpg`

## Administration

- Sidebar navy fixe, logo original, icônes Lucide
- Élément actif en orange
- Fond `surface`, cartes blanches
- Header avec recherche, notifications et avatar

## Composants

| Composant | Fichier |
| --- | --- |
| Button | `frontend/src/components/ui/button.tsx` |
| Input / Textarea / Select / Checkbox / Label | `frontend/src/components/ui/` |
| Badge, Card, Table, Dialog, Skeleton, Separator | `frontend/src/components/ui/` |
| Price, QuantityStepper, FormField | `frontend/src/components/common/` |
| ProductCard | `frontend/src/components/shop/ProductCard.tsx` |
| ProductGallery / ProductCustomization | `frontend/src/features/product/` |
| Header / Footer / SearchBox | `frontend/src/components/common/` et `frontend/src/components/shop/` |
| Notifications | `frontend/src/utils/notify.ts` + React Hot Toast |

Variantes de bouton : `primary`, `secondary`, `outline`, `ghost`, `danger`.

Les prix s'affichent via `formatPriceFromMillimes` : `35,000 DT`.

## Références

Les maquettes d'accueil, boutique et fiche produit sont dans `docs/references/`. Elles servent de cible visuelle, jamais d'interface collée en image.
