# Suivi de développement — Printi_el_Jaw

## Étape actuelle

**Étapes 14 à 17** : services, contenu, tests et préparation GitHub / Netlify.

## Étapes

| Étape | Titre                          | Statut        |
| ----- | ------------------------------ | ------------- |
| 1     | Architecture et initialisation | Validée       |
| 2     | Base de données                | Validée       |
| 3     | Design System                  | Validée       |
| 4     | Interface d'accueil            | Validée       |
| 5     | Catalogue                      | Validée       |
| 6     | Fiche produit                  | Validée       |
| 7     | Authentification               | Validée       |
| 8     | Panier et checkout             | Validée       |
| 9     | Espace client                  | Validée       |
| 10    | Impression sur mesure          | Validée       |
| 11    | Structure administrateur       | Validée       |
| 12    | Administration du catalogue    | Validée       |
| 13    | Administration commerciale     | Terminée |
| 14    | Administration des services    | Terminée |
| 15    | Administration du contenu      | Terminée |
| 16    | Tests et optimisation          | Terminée |
| 17    | Déploiement                    | Préparé |

## Étape 11 — réalisé

- Interface admin indépendante sous `/admin`
- Sidebar navy, logo original, menu complet, header recherche / notifications / avatar
- Tableau de bord avec KPI, graphiques Recharts et filtres de période
- Statistiques issues des commandes, paiements, stocks et devis

## Décisions

- Prix toujours en millimes côté API
- Favoris invités en local jusqu'à l'authentification
- Visuels supplémentaires temporaires, réutilisés depuis les photos déjà générées
- Les images produit et catalogue s'ajoutent uniquement par importation de fichier
- Comptes démo locaux : `client@printi.tn` / `Client123!` et `admin@printi.tn` / `Admin123!`
- Validation de commande depuis le panier : nom, adresse, numéro, note, puis confirmation. Paiement à la livraison uniquement.
- Coupon démo : `BIENVENUE10`
- Fichiers de devis stockés localement tant que Supabase n’est pas configuré
- Chiffre d’affaires admin = paiements encaissés moins remboursements
- Catalogue admin : un produit naît en brouillon ; la publication exige au moins une image importée ; la suppression archive
- Prix admin saisis en DT, convertis en millimes côté formulaire
- Demande notée : l’admin doit couvrir tableau de bord, commandes, produits (ajout/suppression), utilisateurs, demandes personnalisées et paramètres
- Demande notée : le client peut joindre une photo de référence s’il veut une personnalisation

## Étape 12 — réalisé

- CRUD catégories et produits réservé au staff
- Variantes, champs de personnalisation, stocks et alertes de stock bas
- Import d’images PNG / JPG / WEBP uniquement, avec contrôle des octets magiques
- Boutique publique branchée sur le catalogue admin mutable en mode démo
- Pages `/admin/produits`, `/admin/categories`, `/admin/personnalisations`, `/admin/stocks`

## Étape 13 — réalisé

- Liste et détail des commandes, statuts, encaissement, remboursement, notes internes
- Annulation et retour avec restitution de stock unique
- Clients, historique, export CSV
- Promotions et frais de livraison par gouvernorat
- Bons de commande et de livraison PDF
- Photo de référence client importée et visible ensuite dans la commande

## Étape 14 — réalisé

- Devis admin : liste, détail, prix, délai, commentaire, PDF, conversion en commande
- Travaux NFC, liens dynamiques, QR codes, redirection publique `/n/:code` et compteur de scans
- Modération des avis et notifications staff

## Étape 15 — réalisé

- Bannière d’accueil, FAQ, paramètres boutique
- Utilisateurs et rôles

## Étape 16 — réalisé

- Tests API services, page devis admin, parcours e2e devis
- Test de stock concurrent
- SEO (`robots.txt`, sitemap, Open Graph), lien d’évitement clavier

## Étape 17 — réalisé

- `netlify.toml`, redirections SPA, documentation de déploiement
- Le frontend peut être publié sur Netlify ; l’API Express doit être hébergée à part
