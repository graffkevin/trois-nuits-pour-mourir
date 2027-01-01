// Ce que le MJ raconte en arrivant, d'une traite. Soirée 1 : une entrée par scène, et une par lieu de la ville (« lieu: »).
// Une ligne entre parenthèses est une indication de jeu, elle ne se lit pas. Sans entrée ici, le texte vient de oral.js et scenario.js.
const RECIT = {
  monde: [
    'Nous sommes en 2522, dans l’Empire. C’est le plus grand royaume des hommes, et il va mal. Comme d’habitude.',
    'On y prie Sigmar, un dieu qui fut d’abord un guerrier avec un marteau. Il a fondé l’Empire en tapant sur des gens. Depuis, on l’a beaucoup imité.',
    'Les villes sentent la bière, la poudre et la fumée. Les rues sont étroites, les impôts sont hauts, et on ferme sa porte à clé. Autour, il y a la forêt. On n’y va pas la nuit. Il y a des choses, là-dedans, qui ont des cornes.',
    'La magie existe. Elle rend fou, quand elle ne tue pas avant. Ceux qui la pratiquent sans permis finissent sur un bûcher. Ceux qui ont un permis aussi, parfois, mais avec des excuses.',
    'Et sous la terre, les morts dorment. En principe.',
    'Vous, vous vivez à Altdorf, la capitale. Vous n’êtes pas des héros. Vous êtes trois personnes qui louent une chambre à trois, au-dessus d’un tanneur.'],
  heros: [
    'Alors, qui êtes-vous ? Choisissez un peuple et un métier. Prenez ce qui vous amuse, on n’a pas besoin d’une équipe équilibrée.',
    'Ensuite, vous lancez les dés. Ce sont eux qui décident de ce que la vie a fait de vos projets. Ils ne vous aiment pas.'],
  morgue: [
    '(Voix basse. Attends que tout le monde se taise.)',
    'Fermez les yeux. Vraiment.',
    'Il fait noir. Il fait froid. Vous êtes allongés sur le dos, sur de la pierre. Quelque chose de rêche vous couvre le visage.',
    'Vous êtes morts.',
    '(Compte jusqu’à cinq.)',
    'Tout près, quelqu’un fredonne. Il aiguise un outil. Ça sent l’encens, la cire, et vous. Vous essayez de bouger un doigt. Il bouge. Vous n’avez pas respiré depuis longtemps, alors vous respirez, tous les trois, d’un coup.',
    'Le fredonnement s’arrête. Vous vous redressez, et le drap tombe. Une lanterne se brise par terre. Devant vous, un jeune homme en robe noire, blanc comme un cierge.',
    '« Vous… vous étiez morts. Tous les trois. Depuis ce matin. J’ai vérifié. » Il regarde son carnet. « J’ai vérifié deux fois. »',
    'Rouvrez les yeux.'],
  anselm: [
    'C’est une cave voûtée. Trois dalles de pierre, les vôtres. Des draps rejetés, des cierges, une petite table avec des outils qu’on préfère ne pas regarder. Dans un coin, un coffre fermé, avec vos affaires. Et au fond, sous une voûte, une porte grande ouverte sur la ruelle.',
    'Le jeune homme s’appelle Anselm. Frère Anselm. Il est novice au temple de Morr, le dieu des morts. Il s’occupe des défunts, et d’habitude, c’est un travail calme.',
    'Il a reculé jusqu’au mur, et il brandit une petite cuillère en argent. Il semble croire que c’est une arme. « Je suis désolé, dit-il. Je ne sais pas si je dois vous saluer ou vous recoucher. »'],
  ville: [
    'La porte se referme derrière vous. Vous avez récupéré vos vêtements. Ils sentent la chèvre.',
    'Il est huit heures du soir, et il neige sur Altdorf. C’est la plus grande ville du monde : cent mille cheminées, des ruelles de travers, des cloches qui ne sont pas d’accord sur l’heure. Les gens rentrent chez eux en regardant leurs pieds. Personne ne vous regarde, vous.',
    'Vous avez froid, vous avez faim, et vous êtes officiellement morts. Dans votre paume, sous la peau, un petit soleil doré bat une fois par minute.',
    'La nuit dernière, vous l’avez oubliée. Il vous reste une ardoise de taverne, au Griffon Borgne. Et une adresse, celle où on vous a ramassés : la maison Kessel. Quelqu’un vous a tués. Ou alors, vous avez juste soif.',
    'La nuit est à vous.'],
  auberge: [
    'Une enseigne qui grince, un griffon avec un seul œil, et de la lumière jaune derrière des carreaux sales. Dedans, ça chante, ça crie, ça sent la bière et le chou. Vous poussez la porte.',
    'Le silence tombe. D’un coup. Trente personnes vous regardent, et elles vous reconnaissent. Vous, vous n’en reconnaissez aucune. Au fond, un vieux retire son chapeau. Un autre cache sa bourse.',
    'Derrière le comptoir, il y a Greta. Deux mètres de muscles et un tablier. Elle pose son torchon, lentement, et elle se penche vers vous.',
    '« Vous. Vous avez un sacré culot. » Un temps. « Où est ma chèvre ? »'],
  souvenirs: [
    'Greta pose trois chopes devant vous. La bière est tiède, elle est infecte, et vous connaissez ce goût. À la première gorgée, quelque chose remonte.',
    'Des images, dans le désordre. Une plume. Un escalier. Une chèvre. Chacun de vous en a gardé des morceaux, et aucun n’a les mêmes.',
    'Le clavier est à vous. Chacun regarde ses souvenirs, tout seul. Les deux autres ferment les yeux, sans tricher.'],
  echoppe: [
    '(S’ils arrivent par la trappe des égouts, remplace le premier paragraphe par : « La trappe s’ouvre. Greta est déjà là, un balai à la main. Elle soupire, et elle vous montre les étagères. »)',
    'Greta regarde derrière elle, puis elle vous fait signe. Au fond de la réserve, elle pousse un énorme tonneau, d’une seule main. Derrière, il y a une pièce sans fenêtre.',
    'Du sol au plafond, des étagères. Des bottes, des gants, des bouteilles sans étiquette, une jambe de bois, un casque avec un trou devant et un autre derrière. Tout ce que ses clients ont oublié. Certains étaient pressés. Les autres étaient morts.',
    '« Vous cherchez des ennuis ? Alors équipez-vous. Et rapportez ma chèvre. »',
    'Vous n’avez qu’une seule bourse pour trois. Vous pouvez marchander, une fois. Si ça rate, elle augmente.'],
  kessel: [
    '(Baisse la voix. On ne rit plus.)',
    'La porte n’est pas fermée. Elle s’ouvre sans un bruit, et elle se referme pareil. Dedans, il fait plus froid que dehors.',
    'Un long couloir, des tapis, et des vitrines partout. Des masques en or. Des bijoux. Des chats momifiés, bien alignés, du plus petit au plus grand. Le baron Kessel collectionne les antiquités. Sous vos pieds, ça crisse. C’est du sable.',
    'Au bout, le salon. Le feu est éteint. Le baron est là, dans son fauteuil, il vous attend, un verre à la main. Il ne se lève pas. Vous approchez. Les plis de sa veste, ses moustaches, ses yeux ouverts : tout est en sable.',
    'Et dans la pièce d’à côté, entre les vitrines, une lumière bleue se déplace. Lentement. Comme quelqu’un qui fait sa ronde.'],
  squelettes: [
    'La lumière s’arrête. Une vitrine s’ouvre, toute seule. Puis une deuxième. Puis une troisième.',
    'Trois squelettes en descendent. Ils portent des armures de bronze vertes de vieillesse, et des armes qui, elles, sont très bien entretenues. Le plus grand a une faux. Dans leurs crânes, deux petites flammes bleues. Ils s’étirent. Ça craque, longtemps.',
    'Ils ont quatre mille ans, et ils ont l’air de très mauvaise humeur. Combat !',
    'Deux dés pour toucher, un pour les dégâts. Vous lancez aussi vos esquives : moi, je ne lance rien.'],
  coffre: [
    'Le cabinet privé du baron. Un bureau, des livres, et au milieu, un coffre de pierre, gros comme un tonneau. Pas de serrure. Pas de poignée. Sur le couvercle, quatre sceaux ronds, et six symboles gravés.',
    'Il faut presser les bons, dans le bon ordre. Autour du couvercle, quelqu’un a gravé une phrase. Je vous la lis.',
    '« Le roi naît avec l’astre. Il grandit sous l’aile qui voit de haut. Il meurt de la bête sans pattes. Mais celui qui pousse le jour devant lui le ramène. »',
    'Le clavier est à vous.'],
  // Arrivés par la cave, sans passer par la porte
  'coffre:cave': [
    'L’échelle débouche dans une cave. Il y a trois lanternes éteintes par terre, du sable, et des traces de pieds. Les vôtres. Au milieu, un petit sarcophage de pierre, pas plus grand qu’un berceau. Il est ouvert, et vide.',
    'Vous montez l’escalier. Le salon est glacé. Le baron Kessel est assis dans son fauteuil, un verre à la main. Il ne se lève pas : il est entièrement en sable. Dans les vitrines, des masques, des chats momifiés, et trois armures de bronze. Rien ne bouge. Pour l’instant.',
    'Au fond, son cabinet privé. Et sur le bureau, un coffre de pierre, gros comme un tonneau. Pas de serrure. Pas de poignée. Quatre sceaux à presser, six symboles, et une phrase gravée tout autour. Je vous la lis.',
    '« Le roi naît avec l’astre. Il grandit sous l’aile qui voit de haut. Il meurt de la bête sans pattes. Mais celui qui pousse le jour devant lui le ramène. »',
    'Le clavier est à vous.'],
  registre: [
    'Dans le coffre, il y a une coupe en or, encore collante. Un creux, dans la pierre, en forme de cœur, et vide. Et un carnet relié en cuir : le journal du baron. Qui le lit ?',
    '(Donne le texte à un joueur, ou touche T pour l’afficher à l’écran.)',
    '« Lundi. Livré : un sarcophage, d’une taille ridicule. Il est froid. Monsieur V. veut qu’on l’ouvre. J’ai dit non. Il a souri. »',
    '« Mardi. Monsieur V. a trouvé trois volontaires au Griffon Borgne. Il dit qu’ils ne coûteront rien. Après. »',
    '« Mercredi. C’est fait. Ils ont bu le poison, dans la coupe. Ils sont morts. Monsieur V. part pour la Bretonnie. Il m’a servi un verre, pour fêter ça. Il y a du sable au fond. »',
    'La dernière ligne est presque illisible. L’écriture tremble. « Lui n’a pas bu. »'],
  incendie: [
    'Une odeur de lampe à huile. Vous levez la tête. Un homme se tient dans l’encadrement de la porte.',
    'Il est maigre, très poli, tout en noir, avec des gants et un petit sac de voyage. Il a l’air fatigué de quelqu’un qui a mal dormi et qui sait que c’est de votre faute.',
    '« Morts le matin, debout le soir. Vous êtes épuisants. »',
    'Il regarde la lampe dans sa main. Il regarde les rideaux. Et il ouvre les doigts.',
    '(Plus vite, plus fort.)',
    'Les rideaux prennent d’un coup ! La porte claque, la clé tourne ! Le feu court sur les tapis, les vitrines éclatent une par une, et au-dessus de vous, le plafond se met à pencher.'],
  fin1: [
    '(Lentement.)',
    'Derrière vous, la maison Kessel s’effondre en étincelles. Les masques, les chats, le baron, tout y passe. Vous êtes dans la neige, noirs de suie. Vous toussez, vous avez mal partout, et vous êtes vivants.',
    'Au bout de la rue, quelqu’un court. C’est frère Anselm, écarlate, en sandales. Il tient trois étiquettes à la main. « Vous les aviez… oubliées. »',
    'La nuit est passée sans prévenir. Il fait presque jour. Le premier rayon passe par-dessus les toits, et il vous touche le visage. C’est tiède. C’est agréable.',
    'Dans votre paume, le petit soleil a trois rayons. L’un des trois s’éteint.',
    'Vos genoux plient. Tous les trois, en même temps. La neige est douce. La dernière chose que vous entendez, c’est Anselm, très loin.',
    '« Oh non. Pas encore. »'],
  peniche: [
    '(Chuchote, à partir de maintenant. Eux aussi.)',
    'Le brouillard avale le quai, puis la ville, puis les bruits. Il ne reste que l’eau. La planche plie sous vos pas, et vous êtes à bord.',
    'C’est une longue péniche, avec un mât nu et pas de nom. Une lueur verte sort de la cale, et personne n’a allumé de lanterne. De chaque côté, des rameurs, le dos rond. Ils rament en cadence. L’eau leur coule des manches, du nez, des oreilles. Vous écoutez bien. Aucun d’eux ne respire.',
    'À l’arrière, une caisse de pierre, pas plus grande qu’un berceau. Elle est ouverte, et vide. Autour, du sable.',
    'À l’avant, à vingt pas, un homme maigre, tout en noir, range des papiers dans un petit sac. Il ne vous a pas vus. Pour l’instant.'],
  equipage: [
    'Trente rames s’arrêtent. Puis elles tombent dans l’eau, toutes ensemble.',
    'Trois noyés se lèvent. Le plus gros porte ce qui reste d’une casquette de capitaine. Il y a un crabe dedans. Il pointe un doigt gonflé vers vous, il ouvre la bouche, et il en sort un litre d’eau. C’était sûrement une phrase importante.',
    'Les autres restent assis. Ils ne sont pas payés pour ça. Combat !',
    'Deux dés pour toucher, un pour les dégâts. Vous lancez aussi vos esquives : moi, je ne lance rien.'],
  naufrage: [
    'À l’avant, l’homme en noir referme son sac. Une étiquette y pend : « Bretonnie ». Il vous regarde, et il soupire.',
    '« Morts le matin, debout le soir. Vous êtes épuisants. »',
    'Il lève sa canne. Il donne un petit coup sur le pont, un seul, comme on frappe à une porte. Et il s’effrite. Sa main, son bras, son sourire poli. Il ne reste qu’un tas de sable, et le vent s’en occupe.',
    '(Plus vite, plus fort.)',
    'Sous vos pieds, la coque s’ouvre ! L’eau monte, elle est noire, elle est à deux degrés ! Il n’y a personne à la barre, et la rive s’éloigne !'],
  fin1b: [
    '(Lentement.)',
    'La péniche s’enfonce sans un bruit, comme si elle s’excusait. Un dernier rameur vous fait au revoir de la main. Vous êtes sur la berge, trempés, vous claquez des dents, et vous êtes vivants.',
    'Une barque arrive, en zigzag. Frère Anselm rame très mal. Il a trois étiquettes entre les dents, alors il dit quelque chose comme : « Vous les aviez… oubliées. »',
    'La nuit est passée sans prévenir. Il fait presque jour. Le premier rayon glisse sur l’eau, et il vous touche le visage. C’est tiède. C’est agréable.',
    'Dans votre paume, le petit soleil a trois rayons. L’un des trois s’éteint.',
    'Vos genoux plient. Tous les trois, en même temps. La dernière chose que vous entendez, c’est Anselm, très loin.',
    '« Oh non. Pas encore. »'],
  cercueils: [
    'Trois cercueils ouverts, devant l’autel. Du sapin, pas cher, mais bien fait. Vous vous allongez. C’est à votre taille. C’est même plutôt confortable. Quelqu’un a mis un petit coussin.',
    '(Fais-les fermer les yeux, ou s’allonger pour de vrai. Baisse la voix.)',
    'On rabat les couvercles, à moitié. Vous voyez une bande de plafond, et la fumée des cierges. La salle est pleine, une cinquantaine de personnes. Au pupitre, le prêtre commence son discours. Il se trompe déjà dans les noms.',
    'Et puis des pas. Lents. Ils s’arrêtent au premier cercueil, puis au deuxième, puis au troisième. Un homme maigre, tout en noir, pose une fleur sur chacun de vous. Il n’a pas l’air triste. Il a l’air de vérifier.'],
  miroir: [
    'Il s’accroupit. Il est si près que vous devriez sentir son haleine. Elle ne sent rien. Rien du tout.',
    'Il fouille dans son manteau. Quelque chose brille. C’est un petit miroir de poche. Il l’essuie avec sa manche, et il l’approche de vos lèvres. Un par un. Il attend la buée.',
    'Le miroir descend. Lui, il a tout son temps.'],
  porteurs: [
    'Les porteurs s’avancent. Ils sont trois, en longue robe, le visage caché sous une capuche. D’un même geste, ils rejettent la capuche en arrière. Ils sont très maigres. Ils sont même très, très maigres. Il n’y a que l’os.',
    'Cinquante personnes se mettent à crier et courent vers la sortie. Une vieille dame passe d’abord par le buffet. Le prêtre, lui, n’a pas levé les yeux de sa feuille. L’homme en noir a disparu. Il reste un peu de sable sur le tapis, et un billet de voiture pour la Bretonnie.',
    'Combat !',
    'Deux dés pour toucher, un pour les dégâts. Vous lancez aussi vos esquives : moi, je ne lance rien.'],
  fin1c: [
    '(Lentement.)',
    'Le temple est vide. Des bancs renversés, des fleurs partout, et trois tas d’os. Au pupitre, le prêtre n’a jamais cessé de lire. « Ils étaient… comment dire… remuants. »',
    'La porte s’ouvre. Frère Anselm arrive en courant, trois étiquettes à la main. « Vous les aviez… oubliées. »',
    'Son discours a duré toute la nuit. Il fait presque jour. Le premier rayon traverse les vitraux, et il vous touche le visage. C’est tiède. C’est agréable.',
    'Dans votre paume, le petit soleil a trois rayons. L’un des trois s’éteint.',
    'Vos genoux plient. Tous les trois, en même temps. Et vous retombez, bien rangés, dans vos cercueils. La dernière chose que vous entendez, c’est Anselm, très loin.',
    '« Oh non. Pas encore. »',
    'Et le prêtre, soulagé : « Amen. »'],
  tournee: [
    'Vous posez vos manteaux. Dehors, il y a la neige, un assassin et un mystère. Ici, il y a un feu et de la bière.',
    'Greta vous regarde vous rasseoir. Elle pourrait dire quelque chose. À la place, elle sort le bon tonneau, celui du fond, et elle s’assoit avec vous. C’est la première fois qu’on la voit assise. « La première est pour moi. Vous me rendrez ma chèvre demain. »',
    'Un violon démarre, à peu près juste. Le vieux Jurgen tape sur la table. Et peu à peu, toute la salle vous regarde, comme hier soir. Elle attend quelque chose.',
    'Levez vos verres.'],
  payeur: [
    'Les derniers clients sortent. Greta est montée se coucher, le feu baisse. Il ne reste que vous trois, et une chaise vide à votre table.',
    'Elle n’est plus vide. Un homme maigre, tout en noir, s’y est assis. Vous ne l’avez pas entendu entrer. Il pose quatre bières, une devant chacun. Il a mis des dessous de verre.',
    '« Morts le matin, debout le soir. Vous êtes épuisants. » Il dit ça presque gentiment.',
    'Il sort une montre, il la regarde, il la range. « Posez vos questions. Une chacun. Après, j’ai une voiture pour la Bretonnie. »'],
  fin1d: [
    '(Tout bas.)',
    'Il ne reste que du sable sur sa chaise, et un verre vide. Greta est redescendue. Elle empile les tabourets en fredonnant votre chanson.',
    'La porte s’ouvre. Frère Anselm, essoufflé, de la neige sur la tête, trois étiquettes à la main. « Vous les aviez… oubliées. »',
    'Il fait presque jour. Le premier rayon entre par la fenêtre, et il vous touche le visage. C’est tiède. Vous êtes bien.',
    'Dans votre paume, le petit soleil a trois rayons. L’un des trois s’éteint.',
    'Vos trois têtes se posent sur la table, en même temps. Greta croit que vous dormez. Elle vous met une couverture. La dernière chose que vous entendez, c’est Anselm, très loin.',
    '« Oh non. Pas encore. »'],

  // ── Les lieux de la ville
  'lieu:griffon': [
    'La salle s’est remise à parler, un peu plus bas qu’avant. On vous a laissé la table du coin, loin des autres. Quelqu’un y a gravé trois petites croix, avec vos noms. C’est tout frais.',
    'Greta essuie le comptoir en vous surveillant. Le vieux Jurgen fait semblant de dormir, la main sur sa chope. Dans la fumée, vous sentez les regards. On ne sait pas s’il faut trinquer avec vous ou appeler un prêtre.'],
  'lieu:boutique': [
    'Le tonneau se referme derrière vous, et il fait presque noir. Vous êtes dans un petit passage, entre la réserve et la cour.',
    'D’un côté, la salle, avec le bruit et la chaleur. De l’autre, une ruelle, avec la neige. Et sous vos pieds, une trappe. Elle sent très mauvais. Vous croyez entendre quelqu’un marcher, en dessous.'],
  'lieu:marches': [
    'Plus vous montez, plus les rues sont propres, et plus elles sont vides. La maison Kessel est au bout. Grande, noire, trois étages. Il reste de la lumière à quelques fenêtres, mais derrière, personne ne bouge. Aucune fumée à la cheminée, alors qu’il gèle.',
    'Sur les marches, la neige n’est pas lisse. Il y a trois creux, côte à côte. Trois silhouettes. Les vôtres. C’est là qu’on vous a trouvés ce matin. Quelqu’un a posé une petite bougie à côté, et elle brûle encore.',
    'En face, un rideau bouge. Et un chien vous observe, assis, la tête penchée.'],
  'lieu:temple': [
    'Un marteau de pierre, haut comme trois hommes, au-dessus de la porte. À l’intérieur, des cierges, des bancs, et un courant d’air. On prépare un enterrement pour ce soir.',
    'Devant l’autel, trois cercueils ouverts. Ils sont vides. Trois bouquets, modestes. Et trois petites pancartes, avec vos noms. Il y a une faute dans le tien.',
    '(Regarde un joueur en disant « le tien ».)',
    'Au pupitre, un prêtre répète son discours, et il souffre. « Ils étaient… comment dire… ponctuels ? »'],
  'lieu:marche': [
    'Vous l’entendez avant de le voir. Cent lanternes, mille odeurs, et des gens qui crient des prix. Le marché de nuit, c’est trois rues où l’on vend ce qu’on ne vend pas le jour.',
    'Il y a de la soupe, des couteaux, des dents, des cartes, un singe qui fait les comptes. On vend des saucisses, des amulettes, et des saucisses-amulettes. Autour d’un tonneau, des bateliers jouent aux dés en se surveillant.',
    'On vous bouscule, on vous tire par la manche. Et de temps en temps, quelqu’un s’arrête, vous regarde mieux, et s’en va très vite.'],
  'lieu:quais': [
    'En bas de la ville, le Reik. Le fleuve est noir, et il fume dans le froid. Des bateaux craquent, attachés les uns aux autres. On ne voit pas l’autre rive. Le bruit de la ville s’arrête ici.',
    'Un batelier décharge des tonneaux, tout seul, sans jamais lever les yeux. Plus loin, une passeuse attend un client, les pieds sur sa rame.',
    'Et par terre, sur les pavés, une longue traînée de sable. Du sable clair, fin, presque tiède. En plein hiver.'],
  'lieu:logis': [
    'Un escalier qui penche, une odeur de cuir mouillé, et la porte du troisième. Votre porte. Votre clé ne marche plus. Alors vous frappez.',
    'La logeuse ouvre. Elle pousse un cri. Elle vous regarde de haut en bas, elle touche la joue du plus proche, et elle se reprend. « Morts ou pas, le loyer, c’est le premier du mois. »',
    'Derrière elle, la chambre est déjà relouée. Un petit homme est assis sur un de vos lits. Il mange votre fromage. Il a mis vos pantoufles.'],
  'lieu:egouts': [
    '(Chuchote.)',
    'Une échelle rouillée, puis de l’eau noire, jusqu’aux genoux. Vous préférez ne pas savoir ce qui flotte. Le tunnel est vieux, plus vieux que la ville au-dessus, et il part dans tous les sens.',
    'Sur les murs, des traces de griffes, à hauteur de ceinture. Et du sable, sur les rebords, comme si on avait traîné quelque chose de lourd.',
    'Au loin, une lueur verte. Et des voix. Très rapides, très aiguës. Vous faites un pas, l’eau clapote. Elles se taisent, toutes en même temps.'],
  'lieu:apothicaire': [
    'Une boutique pas plus large qu’un couloir. Des bocaux jusqu’au plafond. Des racines, des poudres, des choses avec des pattes, et partout des petits panneaux : « Ne pas toucher ». Dans l’un des bocaux, un œil. Il vous suit du regard.',
    'Derrière le comptoir, un petit homme pèse une poudre, avec une plume. Il lève la tête. Il regarde vos yeux, vos lèvres, vos ongles. La plume tombe.',
    'Il devient très pâle. « Ah, dit-il. Il y a eu un problème avec le produit ? »'],
  'lieu:guet': [
    'Une grosse bâtisse carrée, avec des barreaux, même aux fenêtres des toilettes. Dedans, un poêle, des hallebardes, et une odeur de bouillon et de chaussettes.',
    'Au mur, trois portraits tout neufs. Ce sont les vôtres, et ils sont très ressemblants. En dessous, en grosses lettres : « RECHERCHÉS. VOL DE CHÈVRE. »',
    'Un sergent lève les yeux de son bol. Il vous regarde. Il regarde le mur. Il vous regarde encore. Et il repose sa cuillère, avec l’air de quelqu’un qui devait finir dans dix minutes.'],
}
