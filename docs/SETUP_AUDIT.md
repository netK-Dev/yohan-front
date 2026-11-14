# Remise en état du projet — 14 novembre 2026

Base de travail : `2450da1`, récupérée après `git fetch --all --prune --tags`. Au départ, `origin/main` et `origin/DEV` pointaient sur ce commit et le dossier de travail était propre. `DEV` est le nom réel de la branche de développement du dépôt. Aucune issue ni pull request ouverte n’a été trouvée sur GitHub.

Le projet conserve son interface et son identité visuelle. Cette intervention actualise la stack, corrige des défauts fonctionnels et complète les vérifications pour la reprise du développement.

## Dépendances et outils

| Composant                                   | Version retenue             |
| ------------------------------------------- | --------------------------- |
| Node.js                                     | 22.23.5                     |
| pnpm                                        | 10.34.9                     |
| Next.js / eslint-config-next                | 16.4.6                      |
| React / React DOM                           | 19.3.1                      |
| Prisma CLI / client / adapter-pg            | 7.10.1, alignés             |
| Better Auth                                 | 1.7.25                      |
| Tiptap                                      | 3.34.0, extensions alignées |
| Vercel Blob                                 | 2.9.0                       |
| Resend                                      | 6.38.1                      |
| React Email render                          | 2.3.1                       |
| DOMPurify isomorphe                         | 4.7.0                       |
| Zod                                         | 4.6.7                       |
| Tailwind CSS / PostCSS plugin               | 4.3.5                       |
| pg / dotenv                                 | 8.23.1 / 18.0.10            |
| TypeScript / types Node                     | 6.0.3 / 22.20.5             |
| ESLint / Prettier                           | 10.15.0 / 3.10.1            |
| GitHub Actions checkout / setup-node / pnpm | 7.0.1 / 7.1.0 / 6.1.1       |

Toutes les dépendances directes ont été vérifiées dans le registre npm. Les versions exactes sont déclarées dans `package.json` et les dépendances transitives ont été renouvelées dans `pnpm-lock.yaml`.

Choix de compatibilité :

- Node reste dans la série 22 maintenue, avec son dernier correctif de sécurité disponible. La formule Homebrew `node@22` du poste a également été actualisée : `node -v` retourne la version demandée par le projet. Les fichiers `.nvmrc` et `.node-version` concordent.
- pnpm reste dans la série 10 avec son dernier correctif de cette série. Une migration majeure du gestionnaire n’est pas nécessaire pour actualiser les dépendances applicatives et conserver une installation reproductible.
- Prisma 8 est encore une release candidate dans le registre ; la dernière version stable 7.10.1 est retenue.
- TypeScript 6.0.3 est la dernière version compatible avec la plage déclarée par `typescript-eslint@8.72.2` (`>=4.8.4 <6.1.0`). TypeScript 7.0.2 est donc différé.
- Les types Node suivent le runtime 22, plutôt que la série 26.
- Next.js 16.4 prend officiellement en charge ESLint 10. Les plages de peers encore anciennes des plugins React, import et JSX accessibility sont autorisées uniquement pour ESLint 10, au moyen de règles pnpm ciblées. ESLint passe avec la configuration Next et ses adaptateurs de compatibilité.

## Audit des dépendances

Le lockfile initial remontait **43 alertes : 5 critiques, 15 élevées, 14 modérées et 9 faibles**. Ces nombres sont les alertes du registre, pas une démonstration d’exploitabilité dans cette application.

Après mise à jour et renouvellement des résolutions, **`pnpm audit --audit-level=low` ne remonte aucune vulnérabilité connue**. La CI exécute désormais ce contrôle.

Deux résolutions ciblées restent nécessaires, sans ignorer d’avis de sécurité :

- `@vercel/cli-config > zod` : 4.6.7, pour écarter une ancienne version transitive vulnérable.
- `@typescript-eslint/typescript-estree > minimatch` : 11.0.8, pour corriger l’avis affectant la série 10. Les contrôles ESLint et TypeScript vérifient cette résolution.

