# Déploiement — Printi_el_Jaw

## Ce que Netlify héberge

Netlify publie le frontend Vite (`frontend/dist`) et l’API Express sous forme de fonction (`netlify/functions/api.mts`). Les routes `/api/*` et `/health` sont redirigées vers cette fonction.

Les données et les fichiers importés sont enregistrés dans Supabase (base PostgreSQL et Storage). Aucun disque Render n’est utilisé.

Le plan gratuit de Supabase peut mettre le projet en pause après environ 7 jours sans activité base. Un ping GitHub toutes les 10 minutes sur `https://printi-el-jaw.netlify.app/health` exécute une vraie lecture `site_settings` et évite cette pause.

## Variables Netlify

Dans le site Netlify, ajoutez ces variables. Les variables `VITE_*` sont publiques et intégrées au frontend. Les autres restent côté fonction serveur.

| Variable | Rôle |
| --- | --- |
| `VITE_APP_NAME` | `Printi_el_Jaw` |
| `VITE_DEFAULT_LOCALE` | `fr` |
| `VITE_SUPABASE_URL` | URL du projet Supabase |
| `VITE_SUPABASE_ANON_KEY` | Clé anonyme publique |
| `SUPABASE_URL` | Même URL, utilisée par la fonction |
| `SUPABASE_ANON_KEY` | Même clé anonyme, utilisée par la fonction |
| `SUPABASE_SERVICE_ROLE_KEY` | Clé serveur. Ne jamais la préfixer par `VITE_` |
| `FRONTEND_URL` | `https://printi-el-jaw.netlify.app` |
| `CORS_ORIGINS` | `https://printi-el-jaw.netlify.app` |
| `NODE_ENV` | `production` |

Laissez `VITE_API_URL` vide en production : le frontend appelle alors `/api/v1` sur le même site Netlify.

Les imports de photos sont limités à 4 Mo, pour rester sous la limite des fonctions Netlify.

## Supabase production

1. Créer le projet Supabase.
2. Appliquer `supabase/migrations/`.
3. Charger `supabase/seed.sql` (pas `seed.demo.sql`).
4. Renseigner les clés dans Netlify. `SERVICE_ROLE` reste une variable serveur, jamais une variable `VITE_`.

Tant que ces clés sont absentes, l’API locale continue en mode démonstration.

## GitHub et Netlify

Le déploiement se fait depuis GitHub, après connexion manuelle du dépôt dans Netlify.

Dans Netlify : New site from Git → choisir le dépôt → le build utilise `netlify.toml`.

## HTTPS, domaine, sauvegardes

- Netlify fournit HTTPS automatiquement.
- Un domaine personnalisé s’ajoute dans Domain management.
- Les sauvegardes PostgreSQL se gèrent dans Supabase (daily backups selon l’offre).
- Surveiller `/health` et les logs Netlify / Supabase.

## Comptes de démonstration locale

- Client : `client@printi.tn` / `Client123!`
- Admin : `admin@printi.tn` / `Admin123!`

Ces comptes existent uniquement tant que Supabase n’est pas configuré.
