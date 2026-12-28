# Contexte projet — Printi_el_Jaw

## Entreprise

Printi_el_Jaw est une entreprise tunisienne d'impression 3D et d'objets NFC personnalisés :

- Impression 3D
- Cartes de visite NFC
- Porte-clés NFC
- Plaques QR Code et NFC
- Objets décoratifs
- Produits personnalisables
- Fabrication sur mesure

## Espaces

1. Boutique publique + espace client
2. Tableau de bord administrateur

## Marché

- Langues : français (défaut) et anglais. Architecture prête pour l'arabe / RTL.
- Devise : dinar tunisien (TND), affichage `35,000 DT`
- Montants stockés en millimes entiers
- Téléphone : `+216` + 8 chiffres
- Livraison : 24 gouvernorats
- Paiement : à la livraison, avec extension future vers un paiement en ligne tunisien
- Fuseau : `Africa/Tunis`

## Identité visuelle

Références dans `docs/references/` :

- Logo circulaire original (ne pas modifier)
- Accueil
- Boutique
- Fiche produit

Palette :

- Navy `#031D35` / `#00182D`
- Orange `#FF7900` / hover `#E96B00`
- Texte `#081B30` / `#64748B`
- Fond `#FFFFFF` / `#F8F9FA`

Typographie : Poppins.

## Architecture retenue

```
Navigateur (React)
    │  HTTPS / REST
    ▼
API Express (règles métier, prix, stock, permissions)
    │
    ▼
Supabase (PostgreSQL + Auth + Storage + RLS)
```

Règles :

- Le frontend n'utilise jamais la clé `service_role`.
- Les opérations sensibles passent par le backend.
- Les prix, coupons et stocks sont recalculés côté serveur.
- Les rôles ne sont jamais lus depuis les métadonnées utilisateur modifiables.
- Les images produit et catalogue s'ajoutent uniquement par importation de fichier.
- À la validation du panier, le client saisit son nom, son adresse, son numéro et une note, puis confirme. Le paiement se fait à la livraison, sans paiement en ligne.
- L’administration prévue comprend le tableau de bord, les commandes, les produits (ajout et suppression), les utilisateurs, les demandes personnalisées et les paramètres.
- Pour une demande personnalisée, le client peut joindre une photo de référence.
- Une annulation ou un retour de commande restitue le stock une seule fois.

## Structure

Voir l'arborescence du monorepo dans `README.md` et le plan d'étapes dans `DEVELOPMENT_PROGRESS.md`.