Les anciennes contraintes Prisma/deepmerge, Prisma/mysql2 et Better Auth/defu ont été retirées : les versions parentes ou les résolutions actuelles intègrent les correctifs.

## Corrections fonctionnelles

| Défaut                                                                                              | Comportement corrigé                                                                                                                                                                  |
| --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Le contact pouvait annoncer un succès après l’échec de la notification au propriétaire              | Notification à Yohan en premier ; échec explicite si elle est refusée ; une confirmation client échouée après réception ne provoque pas un faux échec ni une nouvelle demande d’envoi |
| Réessais susceptibles de dupliquer les emails                                                       | Une clé d’idempotence par saisie est conservée pour les réessais, avec des clés Resend distinctes pour notification et confirmation                                                   |
| Honeypot uniquement côté client, limites de champs divergentes                                      | Vérification côté serveur et schéma Zod partagé pour les limites, les espaces et l’email ; aucun envoi si le honeypot est rempli                                                      |
| Validation client utilisant la valeur précédente du champ                                           | La validation reçoit immédiatement la nouvelle saisie ; erreurs et succès sont annoncés avec les rôles appropriés ; saisie conservée après échec                                      |
| Fiches, métadonnées de la liste et sitemap restant périmés après les CRUD                           | Invalidation des routes concernées après chaque création, modification et suppression, y compris via l’ancienne route `/api/projects/new`                                             |
| Identifiants comme `12abc` traités comme le projet ou média 12                                      | Analyse de l’identifiant entier complet, positif et dans la plage PostgreSQL ; lecture et écriture refusent les préfixes numériques                                                   |
| Dates libres acceptées jusqu’à l’échec de Prisma ; jour décalé selon le fuseau                      | Validation du jour ISO réel ; initialisation du formulaire au jour local ; affichage du jour stocké sans conversion vers la veille                                                    |
| Liens vidéo non lisibles et hôtes ressemblant à YouTube/Vimeo acceptés                              | Validation des fournisseurs et identifiants, prise en charge watch/embed/shorts/live et Vimeo non répertorié ; aucun iframe vers une URL arbitraire en repli                          |
| Une panne de base devenait une fausse page 404 ; requêtes de debug inutiles                         | L’erreur atteint une page récupérable avec bouton de réessai ; les vrais projets absents restent en 404 ; requêtes identiques dédupliquées par requête React                          |
| Slider sans validation structurée ; mises à jour partielles fragiles                                | Schémas Zod de création et mise à jour, préservation des champs omis et rejet des types/ordres invalides                                                                              |
| Suppression d’un média avant persistance de son remplacement et nettoyage non garanti après réponse | Sauvegarde en base avant nettoyage ; utilisation de `after()` Next.js pour les travaux après réponse ; conservation d’un asset encore référencé dans le projet                        |
| Suppression de la dernière vidéo laissant réapparaître les champs vidéo historiques                 | Nettoyage des champs historiques lorsque la dernière vidéo est retirée du formulaire                                                                                                  |
| Prévisualisations admin envoyant des WebP animés à l’optimiseur                                     | Détection commune des deux assets animés fournis et conservation de leur animation sans avertissement d’optimisation                                                                  |
| Caches/outils locaux pris dans les contrôles du projet                                              | Exclusions précises des ressources locales, des résultats Playwright et du runtime local dans les outils concernés                                                                    |

La vérification clavier a également révélé que les menus mobiles ignoraient Échap. Ils se ferment désormais avec retour au bouton ; leurs liens masqués sont retirés du focus avec `inert`. Le sous-menu public sur ordinateur s’ouvre aussi au focus clavier.

## Vérifications

Contrôles locaux exécutés sur macOS Apple Silicon :

