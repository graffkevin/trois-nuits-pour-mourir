# Trois nuits pour mourir

Support de jeu de rôle à projeter, pour un MJ et trois joueurs, en trois sessions de deux heures, dans l'univers de Warhammer Fantasy.
Projet amical non officiel : textes et dessins originaux.

**Jouer** : ouvrir `trois-nuits-pour-mourir.html` dans Chrome (fonctionne hors ligne), puis `N` pour les notes du MJ.
**Livret imprimable du MJ** : ouvrir le même fichier avec `#livret` à la fin de l'adresse.

| Touche | Effet |
| --- | --- |
| → ou espace / ← | Suite / retour |
| 1 à 6 | Saisir un dé |
| N | Fenêtre du MJ |
| F, M, L | Plein écran, son, décor plus lumineux |
| I | Indice d'une énigme |
| D | Relancer avec un point de Destin |
| S / O | Enregistrer / charger la partie (JSON) |
| Z | Annuler la dernière action |

**Règle** : deux dés à 6 faces + caractéristique, contre 7 (facile), 9 (difficile) ou 11 (héroïque). Manqué de 1 ou 2 : réussite, à un prix.
Double 6 : exploit. Double 1 : catastrophe. En combat, manqué de peu reste manqué.

**À trois** : aider un ami donne +1 au jet, mais un échec coûte 1 Blessure aux aidants. Dans les relais, l'élan d'un jet passe au suivant.
En combat, frapper le même ennemi d'affilée ajoute 2 dégâts par coup, et chacun peut s'interposer une fois. L'or est commun, les objets se négocient.

**Sauvegarde** : automatique dans le navigateur, et en JSON (héros, équipement, journal des choix et des jets) avec `S`.

**Modifier l'histoire** : `src/scenario.js`, puis `./build.sh`.
