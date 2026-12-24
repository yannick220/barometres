# Les baromètres, version 3

Tirer une carte, la lancer dans une zone, voir où elle se place sur le baromètre.

- `core.css`, `core.js` : moteur commun avec alca et itok (ressorts, panneaux, thèmes, sons)
- `app.css`, `app.js` : accueil, jeu, consultation
- `atelier.css`, `atelier.js` : créer un baromètre (une carte à écrire, puis à glisser dans sa zone), proposer un baromètre, contact
- `donnees.js` : les trois baromètres de référence
- `publics.json` : baromètres proposés à tout le monde sur l'accueil. À compléter après accord des ayants droit
- `pdf/` : PDF.js, licence Apache 2.0

Couleurs : neutres par défaut, une couleur au choix dans tout le spectre par baromètre dans les réglages de l'accueil. Le choix reste dans le navigateur.

Clavier : espace pour tirer, 1, 2, 3 pour classer, flèches pour parcourir la consultation.
Les baromètres créés restent dans le navigateur. L'adresse de contact est en haut de `donnees.js`. « Écris-nous » et « Rendre public » ouvrent un e-mail déjà rempli dans la messagerie de la personne : aucun service d'envoi, rien à activer.
La lecture de PDF (`lirePdf`, dossier `pdf/`) n'a plus de bouton ; elle sert à préparer les propositions reçues.

À chaque publication : augmenter `CACHE` dans `sw.js` et `?v=` dans `index.html`, sinon les navigateurs peuvent garder l’ancienne version.

`export.js` : exporte un baromètre créé, en règle graduée PDF (A4 paysage) ou en tableur `.xlsx`. Seules les phrases et leur zone sortent, pas les explications. Les `fonts/*.ttf` servent uniquement au PDF.

Rendre public un baromètre : l'e-mail de demande contient un lien (`#p=…`, JSON compressé en deflate-raw puis base64url). Il permet de tester le baromètre. Pour le publier, ajouter ce JSON à la liste de `publics.json`.
