# Les baromètres, version 3

Tirer une carte, la lancer dans une zone, voir où elle se place sur le baromètre.

- `core.css`, `core.js` : moteur commun avec alca et itok (ressorts, panneaux, thèmes, sons)
- `app.css`, `app.js` : accueil, jeu, consultation
- `atelier.css`, `atelier.js` : créer un baromètre, lire un PDF, partager, demander les explications à ChatGPT
- `donnees.js` : les trois baromètres de référence
- `publics.json` : baromètres proposés à tout le monde sur l'accueil. Y ajouter le contenu d'un fichier téléchargé depuis l'atelier, avec l'accord des ayants droit
- `pdf/` : PDF.js, licence Apache 2.0

Couleurs : neutres par défaut, une couleur au choix dans tout le spectre par baromètre dans les réglages de l'accueil. Le choix reste dans le navigateur.

Clavier : espace pour tirer, 1, 2, 3 pour classer, flèches pour parcourir la consultation.
Les baromètres créés restent dans le navigateur. Un lien de partage contient le baromètre entier.
