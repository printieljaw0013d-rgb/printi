# Printi_el_Jaw

Boutique e-commerce tunisienne spécialisée dans l'impression 3D, les cartes de visite NFC, les porte-clés NFC, les plaques QR/NFC et la fabrication sur mesure.

Le site est bilingue **français / anglais**. L'arabe et le RTL sont prévus dans l'architecture.

## Stack

- Frontend : React, Vite, TypeScript, Tailwind CSS
- Backend : Node.js, Express, TypeScript
- Base de données : Supabase (PostgreSQL, Auth, Storage, RLS)
- Monorepo npm workspaces : `frontend`, `backend`, `shared`

## Prérequis

- Node.js 22.12 ou plus
- npm 11+
- Git

## Installation

```powershell
cd E:\Printi
npm install
Copy-Item .env.example backend\.env
Copy-Item frontend\.env.example frontend\.env
```

## Développement

```powershell
npm run dev
```

- Frontend : http://localhost:5173
- API health : http://localhost:4000/health
- Swagger : http://localhost:4000/api/docs

## Scripts utiles

| Commande            | Description                       |
| ------------------- | --------------------------------- |
| `npm run dev`       | Lance shared, backend et frontend |
| `npm run typecheck` | Vérifie TypeScript                |
| `npm run lint`      | ESLint                            |
| `npm run test`      | Tests Vitest / Supertest          |
| `npm run build`     | Build de production               |

## Documentation

- [PROJECT_CONTEXT.md](./PROJECT_CONTEXT.md)
- [DEVELOPMENT_PROGRESS.md](./DEVELOPMENT_PROGRESS.md)
- [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md)
- [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)
- [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md)
- [DEPLOYMENT.md](./DEPLOYMENT.md)

## Base de données

Les migrations sont dans `supabase/migrations/`. Voir [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md).

```powershell
npx supabase link
npx supabase db push
```

Chargez ensuite `supabase/seed.sql`. Le fichier `supabase/seed.demo.sql` est réservé au développement.

## État actuel

Étapes 14 à 17 — services, contenu, tests et préparation du déploiement Netlify.

- Accueil : http://localhost:5173
- Boutique : http://localhost:5173/boutique
- Fiche produit : http://localhost:5173/produit/carte-nfc-personnalisee
- Connexion : http://localhost:5173/connexion
- Inscription : http://localhost:5173/inscription
- Panier : http://localhost:5173/panier
- Commande : http://localhost:5173/checkout
- Compte client : http://localhost:5173/compte
- Sur mesure : http://localhost:5173/sur-mesure
- Administration : http://localhost:5173/admin/dashboard
- Commandes admin : http://localhost:5173/admin/commandes
- Clients admin : http://localhost:5173/admin/clients
- Promotions admin : http://localhost:5173/admin/promotions
- Livraison admin : http://localhost:5173/admin/livraison
- Produits admin : http://localhost:5173/admin/produits
- Catégories admin : http://localhost:5173/admin/categories
- Personnalisations admin : http://localhost:5173/admin/personnalisations
- Stocks admin : http://localhost:5173/admin/stocks
- Devis admin : http://localhost:5173/admin/devis
- NFC admin : http://localhost:5173/admin/nfc
- Avis admin : http://localhost:5173/admin/avis
- Contenu admin : http://localhost:5173/admin/contenu
- Utilisateurs admin : http://localhost:5173/admin/utilisateurs
- Paramètres admin : http://localhost:5173/admin/parametres
- Design system : http://localhost:5173/design-system
- État technique : http://localhost:5173/etat
- API catalogue : http://localhost:4000/api/v1/products

Comptes de démonstration locale : `client@printi.tn` / `Client123!` et `admin@printi.tn` / `Admin123!`.
