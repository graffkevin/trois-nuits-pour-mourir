# Même pas morts !

Support de jeu de rôle à projeter, pour un MJ et trois joueurs, en trois sessions de deux heures, dans l'univers de Warhammer Fantasy.
Projet amical non officiel, sans but commercial. Textes et décors dessinés originaux ; les illustrations de `images/` appartiennent à Games Workshop et aux éditeurs des jeux, et seront retirées à leur demande. Ce projet n'est ni affilié à Games Workshop ni approuvé par eux.

**Jouer en ligne** : https://graffkevin.github.io/trois-nuits-pour-mourir/ (attention, le dépôt contient toute l'histoire).

**Jouer hors ligne** : ouvrir `trois-nuits-pour-mourir.html` dans Chrome (fonctionne hors ligne), puis `N` pour les notes du MJ.
**Livret imprimable du MJ** : ouvrir le même fichier avec `#livret` à la fin de l'adresse.

| Touche | Effet |
| --- | --- |
| → ou espace / ← | Suite / retour. En arrivant quelque part, l'image seule s'affiche : raconte, puis Suite montre les choix |
| 1 à 6 | Saisir un dé (retour arrière pour corriger) |
| N | Fenêtre du MJ |
| F, M, L | Plein écran, son, décor plus lumineux |
| T | Afficher ou cacher le texte à raconter sur l'écran |
| I | Indice d'une énigme |
| D | Relancer avec un point de Destin |
| C | Carte des joueurs, s'ils ont trouvé l'objet |
| E | Carnet d'enquête : les indices trouvés |
| S / O | Enregistrer / charger la partie (JSON) |
| Z | Annuler la dernière action |

**Illustrations** : captures officielles des jeux Warhammer, dans `images/` (`./images.sh` les retélécharge). Sans ce dossier, le jeu affiche ses propres décors. Pour changer une image, remplacer le fichier du même nom ; la liste par scène est dans `src/peintures.js`.

**Musiques** : `sons/`, sept morceaux de Kevin MacLeod (incompetech.com, CC BY 4.0, crédits dans `sons/CREDITS.md`). Pour en changer, remplacer le fichier du même nom ; la liste par scène est au début de `Musique` dans `src/decor.js`.

**Jouer sur un autre ordinateur** : cloner le dépôt, ou copier ensemble `trois-nuits-pour-mourir.html`, `images/` et `sons/`. Le fichier HTML seul marche, mais sans illustrations ni musique. La partie en cours est dans le navigateur : `S` l'enregistre dans un fichier, `O` la charge sur l'autre ordinateur.

**L'écran montre, le MJ raconte** : les joueurs ne voient que l'image, le titre, les choix, la carte et les énigmes. Tout ce qui se raconte est dans la fenêtre du MJ. `T` affiche quand même le texte à l'écran.

**Trois histoires** : une enquête à Altdorf, un village de Bretonnie où plus rien ne meurt, puis le désert, où tout se relie. Dans chacune, les joueurs explorent les lieux librement, dans l'ordre qu'ils veulent. À Altdorf, chaque lieu ouvre des pistes vers d'autres (`vers`, dans `src/scenario.js`), l'heure avance à chaque nouveau lieu, et la soirée a quatre fins.

**Sauvegarde** : elle retient le nom des scènes et des lieux, pas leur numéro. On peut donc ajouter des scènes entre deux soirées, mais pas changer leurs `id`.

**Énigmes** : le clavier passe aux joueurs, chacun a ses touches (1 à 6) à sa couleur. Les notes du MJ se cachent pendant ce temps.

**Règle** : deux dés à 6 faces + caractéristique, contre 7 (facile), 9 (difficile) ou 11 (héroïque). Manqué de 1 ou 2 : réussite, à un prix.
Double 6 : exploit. Double 1 : catastrophe. En combat, manqué de peu reste manqué.

**À trois** : aider un ami donne +1 au jet, mais un échec coûte 1 Blessure aux aidants. Dans les relais, l'élan d'un jet passe au suivant.
En combat, frapper le même ennemi d'affilée ajoute 2 dégâts par coup, et chacun peut s'interposer une fois. L'or est commun, les objets se négocient.

**Sauvegarde** : automatique dans le navigateur, et en JSON (héros, équipement, journal des choix et des jets) avec `S`.

**À l'oral** : la fenêtre du MJ donne les phrases à dire à chaque scène, et celle du moment selon les dés, le combat ou l'énigme.

**Modifier l'histoire** : `src/scenario.js` (contenu), `src/recits.js` (ce que tu racontes en arrivant), `src/oral.js` (autres phrases du MJ), `src/indices.js` (carnet), puis `./build.sh`.
