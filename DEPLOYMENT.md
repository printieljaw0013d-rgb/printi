# Déploiement — Printi_el_Jaw

## Ce que Netlify peut héberger

Netlify publie le **frontend** Vite (`frontend/dist`). Le fichier `netlify.toml` construit `shared` puis `frontend` et redirige toutes les routes vers `index.html`.

Le **backend Express** ne tourne pas comme site statique Netlify. Il doit être hébergé sur un serveur Node (Render, Railway, Fly.io, VPS) avec un disque persistant pour les fichiers importés.

Sur Render, le plan gratuit met le service en veille après 15 minutes sans trafic. Un ping externe toutes les 10 minutes sur `/health` le maintient éveillé. Cette route interroge aussi Supabase (`site_settings`), ce qui compte comme activité base et évite la pause automatique des projets Free après environ 7 jours d’inactivité. Un seul service Render gratuit maintenu 24 h/24 tient dans les 750 heures mensuelles.

## Variables Netlify

Dans le site Netlify, ajoutez :

| Variable | Exemple |
| --- | --- |
| `VITE_API_URL` | `https://api.votre-domaine.tn` |
| `VITE_APP_NAME` | `Printi_el_Jaw` |
| `VITE_DEFAULT_LOCALE` | `fr` |

Sans `VITE_API_URL`, le frontend compilé appellera l’origine Netlify, qui n’expose pas l’API Express.

## Variables backend

```
NODE_ENV=production
PORT=4000
FRONTEND_URL=https://votre-site.netlify.app
CORS_ORIGINS=https://votre-site.netlify.app
SUPABASE_URL=...
SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
```

`CORS_ORIGINS` doit contenir l’URL Netlify exacte, en HTTPS.

## Supabase production

1. Créer le projet Supabase.
2. Appliquer `supabase/migrations/`.
3. Charger `supabase/seed.sql` (pas `seed.demo.sql`).
4. Renseigner les clés côté backend uniquement pour `SERVICE_ROLE`.

Tant que ces clés sont absentes, l’API locale continue en mode démonstration.

## GitHub et Netlify

Le déploiement se fera depuis GitHub, après connexion manuelle du dépôt dans Netlify.

Dans Netlify : New site from Git → choisir le dépôt → le build utilise `netlify.toml`.

## HTTPS, domaine, sauvegardes

- Netlify fournit HTTPS automatiquement.
- Un domaine personnalisé s’ajoute dans Domain management.
- Les sauvegardes PostgreSQL se gèrent dans Supabase (daily backups selon l’offre).
- Surveiller `/health` du backend et les logs Netlify / hébergeur API.

## Comptes de démonstration locale

- Client : `client@printi.tn` / `Client123!`
- Admin : `admin@printi.tn` / `Admin123!`

Ces comptes existent uniquement tant que Supabase n’est pas configuré.
