# Recevoir les formulaires du site dans Gmail

`Code.gs` reçoit les formulaires Contact, Partenariat, Candidature et Newsletter, puis envoie un e-mail ordonné dans la boîte du compte Google qui l'a déployé. Il ne contient aucun mot de passe et le site n'en connaît aucun.

Tant que `FORMS_ENDPOINT` est vide dans `assets/js/data/content.js`, les formulaires passent par Formspree, comme avant.

## Mise en service (une seule fois, environ 5 minutes)

Fait le 29/12/2026. À refaire seulement pour changer de compte Google.

1. Connectez-vous au compte Gmail qui doit recevoir les messages, puis ouvrez <https://script.new>.
2. Effacez le contenu, collez tout le fichier `Code.gs`, nommez le projet « Formulaires site CodeWave » et enregistrez.
3. Dans la liste des fonctions, choisissez `envoyerUnEssai`, puis **Exécuter**. Acceptez les autorisations. Google affiche « application non validée » parce que le script est le vôtre : **Paramètres avancés**, puis **Accéder au projet**.
4. Vérifiez que l'e-mail d'essai est arrivé.
5. **Déployer > Nouveau déploiement > Application Web**, avec :
   - Exécuter en tant que : **Moi**
   - Qui a accès : **Tout le monde**
6. Copiez l'URL qui finit par `/exec` et placez-la entre les guillemets de `FORMS_ENDPOINT`, dans `assets/js/data/content.js`. Cette URL n'est pas un secret.
7. Lancez `npm run bump`, publiez, puis envoyez un vrai message depuis `contact.html`, `partnership.html` et `careers.html`.

Après une modification de `Code.gs` : **Déployer > Gérer les déploiements > Modifier > Nouvelle version**. L'URL reste la même.

## Ranger les messages et éviter les indésirables

Fait le 29/12/2026 pour la boîte de l'entreprise. Pour un autre compte, créez un filtre Gmail avec, dans « De », l'adresse du compte lui-même, et dans « Objet », `"Site Devis" OR "Site Partenariat" OR "Site Candidature" OR "Site Newsletter"`. Gmail ignore la ponctuation : un filtre sur « [Site · » seul attraperait tous les e-mails dont l'objet contient « site ». Cochez ensuite **Ne jamais envoyer dans le spam** et **Appliquer le libellé** « Site web ».

## Protections

- champ piège et durée minimale de saisie contre les robots ;
- liste fermée de champs, longueurs maximales, contrôle de l'adresse e-mail ;
- 3 messages par adresse et par heure, 60 par jour au total ;
- contenu échappé avant l'affichage dans l'e-mail ;
- aucun e-mail envoyé au visiteur.

Le lien de CV vient d'un inconnu : vérifiez l'adresse avant de l'ouvrir et n'exécutez aucun fichier téléchargé.

Si une limite est atteinte, le visiteur garde son texte et le site lui propose WhatsApp.

Tests : `npm run check:forms`.
