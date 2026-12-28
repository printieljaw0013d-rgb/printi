import { APP_NAME, APP_VERSION } from '@printi/shared';
import { env } from './env.js';

export const swaggerSpec = {
  openapi: '3.0.3',
  info: {
    title: `${APP_NAME} API`,
    version: APP_VERSION,
    description: 'API REST de la boutique Printi_el_Jaw.',
  },
  servers: [
    {
      url: `http://localhost:${env.PORT}`,
      description: 'Développement local',
    },
  ],
  paths: {
    '/health/live': {
      get: {
        summary: 'Vérifie que le processus API répond, sans interroger la base',
        tags: ['Health'],
        responses: {
          200: {
            description: 'Processus disponible',
          },
        },
      },
    },
    '/health': {
      get: {
        summary: "Vérifie que l'API est opérationnelle",
        tags: ['Health'],
        responses: {
          200: {
            description: 'Service disponible',
          },
        },
      },
    },
    '/api/v1/health': {
      get: {
        summary: "Vérifie que l'API est opérationnelle (préfixe versionné)",
        tags: ['Health'],
        responses: {
          200: {
            description: 'Service disponible',
          },
        },
      },
    },
    '/api/v1/categories': {
      get: {
        summary: 'Liste les catégories visibles',
        tags: ['Catalog'],
        responses: { 200: { description: 'Catégories' } },
      },
    },
    '/api/v1/colors': {
      get: {
        summary: 'Liste les couleurs du catalogue',
        tags: ['Catalog'],
        responses: { 200: { description: 'Couleurs' } },
      },
    },
    '/api/v1/products': {
      get: {
        summary: 'Liste, recherche, filtre, trie et pagine les produits',
        tags: ['Catalog'],
        responses: { 200: { description: 'Produits paginés' } },
      },
    },
    '/api/v1/products/{slug}': {
      get: {
        summary: 'Retourne la fiche produit, la galerie, les variantes et la personnalisation',
        tags: ['Catalog'],
        responses: {
          200: { description: 'Fiche produit' },
          404: { description: 'Produit introuvable' },
        },
      },
    },
    '/api/v1/shipping-zones': {
      get: {
        summary: 'Liste les 24 gouvernorats et les frais de livraison',
        tags: ['Commerce'],
        responses: { 200: { description: 'Zones de livraison' } },
      },
    },
    '/api/v1/cart/quote': {
      post: {
        summary: 'Recalcule le panier, le coupon et la livraison',
        tags: ['Commerce'],
        responses: { 200: { description: 'Totaux en millimes' } },
      },
    },
    '/api/v1/orders': {
      post: {
        summary: 'Crée une commande en paiement à la livraison',
        tags: ['Commerce'],
        responses: { 201: { description: 'Commande confirmée' } },
      },
    },
    '/api/v1/auth/register': {
      post: {
        summary: 'Crée un compte client',
        tags: ['Auth'],
        responses: { 201: { description: 'Session créée' }, 400: { description: 'Données invalides' } },
      },
    },
    '/api/v1/auth/login': {
      post: {
        summary: 'Connecte un utilisateur',
        tags: ['Auth'],
        responses: { 200: { description: 'Session' }, 401: { description: 'Identifiants invalides' } },
      },
    },
    '/api/v1/auth/me': {
      get: {
        summary: 'Retourne le profil et les rôles de la session',
        tags: ['Auth'],
        responses: { 200: { description: 'Utilisateur' }, 401: { description: 'Non connecté' } },
      },
    },
    '/api/v1/auth/forgot-password': {
      post: {
        summary: 'Demande une réinitialisation de mot de passe',
        tags: ['Auth'],
        responses: { 200: { description: 'Demande prise en compte' } },
      },
    },
    '/api/v1/auth/reset-password': {
      post: {
        summary: 'Réinitialise le mot de passe',
        tags: ['Auth'],
        responses: { 200: { description: 'Mot de passe mis à jour' } },
      },
    },
    '/api/v1/admin/products': {
      get: {
        summary: 'Liste les produits pour l’administration',
        tags: ['Admin'],
        responses: { 200: { description: 'Produits paginés' }, 403: { description: 'Rôle staff requis' } },
      },
      post: {
        summary: 'Crée un produit',
        tags: ['Admin'],
        responses: { 201: { description: 'Produit créé' } },
      },
    },
    '/api/v1/admin/categories': {
      get: {
        summary: 'Liste les catégories pour l’administration',
        tags: ['Admin'],
        responses: { 200: { description: 'Catégories' } },
      },
    },
    '/api/v1/admin/stocks': {
      get: {
        summary: 'Liste les stocks produits',
        tags: ['Admin'],
        responses: { 200: { description: 'Stocks' } },
      },
    },
    '/api/v1/admin/orders': {
      get: {
        summary: 'Liste les commandes pour l’administration',
        tags: ['Admin'],
        responses: { 200: { description: 'Commandes paginées' }, 403: { description: 'Rôle staff requis' } },
      },
    },
    '/api/v1/admin/customers': {
      get: {
        summary: 'Liste les clients et leur historique',
        tags: ['Admin'],
        responses: { 200: { description: 'Clients' } },
      },
    },
    '/api/v1/admin/promotions': {
      get: {
        summary: 'Liste les codes promotionnels',
        tags: ['Admin'],
        responses: { 200: { description: 'Promotions' } },
      },
    },
    '/api/v1/admin/shipping': {
      get: {
        summary: 'Liste les zones de livraison',
        tags: ['Admin'],
        responses: { 200: { description: 'Gouvernorats' } },
      },
    },
    '/api/v1/customization-files': {
      post: {
        summary: 'Importe une photo de référence ou un logo client',
        tags: ['Catalog'],
        responses: { 201: { description: 'Fichier enregistré' } },
      },
    },
    '/api/v1/admin/dashboard': {
      get: {
        summary: 'Retourne les KPI et graphiques du tableau de bord administrateur',
        tags: ['Admin'],
        responses: {
          200: { description: 'Statistiques de la période' },
          401: { description: 'Non connecté' },
          403: { description: 'Rôle staff requis' },
        },
      },
    },
    '/api/v1/products/{slug}/quote': {
      post: {
        summary: 'Recalcule le prix côté serveur selon quantité, couleur et personnalisation',
        tags: ['Catalog'],
        responses: {
          200: { description: 'Prix unitaire et total en millimes' },
          400: { description: 'Personnalisation ou stock invalide' },
          404: { description: 'Produit introuvable' },
        },
      },
    },
  },
};