- Installation à partir du verrou et génération du client Prisma.
- `pnpm check` : ESLint sans erreur ni avertissement, TypeScript strict, **19 tests unitaires réussis**. Les tests du contact interceptent les requêtes du vrai SDK Resend ; ils n’envoient aucun email.
- `pnpm format:check` et `git diff --check`.
- `pnpm audit --audit-level=low` : aucune alerte connue.
- `prisma validate`, `pnpm db:status` et comparaison de la base migrée avec le schéma : trois migrations appliquées, aucune différence.
- `pnpm build` : compilation optimisée Next.js 16.4.6/Turbopack réussie.
- `pnpm test:integration` sur les serveurs de développement et de production locaux : authentification, fermeture des inscriptions, protections des écritures, CRUD des deux routes projets et du slider, refus des données invalides, persistance des sections et nettoyage.
- Régressions de cache sur des routes préalablement consultées : nouveau projet dans le sitemap, titre modifié dans la fiche et les données structurées de la liste, disparition de la fiche et du sitemap après suppression.
- Navigateur : accueil à 1440 et 390 px, absence de débordement horizontal sur les écrans consultés, images chargées ; contact à 390 px avec réponse 503 explicite et saisie conservée ; connexion admin via un compte temporaire ; formulaire projet, saisie Tiptap, date locale, formulaire slider et quatre sections de contenu chargés.
- Revue React des composants modifiés : hooks, chargement, erreurs, synchronisation du formulaire, types et absence de modification de la direction visuelle.

Les comptes et données de test sont supprimés. L’empreinte des données métier locales est comparée avant et après les essais : un administrateur existant, quatre sections d’accueil, aucun projet ni média de test.

La CI GitHub Actions rejoue audit, installation, migrations sur une base éphémère, lint, types, tests unitaires, formatage, build et intégration sur un serveur de production. Elle se déclenche sur les pushs et les pull requests.

## Limites conservées

- Au contrôle initial du commit `2450da1`, GitHub Actions était vert sur `main` et `DEV`. Le déploiement Vercel `3method/yohan-front` avait réussi ; le second projet connecté, `genkey98septs-projects/yohandoens`, échouait pendant le pré-rendu avec Prisma `P1001` / `DatabaseNotReachable`. Ce diagnostic relève de la connexion de cet hébergement à sa base ; aucune clé distante n’est copiée ou remplacée par la maintenance locale.
- Les données de production ne sont pas copiées localement. Aucun changement de schéma ou de données distantes n’est réalisé par cette maintenance.
- Les clés locales Blob et Resend sont absentes. Les uploads/suppressions distants et la délivrabilité réelle des emails ne sont pas vérifiés ; les tests couvrent les contrats et les erreurs sans utiliser de ressources de production.
- La migration historique `20250926082708_rename_to_projects_v2` contient un `DROP TABLE projects`. Elle reste inchangée pour préserver l’historique. Toujours comparer le schéma et les migrations d’une ancienne base avant de lui appliquer la chaîne ; ne pas substituer `db push` à cette vérification.
- Tous les comptes provisionnés sont administrateurs et l’inscription publique reste fermée. Il n’existe pas de gestion de rôles.
- Le contact possède un honeypot serveur, une validation bornée et l’idempotence des envois ; il n’existe pas de limitation de débit distribuée dédiée. Une protection globale contre le spam doit être configurée selon l’hébergement.
- La vérification visuelle et clavier est ciblée ; elle ne constitue pas un audit WCAG, Lighthouse, de charge ou multi-navigateur exhaustif. Les liens sociaux non renseignés restent des contenus à compléter avec leurs véritables destinations.

## Références

- [Configuration ESLint de Next.js 16.4](https://github.com/vercel/next.js/blob/v16.4.5/docs/01-app/03-api-reference/05-config/03-eslint.mdx).
- [Invalidation de routes Next.js](https://nextjs.org/docs/app/api-reference/functions/revalidatePath) et [travaux après réponse](https://nextjs.org/docs/app/api-reference/functions/after).
- [Idempotence Resend](https://resend.com/docs/dashboard/emails/idempotency-keys).
- Métadonnées, plages de peers et avis de sécurité du registre npm ; versions publiées des actions dans leurs dépôts officiels GitHub.
