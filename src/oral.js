// Ce que le MJ dit à voix haute, mot pour mot.
// avant : en arrivant sur la scène · apres : une fois l'écran lu, pour lancer les joueurs
// si : [situation, phrase] · suites : pour chaque choix de la scène, la phrase qui suit la réussite, le prix ou l'échec
const DIRE = {
  titre: {
    avant: ['Bienvenue. Ce soir, vous allez jouer trois personnes qui ont fait une très grosse bêtise. Elles ne s’en souviennent pas encore.',
      'La règle est simple. Je décris, vous me dites ce que vous faites. Si c’est risqué, vous lancez deux dés, vous ajoutez votre caractéristique, et on regarde.',
      'Il n’y a pas de mauvaise idée. Vous jouez ensemble, pas les uns contre les autres. Enfin, normalement.'],
    apres: ['Tout le monde a un verre et deux dés ? Alors on y va.'],
    si: [['Quelqu’un n’a jamais joué', 'Imagine un film dont tu écris ton personnage en direct. Tu dis « je fais ça », et je te dis ce qui se passe.'],
      ['« On peut mourir ? »', 'Très bonne question. Garde-la, on y répond dans dix minutes.']] },
  monde: {
    avant: ['Je vous plante le décor. C’est court, promis.'],
    apres: ['Voilà. C’est sale, c’est dangereux, et la bière est bonne. Vous habitez là.'],
    si: [['« C’est qui, Sigmar ? »', 'Le dieu de l’Empire. Imaginez un barbare tellement doué avec un marteau qu’on a fini par lui construire des églises.'],
      ['« Il y a des elfes, des nains ? »', 'Oui, et vous pouvez en jouer un. C’est l’étape suivante.']] },
  heros: {
    avant: ['On crée vos personnages. Choisissez d’abord un métier, celui qui vous fait envie. Ensuite un peuple.',
      'Quatre caractéristiques : Force pour cogner, Adresse pour esquiver et se faufiler, Savoir pour comprendre, Présence pour convaincre.'],
    apres: ['Maintenant, les dés. D’abord la Vocation : on va voir comment votre belle carrière a vraiment commencé.',
      'Chacun son tour : comment tu t’appelles, et à quoi on te reconnaît dans une taverne ?',
      'Regardez votre Lien. Vous deux, racontez-nous : comment c’est arrivé ?',
      'Dernière règle, la plus importante. Vous pouvez aider un ami : il gagne 1 à son jet. Mais si ça rate, vous souffrez aussi.'],
    si: [['La Vocation fait un 1', 'Ah. Il y a eu une petite erreur administrative. Vos anciens collègues vous saluent.'],
      ['Quelqu’un n’aime pas son nouveau métier', 'C’est l’administration impériale. Tu peux faire une réclamation. Une seule.'],
      ['Quelqu’un n’a pas de nom', 'Tu as dix secondes. Après, tu t’appelles Bodo.'],
      ['Un secret gêne un joueur', 'Relance le dé, prends-en un autre. Personne n’a rien vu.']] },
  morgue: {
    avant: ['Fermez les yeux deux secondes. Vraiment. Vous êtes morts.'],
    apres: ['Rouvrez les yeux. Il y a une étiquette attachée à ton orteil. Qu’est-ce qui est écrit dessus ?', 'Et toi ? Et la tienne ?', 'Le jeune homme tremble. Que faites-vous ?'],
    si: [['Ils attaquent Anselm', '« Non ! Je suis novice ! Je ne suis même pas payé ! » Il s’est accroupi derrière un seau.'],
      ['Ils veulent partir tout de suite', 'La porte est ouverte. Il neige dehors, et vous êtes en drap. Vos vêtements sont dans le coffre, derrière lui.'],
      ['« On est des morts-vivants ? »', '« Je… je préfère ne pas remplir ce formulaire », dit le jeune homme.']] },
  anselm: {
    avant: ['Vous avez trois pistes devant vous. Chacun en prend une. Mettez-vous d’accord.'],
    apres: ['Qui se charge de quoi ? Et surtout : comment tu t’y prends ?'],
    si: [['Un joueur propose autre chose', 'Bonne idée. Lance deux dés, on va voir. (Bouton « Jet libre ».)'],
      ['Ils sont méchants avec Anselm', '« D’accord. Très bien. Je note : le défunt est désagréable. »'],
      ['Ils demandent où aller', '« Demandez à Greta, au Griffon Borgne. C’est là que tout le monde finit. Enfin, avant de finir ici. »']],
    suites: [
      { ok: 'La maison Kessel. Ce nom vous dit quelque chose. Mais quoi ?', prix: 'La cloche sonne au-dessus de vos têtes. Vous avez quelques minutes.', ko: 'Il te regarde sécher. « Bon. Au moins, vous n’avez pas fondu. »' },
      { ok: 'Quatorze pintes. À trois. Félicitations. La pièce, elle, a des milliers d’années.', prix: 'La chaussure est à qui, d’après toi ?', ko: 'Tu sautes à cloche-pied, en drap, dans une morgue. Belle image.' },
      { ok: 'Une fois par minute. Touchez votre poignet. Vous aussi. Attendez. Attendez encore.', prix: 'Regardez vos mains. Les vôtres aussi, vous deux.', ko: 'Anselm murmure : « Moi non plus, je ne l’avais pas trouvé. »' }] },
  auberge: {
    avant: ['Vous poussez la porte de l’auberge. Trente personnes vous reconnaissent. Vous n’en reconnaissez aucune.'],
    apres: ['Avant de répondre à Greta : racontez-moi chacun une chose honteuse que votre personnage a faite ici hier soir.', 'Greta attend. Qui lui parle ? Et les deux autres, que font-ils ?'],
    si: [['Ils veulent se battre avec Greta', 'Elle retrousse une manche. Une seule. Toute la salle recule d’un pas. Tu es sûr de toi ?'],
      ['Ils promettent de payer', '« Vous disiez ça aussi hier. Vous l’avez même chanté. »'],
      ['« Elle s’appelle comment, la chèvre ? »', '« Volkmar. Comme le chef du culte de Sigmar. Et elle a meilleur caractère. »'],
      ['Ils ne savent plus où aller', '« Vous êtes partis en chantant vers la maison Kessel. Faux. Vous chantiez faux. »']],
    suites: [
      { ok: 'Un homme en noir, qui paie tout, et qui ne dit pas son nom. Notez-le.', prix: 'Elle te tend une plume. Tu signes quoi, exactement ?', ko: 'Tes pieds pendent. De là-haut, tu vois très bien la salle. Que dis-tu ?' },
      { ok: 'Cinq morceaux de nuit. Il va falloir les remettre dans l’ordre.', prix: 'La tournée est pour toi. Tout le monde trinque à ta santé. Enfin, à ce qu’il en reste.', ko: 'Une heure plus tard, tu connais le nom de son cheval. Et cinq souvenirs, quand même.' },
      { ok: 'Vos trois signatures. Très appliquées, pour des gens ivres. Qu’avez-vous signé ?', prix: 'Tu décolles le papier. Ça fait un bruit. Personne ne demande d’où vient ce bruit.', ko: 'Le rat repart, vexé. Toi, tu gardes le contrat et l’écharde.' }] },
  souvenirs: {
    avant: ['Vos souvenirs reviennent, en morceaux. Le clavier est à vous : chacun regarde les siens, les autres ferment les yeux, sans tricher.'],
    apres: ['Racontez ce que vous avez vu. Avec vos mots, et le droit d’en rajouter.', 'Alors, dans quel ordre ? Qu’est-ce qui s’est passé en premier ?'],
    si: [['Ils partent sur une fausse piste', 'Attendez. Regardez bien vos doigts. À quel moment sont-ils tachés d’encre ?'], ['Un joueur ne dit rien', 'Et toi ? Tu fais une drôle de tête. Tu as vu quoi ?']] },
  kessel: {
    avant: ['Une grande maison, au bout d’une rue vide. Parlez moins fort, on pourrait vous entendre.'],
    apres: ['Autour de vous : des masques, des bijoux, des momies de chats. Et quelque chose qui bouge, au fond. Qui fait quoi ?'],
    si: [['Ils touchent une vitrine', 'Le verre est glacé. De l’autre côté, un chat momifié a tourné la tête. Il regardait par là, avant ?'],
      ['Ils volent quelque chose', 'C’est dans ta poche. C’est tiède. Tu préfères ne pas y penser.'],
      ['Ils parlent au baron', 'Un filet de sable coule de sa bouche. On dirait qu’il essaie de répondre.']],
    suites: [
      { ok: 'Vous avez l’avantage : c’est vous qui frapperez les premiers.', prix: 'Crac. La lumière bleue s’arrête de bouger.', ko: 'Tu as du baron partout. Dans les cheveux, aussi.' },
      { ok: 'Il a séché de l’intérieur, en une seconde. Il n’a pas eu le temps de poser son verre.', prix: 'Tu secoues la main. Le sable revient.', ko: 'Tu fais quoi du nez ? Je note.' },
      { ok: 'Quatre sceaux, un poème gravé. Mais ce sera pour plus tard : on marche derrière vous.', prix: 'La maison entière a tremblé. Et dans le couloir, quelqu’un a répondu.', ko: 'La porte va très bien, merci pour elle.' }] },
  ville: {
    avant: ['Voilà, vous êtes libres. Vous avez jusqu’à l’aube, et une seule question : qui vous a tués ?', 'Ici, il n’y a pas de bon ordre. Chaque endroit vous donnera des pistes, et vous suivrez celles qui vous plaisent. La fin dépend de vous.'],
    apres: ['Alors, on commence par quoi ?'],
    si: [['Ils se séparent', 'Très bien, on fait chacun son tour. Toi, tu vas où ?'], ['Ils ne savent pas quoi faire', 'Vous avez une ardoise de taverne, une adresse, et personne ne vous attend pour dîner. Qu’est-ce qui vous intrigue le plus ?'],
      ['Ils veulent aller ailleurs', 'Bien sûr que ça existe. Décris-moi la porte. (Regarde « Ils vont ailleurs », plus bas.)'], ['Ils veulent juste se poser', 'Vous trouvez un banc, sous un porche. La neige tombe. De quoi parlez-vous ?'], ['Il reste une heure de jeu', 'Au bout de la rue, un homme en noir vous salue, puis s’éloigne sans se presser. Vous le suivez ? (Bouton « Lancer une fin », plus bas.)']] },
  squelettes: {
    avant: ['Trois squelettes en armure sortent des vitrines. Ils ont l’air de très mauvaise humeur. Combat !'],
    apres: ['Chacun joue une fois : tu choisis un ennemi, tu lances deux dés pour toucher, puis un dé pour les dégâts.', 'Une astuce : si vous frappez tous le même, chaque coup fait 2 dégâts de plus que le précédent. Parlez-vous.', 'Quand ce sera leur tour, c’est vous qui lancerez pour esquiver. Moi, je ne lance rien, je regarde.'],
    si: [['Un joueur tente une cascade', 'J’adore. Vas-y, et je te donne 1 de plus. (Bouton +1.)'], ['Ils veulent fuir', 'La porte d’entrée claque toute seule. La maison a l’air de tenir à vous.'],
      ['Ça traîne', 'Une armoire bascule, lentement, et règle le problème. (Bouton « Terminer le combat ».)']] },
  coffre: {
    avant: ['Retour au coffre. Quatre sceaux à presser, dans le bon ordre. Le clavier est à vous, je vous lis ce qui est gravé.'],
    apres: ['Quatre phrases, quatre symboles. Mais il y en a six devant vous. Lesquels sont des pièges ?'],
    si: [['Ils bloquent', 'Prenez une phrase à la fois. La première : quel astre voit-on naître chaque matin ?'], ['Ils tapent dessus', 'Le coffre a vu passer des siècles. Tu viens de te faire mal à la main.'],
      ['Vraiment bloqués', 'Tente un jet de Savoir. Peut-être qu’un vieux cours te revient. (Jet libre, difficulté 7.)']] },
  registre: {
    avant: ['Dans le coffre, le journal du baron. Qui le lit ? Prends une voix de baron, et de plus en plus inquiète.'],
    apres: ['Donc on vous a payé à boire, et on vous a empoisonnés. Ça, c’est réglé. Mais alors, pourquoi êtes-vous debout ?'],
    si: [['« Pourquoi on est revenus ? »', 'Le journal n’en parle pas. Le baron non plus n’avait pas l’air de comprendre.'], ['Ils cherchent le sarcophage', 'Il est à la cave, ouvert et vide. Autour, trois verres, et des traces de pieds. Les vôtres.'], ['« C’est qui, V. ? »', 'Personne ne le sait. Mais quelqu’un marche dans le couloir.']] },
  incendie: {
    avant: ['Vous levez la tête. Il est là, dans l’encadrement de la porte. Il a l’air fatigué.'],
    apres: ['Vous avez trente secondes. Un trouve la sortie, un tient le plafond, un saute le premier. Qui fait quoi ?', 'Celui qui réussit bien aide le suivant. Vite !'],
    si: [['Ils attaquent l’homme en noir', 'Ta main traverse sa manche. Il n’y a que du sable. « Je ne suis pas venu en personne. Je ne suis pas idiot. »'], ['Ils veulent sauver des objets', 'Une seule chose. Tu prends quoi ?'], ['Ils lui demandent son nom', '« Nous avons passé une soirée entière ensemble. Je suis un peu vexé. »']],
    suites: [
      { ok: 'Une fenêtre ! Mais le plafond craque. Quelqu’un, vite !', prix: 'La fenêtre est de l’autre côté du feu. Et le plafond craque !', ko: 'Un autre voit la fenêtre, derrière les livres. Et le plafond craque !' },
      { ok: 'Tu tiens. Tes bras tremblent. Il faut que quelqu’un saute, maintenant.', prix: 'Ça sent le poil brûlé. Sautez !', ko: 'Tu es par terre, la poutre aussi. La voie est libre. Sautez !' },
      { ok: 'Vous êtes un tas, dans la neige. Un tas vivant.', prix: 'Tu as des épines à des endroits dont on ne parlera pas.', ko: 'Tu as creusé un trou à ta forme. Les autres tombent dedans.' }] },
  peniche: {
    avant: ['Le brouillard avale tout. À partir de maintenant, on chuchote. Vous aussi.'],
    apres: ['L’homme en noir est à vingt pas. Il ne vous a pas vus. Qui fait quoi ?'],
    si: [['Ils appellent l’homme en noir', 'Il lève un doigt, sans se retourner. « Une minute. Je compte. »'], ['Ils parlent aux rameurs', 'Le premier ouvre la bouche. Il en sort un petit poisson.'], ['Ils veulent repartir', 'Vous vous retournez. Le quai est déjà loin.']],
    suites: [
      { ok: 'Vous êtes assis entre deux noyés. Lequel de vous a le fou rire ?', prix: 'Elle flotte. Elle vous suit.', ko: 'Tu es trempé, et le noyé qui t’a repêché te tapote le dos.' },
      { ok: 'Le rameur d’à côté te fait un signe de tête. Un collègue.', prix: 'Elle est fendue. Elle a aussi une moule.', ko: 'Tous les visages se tournent vers toi. Lentement.' },
      { ok: 'Une livraison. Royale. Et trois verres. Ça vous rappelle quelque chose ?', prix: 'Ton écriture. Tu ne te souviens pas d’avoir écrit ça.', ko: 'Tu penches la tête. Non. Ça n’aide pas.' }] },
  equipage: {
    avant: ['Les rames tombent. Les noyés se lèvent, et l’eau leur sort des manches. Combat !'],
    apres: ['Chacun joue une fois : tu choisis un ennemi, tu lances deux dés pour toucher, puis un dé pour les dégâts.', 'Une astuce : si vous frappez tous le même, chaque coup fait 2 dégâts de plus que le précédent. Parlez-vous.', 'Quand ce sera leur tour, c’est vous qui lancerez pour esquiver. Moi, je ne lance rien, je regarde.'],
    si: [['Ils jettent un ennemi par-dessus bord', 'Il coule. Puis il remonte par l’autre côté. Il a l’habitude. (Accorde quand même le bonus +1.)'], ['Ils veulent sauter à l’eau', 'L’eau est noire, glacée, et elle bouge dans le mauvais sens.'], ['Ça traîne', 'Une vague balaie le pont. Il en manque un. (Bouton « Terminer le combat ».)']] },
  naufrage: {
    avant: ['L’homme en noir vous regarde enfin. Il a l’air fatigué.'],
    apres: ['Vous coulez. Un bouche le trou, un tient la barre, un lance l’amarre. Qui fait quoi ? Vite !', 'Celui qui réussit bien aide le suivant.'],
    si: [['Ils attaquent l’homme en noir', 'Ta main traverse sa manche. Du sable. « Je ne suis pas venu en personne. Je ne suis pas idiot. »'], ['Ils veulent sauver la caisse', 'Elle pèse le poids d’un cheval. Elle coule comme un cheval.'], ['« Je ne sais pas nager »', 'C’est le moment d’apprendre.']],
    suites: [
      { ok: 'Ça tient ! Mais vous tournez sur vous-mêmes. Quelqu’un à la barre !', prix: 'Tu es assis sur le trou. Ne bouge plus. Quelqu’un à la barre !', ko: 'L’eau est aux genoux. Quelqu’un à la barre, vite !' },
      { ok: 'Le chien se rapproche. L’amarre, maintenant !', prix: 'BAM. Vous avez trouvé la rive. L’amarre, maintenant !', ko: 'Quelqu’un crie « Par là ! » depuis le quai. L’amarre, maintenant !' },
      { ok: 'Vous remontez la corde, un par un. Derrière vous, plus de péniche.', prix: 'Ça tire. Ça brûle. Mais vous sortez.', ko: 'Un tonneau passe. Vous vous accrochez à trois. Il est très patient.' }] },
  fin1b: {
    avant: ['Il fait presque jour. Vous claquez des dents. C’est fini.'],
    apres: ['Laisse un vrai silence, puis : « On s’arrête là. »', 'Et maintenant, la remise des prix.', 'Il y avait quatre fins. Vous avez trouvé celle du fleuve. Alors, pourquoi êtes-vous revenus, à votre avis ?'],
    si: [['« Quoi ? Mais pourquoi ? »', 'Bonne question.'], ['« Et la péniche ? »', 'Au fond. Mais la caisse était déjà vide.'], ['Ils veulent continuer', 'Je sais. C’est exactement pour ça que je m’arrête.']] },
  cercueils: {
    avant: ['Allongez-vous, ou fermez les yeux. Le satin est doux. Quelqu’un a mis un petit coussin.', 'Chut. Il arrive.'],
    apres: ['Il est juste au-dessus de vous. Qui fait quoi, sans bouger les lèvres ?'],
    si: [['Quelqu’un rit', 'Un mort qui rit, ça s’entend. Lance deux dés, Présence, difficulté 8. (Jet libre.)'], ['Ils se lèvent', 'Cinquante personnes crient. Lui, non. Il sort un carnet.'], ['Ils écoutent le discours', '« … et Otto, qui aimait tant les oiseaux. » Personne ici ne s’appelle Otto.']],
    suites: [
      { ok: 'Le prêtre verse une larme. Tu es très beau, en mort.', prix: 'Une dame murmure : « On dirait qu’il pleure. » Oui, madame.', ko: 'L’homme en noir penche la tête. « Tiens », dit-il.' },
      { ok: 'Trois corps, à livrer. Il parle de vous. Comme d’un meuble.', prix: 'Il ne dit rien. Il sourit, un tout petit peu.', ko: 'Vous vous tenez la main. C’est long.' },
      { ok: 'Il ne comprend pas. Retenez ça : il ne comprend pas non plus.', prix: 'Aïe. Interdit de dire aïe.', ko: 'Tu as très envie de chanter avec lui.' }] },
  miroir: {
    avant: ['Il s’accroupit. Vous sentez son haleine. Elle ne sent rien.'],
    apres: ['Une seule décision pour vous trois. À voix basse.'],
    si: [['Ils ne sont pas d’accord', 'Le miroir descend. Trois, deux, un…'], ['Ils ont une autre idée', 'Très bien. Fais-la. (Choisis la réponse la plus proche, il finira par appeler les porteurs.)']],
    suites: [{ ok: 'Personne n’avait pensé aux chaussettes.' }, { ok: 'Vous tenez une manche vide. Et il rit, quelque part.' }, { ok: 'Le buffet est à vous, du coup.' }] },
  porteurs: {
    avant: ['Les porteurs laissent tomber leurs capuches. Ils sont très maigres. Ils sont même très, très maigres. Combat !'],
    apres: ['Chacun joue une fois : tu choisis un ennemi, tu lances deux dés pour toucher, puis un dé pour les dégâts.', 'Une astuce : si vous frappez tous le même, chaque coup fait 2 dégâts de plus que le précédent. Parlez-vous.', 'Quand ce sera leur tour, c’est vous qui lancerez pour esquiver. Moi, je ne lance rien, je regarde.'],
    si: [['Ils se battent avec le mobilier', 'Un couvercle de cercueil ? Le tien ? Parfait. Ajoute 1. (Bouton +1.)'], ['Ils veulent fuir', 'Les portes sont coincées par les couronnes de fleurs. Vous étiez très aimés.'], ['Ça traîne', 'Le grand lustre grince. Puis il ne grince plus. (Bouton « Terminer le combat ».)']] },
  fin1c: {
    avant: ['Il fait presque jour. Vous respirez. C’est fini.'],
    apres: ['Laisse un vrai silence, puis : « On s’arrête là. »', 'Et maintenant, la remise des prix.', 'Il y avait quatre fins. Vous avez trouvé celle des obsèques. Alors, pourquoi êtes-vous revenus, à votre avis ?'],
    si: [['« Quoi ? Mais pourquoi ? »', 'Bonne question.'], ['« On nous enterre pour de vrai ? »', 'Le prêtre a déjà fermé son livre.'], ['Ils veulent continuer', 'Je sais. C’est exactement pour ça que je m’arrête.']] },
  tournee: {
    avant: ['Vous posez vos manteaux. Dehors, il y a un mystère. Ici, il y a de la bière. Levez vos verres.'],
    apres: ['Une cadence, une chanson, une danse. Qui commence ? Celui qui réussit bien chauffe la salle pour le suivant.', 'Et entre deux : si c’était votre dernière soirée, vous diriez quoi aux deux autres ?'],
    si: [['Ils veulent reprendre l’enquête', 'Greta hausse les épaules. « À cette heure-ci ? C’est l’enquête qui va venir à vous. »'], ['Ils invitent Greta à danser', 'Elle accepte. Vous n’avez pas dansé : vous avez été dansé.'], ['Ils chantent pour de vrai', 'Encore ! Un point de Destin pour tout le monde. (Boutons + du Destin.)']],
    suites: [
      { ok: 'Il est très sérieux, pour la main. À qui la chanson ?', prix: 'Ton coude ne plie plus que dans un sens. À qui la chanson ?', ko: 'La bassine était propre, au moins ? À qui la chanson ?' },
      { ok: 'C’est quoi, le refrain ? Chantez-le. Et qui monte sur la table ?', prix: 'Le caillou a le rythme. Qui monte sur la table ?', ko: 'Le chat salue. Qui monte sur la table ?' },
      { ok: 'Dernier verre. La salle se vide, doucement.', prix: 'Greta note quelque chose sur l’ardoise. La salle se vide, doucement.', ko: 'Tu regardes le plafond. Il est joli. La salle se vide, doucement.' }] },
  payeur: {
    avant: ['Plus personne. Juste vous, et lui. Il a mis un dessous de verre.'],
    apres: ['Il vous doit bien ça. Une question chacun, ou un geste. Qui commence ?'],
    si: [['Ils l’attaquent', 'Ton coup traverse du sable. Sa voix continue, sans se presser : « … et donc, je disais. »'], ['« Pourquoi on est revenus ? »', '« Je n’en sais rien », dit-il. Et pour la première fois, il a l’air vexé.'], ['Ils lui demandent son nom', '« Nous avons passé une soirée entière ensemble. Deux, maintenant. Je suis un peu blessé. »'], ['Ils trinquent avec lui', 'Il trinque. Il regarde chacun dans les yeux. Il est très bien élevé.']],
    suites: [
      { ok: 'Signé quoi ? Il ne répondra pas. Ce n’était pas ta question.', prix: 'Il remet ta chope sur le dessous de verre.', ko: 'Et tu es vraiment triste, maintenant.' },
      { ok: 'Il te regarde comme un professeur. Un professeur qui t’a tué.', prix: 'Il sort un petit carnet. Il écrit ton nom.', ko: 'Il pousse son verre vers toi. « Finissez, je vous en prie. »' },
      { ok: 'État neuf. Vous le prenez comment ?', prix: 'Une pièce de cuivre. Il pense que tu l’as méritée.', ko: 'Ta main ressort. Il y a du sable jusqu’au coude.' }] },
  fin1d: {
    avant: ['Il fait presque jour. Le feu est presque éteint. Vous êtes bien.'],
    apres: ['Laisse un vrai silence, puis, tout bas : « On s’arrête là. »', 'Et maintenant, la remise des prix.', 'Il y avait quatre fins. Vous avez trouvé celle de la taverne. Alors, pourquoi êtes-vous revenus, à votre avis ?'],
    si: [['« Quoi ? Mais pourquoi ? »', 'Bonne question.'], ['« C’était la bière ? »', 'Non. Greta serait très vexée.'], ['Ils veulent continuer', 'Je sais. C’est exactement pour ça que je m’arrête.']] },
  fin1: {
    avant: ['Il fait presque jour. Vous respirez. C’est fini.'],
    apres: ['Laisse un vrai silence, puis : « On s’arrête là. »', 'Et maintenant, la remise des prix.', 'Il y avait quatre fins. Vous avez trouvé celle du feu. Alors, pourquoi êtes-vous revenus, à votre avis ?'],
    si: [['« Quoi ? Mais pourquoi ? »', 'Bonne question.'], ['« On est morts pour de vrai ? »', 'Votre cœur s’est arrêté. Encore.'], ['Ils veulent continuer', 'Je sais. C’est exactement pour ça que je m’arrête.']] },
  reveil: {
    avant: ['Avant de reprendre : qui me raconte la dernière fois ? Et vos théories, elles ont changé ?', 'Bien. Fermez les yeux. Vous connaissez la procédure.'],
    apres: ['Rouvrez les yeux. Tout le monde vous regarde. Vous êtes en robe. Que faites-vous ?'],
    si: [['Ils se rendorment', 'Un enfant te pince le bras. « Il est chaud, le saint ! »'], ['« On est où ? »', 'Au soleil, à l’accent et au fromage : en Bretonnie. À trois semaines de route de votre morgue.'], ['Ils regardent leur paume', 'Le soleil est toujours là. Mais il n’a plus que deux rayons.']] },
  chapelle: {
    avant: ['On vous a exposés. Il y a une pancarte. Et des horaires.'],
    apres: ['Trois pistes : la foule, Anselm, et votre propre cercueil. Qui fait quoi ?'],
    si: [['Ils avouent ne pas être des saints', '« Quelle humilité ! » La foule pleure deux fois plus fort.'], ['On leur demande un miracle', 'Un fermier te tend un navet. « Faites-en deux. »'], ['Ils veulent partir', 'La foule s’écarte avec respect. Puis elle vous suit. Partout.']],
    suites: [
      { ok: 'Dis-nous ta bénédiction. Les mots exacts, ils vont les broder.', prix: 'Ils t’ont déjà amené un âne. « Il boite, mon saint. »', ko: 'Trente vaches font la queue. Littéralement.' },
      { ok: 'Un homme en noir, encore. Il vous tue, puis il vous vend. Quel sens du commerce.', prix: '« Trente couronnes. Je les ai données au temple. Presque toutes. »', ko: '« Vous êtes vivants ! Enfin… Vous êtes debout ! »' },
      { ok: '« État neuf. » C’est plutôt flatteur. Et une crypte, juste sous vos pieds.', prix: 'Tu as un doigt qui saigne. Un peu. Très lentement.', ko: 'On entend, de l’extérieur : « IL EST RETOURNÉ SE REPOSER ! »' }] },
  village: {
    avant: ['Vous êtes libres, et célèbres. Un village, un mystère, et toute la soirée.', 'Question du jour : pourquoi est-ce que plus rien ne meurt, ici ?'],
    apres: ['Où est-ce que vous voulez aller ?'],
    si: [['Ils se séparent', 'Parfait. Toi, tu vas où ? Les autres, patience, je reviens.'], ['« C’est quoi, la Bretonnie ? »', 'Des chevaliers magnifiques, une fée dans un lac, et des paysans qui paient pour tout ça.'], ['Ils veulent aller ailleurs', 'Bien sûr. Décris-moi l’endroit. (Regarde « Ils vont ailleurs », plus bas.)'],
      ['Ils veulent souffler', 'Il y a un vieux banc, au soleil. Une dame vous apporte du cidre. Qu’est-ce que vous vous dites ?'], ['Ils soupçonnent leur marque', 'Tu la regardes. Elle bat. Une fois par minute.'], ['Il reste 50 minutes', 'Anselm accourt. « Une charrette noire vient d’arriver derrière la chapelle. »']] },
  chevalier: {
    avant: ['Le château est immense, et vide. Il ne reste qu’un serviteur. Il porte un plateau. Sur le plateau, il y a une tête.'],
    apres: ['La tête vous détaille. Le corps vous tend la main. Vous répondez à qui ?'],
    si: [['Ils parlent au corps', '« ICI ! » crie la tête. « Mes yeux sont ICI ! »'], ['Ils rient', 'Le corps rit aussi. Sans bruit, avec les épaules. La tête est outrée.'], ['Ils demandent la clé', '« La clé de la crypte ? Autour de mon cou. » Un silence. « Cherchez. »'], ['Ils lui proposent de recoller sa tête', '« On a essayé. À l’envers. J’ai vécu une très mauvaise semaine. »']],
    suites: [
      { ok: '« Racontez-moi votre mort. En détail. Je suis jaloux. »', prix: 'Au neuvième duel, le corps s’est assis. La tête, elle, continue.', ko: '« C’est la quatorzième fois qu’on me la fait. »' },
      { ok: 'Le même froid. Le vôtre. Pose la main sur ta poitrine, pour voir.', prix: '« À vos souhaits. » Un temps. « Essuyez, je vous prie. »', ko: 'Il vise très bien, pour quelqu’un qui n’a pas la tête à ça.' },
      { ok: 'La tête applaudit. Enfin, elle demande au corps de le faire.', prix: '« Demain, même heure ? »', ko: '« Relevez-vous, je vous en prie. Je déteste gagner. »' }] },
  cimetiere: {
    avant: ['Le sol frappe. Trois coups, un silence, trois coups. Comme un voisin qui proteste.'],
    apres: ['Trois morts sortent de terre, en chemise de nuit. Ils sont furieux, et c’est à vous qu’ils en veulent. Combat !'],
    si: [['Ils veulent discuter', '« Discuter ? Je discute depuis TROIS SEMAINES avec mon voisin de tombe ! »'], ['Ils proposent une berceuse', 'Lance deux dés, Présence, difficulté 9. Et chante. Pour de vrai. (Si c’est réussi : « Terminer le combat ».)'], ['Ils s’excusent', '« Ah. Ben ça, c’est la première fois. » Il baisse sa pelle. Un peu.']] },
  dame: {
    avant: ['L’eau du lavoir se lève toute seule. Elle a un visage, et elle a l’air agacée.', 'À partir de maintenant, interdit de parler. Pas un mot, pas un son.'],
    apres: ['Montrez d’abord le numéro avec vos doigts, puis mimez. C’est parti. Chut.'],
    si: [['Quelqu’un parle', 'Une gifle d’eau froide. Tu perds 1 Blessure. (Bouton −.)'], ['Ils n’y arrivent pas', 'Bon. Elle autorise les bruits d’animaux.'], ['« C’est quoi, ces symboles ? »', 'Personne, ici, n’en a jamais vu de pareils. Gardez ça dans un coin.']] },
  crypte: {
    avant: ['La clé tourne. Un escalier, et un noir complet. Presque complet.', 'Cette énigme est à vous. Venez tous les trois devant le clavier.'],
    apres: ['La lumière doit traverser les trois gemmes, puis toucher la porte. Chacun ses miroirs, alors parlez-vous.'],
    si: [['Ils bloquent', 'Suivez le rayon avec le doigt, depuis la gauche. Où est-ce qu’il se perd ?'], ['Un seul joueur commande', 'Chacun ne touche qu’à ses miroirs. Tu peux demander. Poliment.']] },
  scorpion: {
    avant: ['Le reliquaire se déplie. Une patte. Deux. Huit. Et un dard. Il n’y a pas de scorpions en Bretonnie.'],
    apres: ['Il attaque deux fois par tour. Battez-vous intelligemment : concentrez vos coups.', 'Chacun peut s’interposer une fois pour prendre un coup à la place d’un ami.'],
    si: [['Un joueur veut grimper dessus', 'Tu es fou. Lance deux dés, Adresse, difficulté 9. Si ça passe, ta prochaine attaque touche.'], ['Ils veulent fuir', 'La porte s’est refermée. Il y a du sable sous le seuil.'], ['Ils souffrent trop', 'Il recule, il hésite, et il s’enfonce dans le sol. (Bouton « Terminer le combat ».)']] },
  coeur: {
    avant: ['Plus un bruit. Approchez. Doucement.'],
    apres: ['Il y a un cœur, et il bat comme le vôtre. Mais personne ne vous dira pourquoi. Pas ce soir.'],
    si: [['Ils veulent le prendre', 'Tu tends la main. Ta paume te brûle. Et derrière toi, quelqu’un toussote.'], ['Ils attaquent l’homme en noir', 'Ton arme traverse du sable. « Toujours pas », dit-il.'], ['« C’est mon cœur ? »', 'Non. Le tien est bien là. Il bat juste… avec lui.']] },
  poursuite: {
    avant: ['Il s’enfuit avec le cœur. Et avec Anselm. Courez !'],
    apres: ['Un trouve une monture, un trouve un raccourci, un saute sur la charrette. Qui fait quoi ? Vite !'],
    si: [['Ils veulent tirer sur les chevaux', 'Ils n’ont plus de peau. Je ne suis pas sûr que ça les dérange.'], ['Ils appellent Volkmar', 'Bêêê ! Une forme blanche saute la haie. Elle a amené des amis.'], ['Ils remarquent le silence', 'Derrière vous, la poule sans tête s’est enfin couchée.']],
    suites: [
      { ok: 'Décris-nous ta monture. Et son regard. Qui guide, maintenant ?', prix: 'Il soupire à chaque pas. Qui guide, maintenant ?', ko: 'Les autres ont trouvé un âne. Toi, tu cours. Qui guide, maintenant ?' },
      { ok: 'Tu vois Anselm. Il te fait coucou. Sautez !', prix: 'Le paysan crie encore, au loin. Sautez !', ko: 'Tu as un canard sur la tête. Sautez quand même !' },
      { ok: 'Dans ta main, des papiers. Et un silence énorme.', prix: 'Tu roules dans le fossé, les papiers contre toi.', ko: 'Elle t’est tombée sur la figure. Mais tu l’as.' }] },
  fin2: {
    avant: ['Plus un bruit dans la campagne. Le cœur est loin, maintenant.'],
    apres: ['C’est ta signature. C’est toi qui l’as vendu. Et tu ne t’en souviens pas.', 'Laisse un silence, puis : « On s’arrête là. »', 'La remise des prix, deuxième édition. Et vos nouvelles théories ?'],
    si: [['Ils protestent', 'C’est ton écriture. Tu as même fait un petit dessin à côté.'], ['« Le cœur de qui ? »', 'Le contrat ne le dit pas. Il y a juste une tache, en forme de soleil.'], ['« On meurt parce que le cœur s’en va ? »', 'Je ne dis rien. Mais je souris un peu.']] },
  khemri: {
    avant: ['Dernière soirée. Racontez-moi les deux premières. Et dites-moi, selon vous, qui vous êtes.', 'Vous connaissez la procédure. Fermez les yeux.'],
    apres: ['Oui. C’est bien Volkmar. Elle a un casque.', 'Dix mille morts vous regardent, et ils s’écartent. Vous avancez ?'],
    si: [['Ils veulent récupérer la chèvre', 'Un lancier fait non de la tête. Apparemment, elle est capitaine.'], ['Ils veulent fuir', 'Dix mille squelettes font un pas. Un seul. En même temps.'], ['« Qui a sculpté nos visages ? »', 'La pierre a des milliers d’années. Elle te ressemble. Même le nez.'], ['Ils saluent la foule', 'Au troisième rang, un squelette lève la main. Son voisin la lui rabaisse.']] },
  settra: {
    avant: ['Vous êtes devant Settra, premier Roi des Rois. Il est mort depuis des millénaires, et il n’est toujours pas d’accord.'],
    apres: ['Il attend. Parlez-lui, pour de vrai : je suis Settra. Qu’est-ce que vous me dites ?'],
    si: [['Un joueur dit « servir »', '« SETTRA NE SERT PAS. SETTRA RÈGNE. »'], ['Ils utilisent le conseil de Yasmina', 'Il marque un temps. « QUELQU’UN VOUS A BIEN ÉLEVÉS. » (Bouton +1, deux fois, avant le jet.)'],
      ['Ils demandent de l’aide', '« SETTRA N’AIDE PAS. SETTRA AUTORISE. »'], ['Ils plaisantent', 'Silence. Dix mille crânes se tournent vers toi. « … CONTINUEZ. »'], ['« Quelle reine ? »', '« ELLE N’A PLUS DE NOM. C’EST TOUT LE PROBLÈME. »'], ['Ils parlent de la chèvre', '« LA CAPITAINE A TOUTE NOTRE CONFIANCE. »']],
    suites: [
      { ok: 'Donne-m’en un. Un seul titre. Le plus long que tu trouves.', prix: '« VOTRE NOM EST NOTÉ. » Personne ne te dit dans quelle liste.', ko: '« RELEVEZ-VOUS. RECOMMENCEZ. EN MIEUX. »' },
      { ok: 'Voleurs, morts, gardes. Dans cet ordre. Ça commence à venir ?', prix: 'Même la chèvre a l’air au courant.', ko: '« NE POSEZ PLUS DE QUESTIONS. SURTOUT LES BONNES. »' },
      { ok: 'Dans la foule, quelqu’un applaudit. Avec des os, ça s’entend.', prix: 'Il a cligné. Enfin, il l’aurait fait, avec des paupières.', ko: 'Un garde te remet debout et te tapote l’épaule. Il a l’air de connaître.' }] },
  verite: {
    avant: ['Cette fois, vous allez vous souvenir de tout. Chacun a des morceaux. Regardez les vôtres, sans rien dire.'],
    apres: ['Racontez-vous ce que vous avez vu. Puis remettez cette nuit-là dans l’ordre.', 'Quand c’est trouvé : « Alors. Dites-le-moi. Pourquoi êtes-vous revenus ? »'],
    si: [['Ils ne font pas le lien', 'Une coupe, une reine, un serment. Et vous, debout, à la morgue. Qui vous a appelés ?'], ['Ils s’en veulent', '« VOUS POUVEZ », dit Settra.'], ['« Et Krohl ne le savait pas ? »', 'Il voulait juste faire des économies sur trois voleurs.']] },
  reine: {
    avant: ['Vous connaissez sa voix. C’est elle que vous entendez, chaque fois, juste avant d’ouvrir les yeux.'],
    apres: ['Chacun peut lui poser une question. Une seule. Elle répondra franchement.', 'Retenez deux choses : trouver son nom, reprendre son cœur.'],
    si: [['Ils s’excusent', 'Elle vous regarde longtemps. « Vous chantiez. En me volant. C’était presque gai. »'], ['« Tu vas nous tuer ? »', '« Je n’ai fait que vous relever. Trois fois. Vous êtes épuisants. »'], ['« Qui était Nagash pour toi ? »', '« Quelqu’un à qui personne n’avait jamais dit non. »'],
      ['« Tu veux quoi, une fois ton cœur repris ? »', '« Que ce soit à vous de choisir. Moi, on ne m’a jamais demandé. »'], ['« Et si on refuse ? »', '« Alors il fera jour, et vous ne le verrez pas. »']] },
  pyramide: {
    avant: ['Vous y êtes. Parlez doucement. Les murs écoutent, et certains répondent.'],
    apres: ['Plusieurs passages devant vous. Lequel vous attire ?', 'Ce soir, ne gardez rien pour plus tard : il n’y a pas de plus tard.'],
    si: [['Ils montent directement', 'La porte du sommet demande : « QUEL NOM ? » Et vous ne l’avez pas.'], ['Ils appellent Anselm', '« Je vais bien ! » Un temps. « Enfin, non ! Mais ne courez pas, ça glisse ! »'], ['Ils veulent se reposer', 'La salle des esclaves est silencieuse. On vous y laissera tranquilles un moment.'], ['Il reste une heure', 'La pyramide tremble. En haut, Krohl a commencé à réciter.']] },
  echoppe: {
    avant: ['Greta vous fait signe de la suivre. Elle regarde derrière elle, puis pousse un tonneau.'],
    apres: ['Une seule bourse pour vous trois. Décidez ensemble : de quoi avez-vous vraiment besoin ?', 'L’un de vous peut marchander. Une seule fois. Si ça rate, elle augmente ses prix.'],
    si: [['Ils demandent d’où ça vient', '« Le propriétaire ? Mort. Mais pas à cause de l’objet. Pas directement. »'], ['Ils veulent voler', 'Greta ne lève même pas les yeux. « Repose. »'], ['Ils n’en finissent pas', '« Je ferme dans deux minutes. Après, c’est le balai. »']] },
  yasmina: {
    avant: ['Une roulotte, au bord du chemin. Et une odeur de thé à la menthe, qui n’a rien à faire ici.'],
    apres: ['Je relis la devinette. Écoutez bien.', 'Alors ? Qu’est-ce que vous lui répondez ?'],
    si: [['Mauvaise réponse', '« Joli. Mais non. » Elle ressert du thé.'], ['Réponse voisine : la nuit, le noir, les ténèbres', 'Elle penche la tête. « Oui. C’est un de ses noms. » (Bouton « Résoudre ».)'],
      ['Ils la questionnent sur son ombre', '« Je l’ai vendue. Un bon prix. »'], ['Ils veulent un autre renseignement', '« Une réponse contre un souvenir. Racontez-m’en un vrai, de votre personnage. »'], ['« D’où tu viens ? »', '« Du sud. Vous y passerez. Tout le monde y passe. »']] },
  bazar: {
    avant: ['Elle déroule un tapis. Vous êtes sûrs qu’il était vide. Il ne l’est plus.'],
    apres: ['Dépensez, mais réfléchissez en équipe : qui prend les coups ? Qui soigne ?', 'On peut marchander une fois. Qui s’y risque ?'],
    si: [['Ils n’ont plus d’argent', '« Dix couronnes contre un souvenir. Un vrai. » (Bouton +5, deux fois.)'], ['Ils hésitent trop', 'Le vent se lève. Elle commence à rouler le tapis.'], ['Ils demandent si elle est morte', 'Elle regarde sa tasse. « Quelle drôle de question. »']] },
  couloir: {
    avant: ['Le tunnel respire. À chaque souffle, des lames sortent des murs. Vous ne passerez pas seuls.'],
    apres: ['Un bloque la pierre, un court jusqu’au levier, un calme les morts. Qui prend quoi ?', 'Toi qui bloques : combien de temps peux-tu tenir ? Et vous deux, ça vous rassure ?'],
    si: [['Idée folle avec un objet', 'Montre-moi. Si ça tient debout, tu as 1 de plus. (Bouton +1.)'], ['Ils sacrifient le poulet', 'Le poulet traverse. Sans une égratignure. Il vous attend de l’autre côté.'], ['Ils paniquent', 'La reine murmure : « Je peux les retenir. Le temps d’un souffle. Allez. »']],
    suites: [
      { ok: 'Tes genoux tremblent, mais ça tient. Cours, toi ! Cours !', prix: 'Ton arme plie. Il reste trois secondes. Cours !', ko: 'Ça te plie en deux. Mais les autres ont vu l’ouverture. Cours !' },
      { ok: 'Le levier descend. Les lames ralentissent. Mais les murs, eux, parlent.', prix: 'Ton manteau reste dans le mur. C’était un bon manteau. Et maintenant, les murs parlent.', ko: 'Tu passes quand même, moins entier qu’avant. Et maintenant, les murs parlent.' },
      { ok: 'Retenez bien cette phrase : « Un seul des quatre dit vrai. »', prix: 'Un souffle, juste avant la sortie : « Un seul des quatre dit vrai. » Retenez-la.', ko: 'Dans le vacarme, une phrase surnage : « Un seul des quatre dit vrai. » Retenez-la.' }] },
  jarres: {
    avant: ['Quatre jarres. Le nom de la reine est dans l’une d’elles. Et elles bavardent.'],
    apres: ['Une seule dit la vérité. Les trois autres mentent. Voilà du papier, et le clavier. Où est le nom ?'],
    si: [['Ils veulent toutes les casser', 'Tu peux. Mais chaque mauvaise jarre vous fera mal à tous les trois.'], ['Ils bloquent', 'Essayez une hypothèse : « le nom est chez le Faucon ». Maintenant, comptez combien disent vrai.'], ['Ils interrogent une jarre', '« Je suis une jarre. Que voulez-vous que je vous dise ? »']] },
  pesee: {
    avant: ['Plus de blagues, un instant. Chacun va passer devant cette balance, seul.'],
    apres: ['Tu as un secret, il est sur ta fiche. Trois possibilités : l’avouer, mentir, ou te taire. Que fais-tu ?', 'S’il avoue : « Dis-le-leur. Avec tes mots. »'],
    si: [['Un joueur est mal à l’aise', 'Tu peux te taire. C’est un vrai choix, et personne ne te jugera.'], ['Le secret fait rire tout le monde', 'La balance, elle, ne rit pas. Alors, c’est vrai ?'], ['Un aveu touche un autre joueur', 'Tu viens d’apprendre ça. Tu lui réponds quoi ?']],
    suites: [
      { ok: 'Vous deux, vous venez d’entendre ça. Quelqu’un veut dire quelque chose ?' },
      { ok: 'La balance t’a cru. Et tes amis, eux, ils te croient ?', prix: 'Elle t’a presque cru. Regarde ton ombre : il en manque un bout.', ko: 'Elle savait. Elle savait avant même que tu ouvres la bouche.' },
      { ok: 'Tu ne dis rien. Ça fait mal, mais ton secret reste à toi.' }] },
  momies: {
    avant: ['Deux silhouettes sortent du mur, couvertes de bandelettes. L’une d’elles tient encore son équerre.'],
    apres: ['Ce sont les architectes de la pyramide, emmurés avec leur œuvre. Ils sont désolés. Ils frappent quand même. Combat !'],
    si: [['Ils veulent les convaincre', '« On aimerait beaucoup. Mais c’est dans le contrat. »'], ['Un bel aveu à la pesée', 'L’un des deux te reconnaît, s’incline, et baisse son arme un instant. (Son prochain tour est perdu.)'], ['Il est tard', 'Ils vous regardent passer. « On ne vous a pas vus. De toute façon, on n’a plus d’yeux. » (Touche →.)']] },
  derniere: {
    avant: ['Vous connaissez cette odeur. Thé à la menthe.'],
    apres: ['Dernier arrêt. Après, l’or ne vous servira plus à rien. Dépensez tout.', 'Échangez aussi vos objets. Qui en aura le plus besoin, là-haut ?'],
    si: [['« Comment tu es arrivée ici ? »', '« À pied. »'], ['Ils veulent qu’elle les aide', '« Je vends. C’est déjà beaucoup. » Elle remplit quand même vos verres.'], ['Ils la remercient', 'Pour la première fois, elle ne sourit pas. « Revenez. Ça me changerait. »']] },
  offre: {
    avant: ['Une voix, douce, juste derrière votre oreille. Celle de Krohl.'],
    apres: ['Vous avez une minute pour en parler. Ensuite, plus un mot.', 'Fermez les yeux. Tous. Main ouverte, tu trahis. Poing fermé, tu restes. Un… deux… trois.', 'Refermez vos mains. Vous pouvez ouvrir les yeux.'],
    si: [['Ils rient', 'Attends que ça retombe, puis plus bas : « Fermez les yeux. »'], ['Quelqu’un triche et regarde', 'On recommence. Et cette fois, Krohl vous regarde aussi.'], ['« C’était qui ? »', 'Je ne dirai rien. Même après la partie.']],
    suites: [{ ok: 'Il comptait là-dessus. C’était son meilleur plan. Vous venez de le vexer.' }, { ok: 'L’un de vous sait. Les deux autres se demandent. On continue ?' }, { ok: 'Regardez-vous bien. Vous allez devoir vous battre ensemble dans cinq minutes.' }] },
  rituel: {
    avant: ['Le sommet. Le ciel est vert. Et Anselm est là, vivant.'],
    apres: ['C’est maintenant ou jamais. Trois choses à tenter avant que Krohl ne finisse sa phrase. Qui fait quoi ?'],
    si: [['Ils attaquent tout de suite', 'Vous pouvez. Mais chaque chose que vous réussissez ici l’affaiblit pour la suite.'], ['Ils parlent à Krohl', '« Vous croyez que je suis le méchant ? Je suis le seul ici à avoir un projet. »'], ['Ils n’ont pas le nom de la reine', 'Vous l’avez entendu, dans la jarre. Néféret. Il est temps de le crier.']],
    suites: [
      { ok: '« PARDON ! » crie Anselm, par réflexe. Krohl hurle. C’était la bonne main.', prix: 'Anselm court se cacher derrière toi. Krohl ferme son livre.', ko: '« Ça brûle, oui. J’aurais dû vous prévenir. Pardon. »' },
      { ok: 'Regardez-le. Il a peur. Ça ne lui était pas arrivé depuis longtemps.', prix: 'Une seconde de doute. Profitez-en.', ko: '« Vous avez signé sans lire, et vous me parlez de promesses ? »' },
      { ok: 'Elle est là. Avec vous. Elle a entendu son nom.', prix: 'Quelque part dans le feu, quelqu’un se retourne.', ko: 'Le nom se perd. Mais elle, elle l’a entendu.' }] },
  boss: {
    avant: ['Krohl se retourne enfin. Vous avez signé son contrat, bu à ses frais et gâché sa soirée. Combat final !'],
    apres: ['Dépensez tout : Destin, bombes, talents. Et parlez-vous. Qui attire les coups ? Qui frappe ?'],
    si: [['Krohl passe sous la moitié', 'Derrière lui, une ombre à la couronne immense tourne la tête vers vous. Elle ne fait que regarder.'], ['Anselm est libre et quelqu’un va mal', '« J’ai appris ça sur des morts. Normalement, c’est pareil. » Tu récupères 3 Blessures. (Bouton +.)'],
      ['Tout le monde est à terre', 'Silence. Puis une main d’or se pose sur votre épaule. « Debout, ma garde. » Chacun récupère 5 Blessures. (Bouton +, une seule fois.)'], ['Ils veulent négocier', '« Trop tard. Il fallait lire les petites lignes. »'], ['Une action spectaculaire', 'Ça, ça mérite 1 de plus. (Bouton +1.)']] },
  choix: {
    avant: ['Plus un bruit. Le cœur est dans vos mains. Il bat.'],
    apres: ['Trois possibilités. Aucune n’est la bonne. Vous avez trois minutes, parlez-en.', 'Et ton personnage, il voudrait quoi ?', 'On vote. Fermez les yeux. Qui veut le rendre ? Qui veut le garder ? Qui veut le briser ?'],
    si: [['Ils demandent à la reine', '« On m’a toujours dit ce que je devais vouloir. Je ne vous ferai pas ça. »'], ['Ils ne sont pas d’accord', 'Le cœur bat dans une seule paire de mains. Qui le tient ? Alors c’est toi qui décides.'], ['Un joueur veut le garder pour lui', 'Regarde tes amis. Tu le leur dis comment ?']],
    suites: [{ ok: 'Laisse un vrai silence, puis : « Elle est partie. Et vous, vous êtes là. »' }, { ok: 'Laisse un vrai silence, puis : « Lequel de vous le porte ? »' }, { ok: 'Laisse un vrai silence, puis : « C’est fini. Vraiment fini. »' }] },
  epilogue: {
    avant: ['Trois semaines plus tard. Même taverne, même table.'],
    apres: ['Dernier jet de la partie. Chacun lance un dé et me raconte : que devient ton personnage ?', 'Et la chèvre ? Qu’est-ce qu’elle devient, la chèvre ?'],
    si: [['Le dé fait 1 ou 2', 'Ça s’est mal passé. Mais raconte-le comme une bonne histoire de taverne.'], ['Le dé fait 5 ou 6', 'Pour une fois, tout a marché. Qu’est-ce que tu fais de toute cette chance ?'], ['Le cœur a été gardé', 'Toi, tu n’as pas touché à ta bière. Tu n’as plus soif. Tu n’auras plus jamais soif.']] },
  fin3: {
    avant: ['Et voilà.'], apres: ['Dernière remise des prix.', 'Merci d’avoir joué. Vous avez été formidables. Et vraiment, vraiment pas discrets.'],
    si: [['« On refait quand ? »', 'Nagash vous a vus. Il n’oublie jamais un visage.']] },
}

// Selon la fin de la première nuit, à relire en ouvrant la deuxième
const RAPPEL = {
  1: 'La maison Kessel a brûlé. Vous êtes morts dans la neige, à l’aube, avec des sourcils en moins.',
  2: 'La péniche noire a coulé. Vous êtes morts sur la berge, à l’aube, trempés.',
  3: 'Vous vous êtes battus à votre propre enterrement. Vous êtes morts à l’aube, dans vos cercueils. Le prêtre a apprécié.',
  4: 'Vous avez bu avec votre assassin. Vous êtes morts à l’aube, la tête sur la table, sous une couverture.',
}

// Valable partout
const DIRE_PARTOUT = [
  ['Personne ne parle', '{x}, tu regardes autour de toi. Qu’est-ce que tu remarques en premier ?'],
  ['Tout le monde parle en même temps', 'Stop. Une seconde. On fait le tour : toi d’abord.'],
  ['Une idée absurde mais drôle', 'D’accord. Lance les dés.'],
  ['Une idée impossible', 'Ça, non. Mais tu pourrais faire quelque chose de proche. Quoi ?'],
  ['Une question dont tu ignores la réponse', 'Ton personnage n’en sait rien. Et toi, tu en penses quoi ?'],
  ['Ils se disputent', 'Vous avez dix secondes. Après, le monde décide à votre place.'],
  ['Tu es perdu', 'On fait une pause de cinq minutes. Resservez-vous.'],
]

// Phrases pour chaque issue de dés ; {n} : héros qui lance, {e} : ennemi, {x} : chiffre
const DIRE_JET = {
  test: { ok: ['Bien joué. Raconte-nous comment tu as fait.', 'Ça passe. À quoi ça ressemble ?'], prix: ['Ça marche, mais il y a un prix.', 'Oui, mais…'], ko: ['Raté. Et ce n’est pas sans conséquence.', 'Non. Vraiment pas.'] },
  atk: { ok: ['Touché ! Un dé pour les dégâts.', 'Ça touche ! Lance un dé.'], crit: ['Double six ! Dégâts doublés. Lance un dé, et décris-moi ça.'],
    ko: ['Ça passe à côté. {e} a presque l’air déçu.', 'Dans le vide. Avec beaucoup de style, cela dit.', 'Raté. {e} te regarde. Tu regardes {e}. C’est gênant.'], fumble: ['Double un. Oh non. Qu’est-ce que tu as touché, à la place ?'] },
  dmg: { ok: ['{x} dégâts. {e} vacille, mais tient encore.', '{x} dégâts ! Ça fait mal. Au suivant.'], mort: ['{x} dégâts. C’est le coup de grâce ! Raconte-nous comment ça se termine.', '{x} dégâts, et c’est fini pour {e}. À quoi ça ressemble ?'], tous: ['{x} dégâts à chacun ! Tout le monde en prend pour son grade.'] },
  def: { ok: ['Esquivé ! Comment tu t’en sors ?', 'Ça siffle à ton oreille. Rien. Tu respires.'], crit: ['Double six ! Tu esquives sans même regarder.'], ko: ['Touché. Tu perds {x} Blessures. Où est-ce que ça frappe ?', 'Ça passe. {x} Blessures. Serre les dents.'], fumble: ['Double un. Tu as esquivé dans la mauvaise direction. {x} Blessures.'], chute: ['{x} Blessures. {n} s’écroule. Un point de Destin peut te relever. Les autres, vous avez vu ?'] },
  lot: { voc: 'Un dé pour ta Vocation. On va voir comment ta carrière a vraiment commencé.', hp: 'Un dé pour tes Blessures : c’est ce que tu peux encaisser.', sec: 'Un dé pour ton secret. Tes amis le voient, mais leurs personnages ne le savent pas.', obj: 'Un dé pour ce que tu as dans la poche.', lien: 'Un dé pour ton Lien avec {v}.' },
}

// Phrase du moment : dépend du jet en cours, du combat, de l'énigme. Rend [[consigne, phrase], …]
const maintenant = () => {
  const sc = scene(), d = DIRE[sc.id], r = S.roll, out = [], au = (l, n = 0) => l[n % l.length]
  const suite = (k, v) => { const p = sc.opts?.[k]?.puis || d.suites?.[k]; return p?.[v] || p?.ok }
  const dit = (q, t, m = {}) => t && out.push([q, t.replace(/\{(\w)\}/g, (_, c) => m[c] ?? '')])
  if (r) {
    const h = S.heroes[r.hero], n = nom(h), e = r.foe != null ? fight().foes[r.foe] : null
    if (!r.res) {
      if (r.kind === 'lot') { dit(`À ${n}`, DIRE_JET.lot[r.field], { v: nom(S.heroes[(r.hero + 1) % 3]) }); return out }
      if (r.kind === 'dmg') { dit(`À ${n}`, r.all ? 'Tout brûle ! Lance un dé pour les dégâts.' : 'Lance un dé pour les dégâts.'); return out }
      const x = r.diff - bonus(r), faut = x <= 3 ? 'Tout passe, sauf un double un.' : x >= 12 ? 'Il te faut un double six. Bonne chance.' : `Il te faut ${x} ou plus sur les dés.`
      if (r.kind === 'atk') dit(`À ${n}`, `Tu frappes : ${e.n}. Décris ton coup, puis lance deux dés. ${faut}`)
      else if (r.kind === 'def') { dit(`À ${n}`, `${e.n} t’attaque ! Lance deux dés pour esquiver. ${faut}`)
        if (r.pour == null && !r.dice.length && allies(r).some(i => !fight().garde.includes(i))) dit('Aux autres', 'Quelqu’un s’interpose ? C’est une seule fois par combat.') }
      else { dit(`À ${n}`, `${r.label}. Comment tu t’y prends ? Lance deux dés. ${faut}`); if (!r.aide?.length && allies(r).length) dit('Aux autres', 'Quelqu’un aide ? Dites comment. C’est 1 de plus, mais si ça rate, vous perdez 1 Blessure.') }
      return out
    }
    const v = r.res.v, m = r.res.mot || r.res.sum || 0
    if (r.kind === 'test') {
      const o = r.opt != null && SCENES.find(s => s.id === r.sc).opts[r.opt]
      if (r.res.crit) dit('Double six', 'Double six ! Tout le monde a vu ça ?'); else if (r.res.fumble) dit('Double un', 'Double un… Je suis désolé. Enfin, pas tant que ça.')
      if (r.deal) dit(WORD[v], { ok: 'Marché conclu. Tout baisse de 5 couronnes.', prix: 'Elle soupire. 2 couronnes de moins, et c’est un cadeau.', ko: 'Mauvaise idée. Elle vient d’augmenter tous ses prix de 2 couronnes.' }[v])
      else if (!o) dit(WORD[v], au(DIRE_JET.test[v], m))
      if (o) { dit(`${WORD[v]}, lis`, o[v] || o.ok); if (v === 'ko' && o.dmg) dit(`À ${n}`, `Tu perds ${o.dmg} Blessure${o.dmg > 1 ? 's' : ''}.`); dit('Puis', suite(r.opt, v)) }
      if (v === 'ko' && r.aide?.length) dit('À qui aidait', 'Et vous, qui aidiez : 1 Blessure chacun. C’est beau, l’amitié.')
    }
    if (r.kind === 'atk') dit(r.res.crit ? 'Double six' : r.res.fumble ? 'Double un' : v === 'ok' ? 'Touché' : 'Manqué', au(DIRE_JET.atk[r.res.crit ? 'crit' : r.res.fumble ? 'fumble' : v], m), { e: e.n })
    if (r.kind === 'dmg') { const x = r.all ? r.res.sum + 1 : degats(r); dit('Dégâts', au(DIRE_JET.dmg[r.all ? 'tous' : x >= e.hp ? 'mort' : 'ok'], r.res.sum), { x, e: e.n }) }
    if (r.kind === 'def') { const x = coup(h, e) + (r.res.fumble ? 2 : 0), k = v === 'ok' ? (r.res.crit ? 'crit' : 'ok') : x >= hp(h) ? 'chute' : r.res.fumble ? 'fumble' : 'ko'
      dit(v === 'ok' ? 'Esquivé' : 'Touché', au(DIRE_JET.def[k], m), { x, n }) }
    if (r.kind === 'lot' && r.field === 'voc' && r.res.sum === 1) dit('Surprise', DIRE.heros.si[0][1]); else if (r.kind === 'lot') dit(`À ${n}`, { voc: 'Lis-nous ça à voix haute.', hp: 'Retiens ce chiffre. À zéro, tu es à terre.', sec: 'Un joli secret. On en reparlera.', obj: 'Pourquoi tu te promènes avec ça ?', lien: 'Racontez-nous, tous les deux : comment c’est arrivé ?' }[r.field])
    if (v === 'ko' && fate(h)) dit(`À ${n}`, `Tu peux dépenser un point de Destin pour relancer. Il t’en reste ${fate(h)}.`)
    return out
  }
  if (sc.id === 'reveil' && !S.step && RAPPEL[S.res.fin]) dit('La dernière fois', RAPPEL[S.res.fin])
  const res = Array.isArray(S.res[sc.id]) ? S.res[sc.id] : [], der = res[res.length - 1]
  if (sc.type === 'lieux' && S.flash) dit('Fermé, lis', S.flash)
  if (sc.type === 'lieux' && S.lieu != null) { const ici = res.filter(x => sc.opts[x.k].l === S.lieu), x = ici[ici.length - 1]
    if (x) { if (sc.opts[x.k].auto) { dit('Lis', x.txt); dit('Puis', suite(x.k, 'ok')) } dit('Relance', 'Vous restez encore un peu ici, ou vous allez ailleurs ?') }
    const l = sc.lieux[S.lieu]; if (l.vers) dit('Les pistes', `${l.vers.map(v => v[1]).join('. ')}. Vous suivez quoi ?`) }
  if (sc.type === 'lieux' && S.lieu == null && Object.keys(S.res).some(k => sc.lieux.some(l => k === 'vu' + l.id || k === 'vu' + l.va))) dit('De retour', 'Vous revoilà dehors. Où allez-vous, maintenant ?')
  if (sc.type === 'approach' && der) {
    if (sc.opts[der.k].auto) { dit('Lis', der.txt); dit('Puis', suite(der.k, 'ok')) }
    const reste = S.heroes.filter((h, i) => !res.some(x => x.hero === i)).map(nom), libre = sc.free || res.length < sc.opts.length
    if (libre && reste.length) dit('Relance', reste.length > 1 ? `Et pendant ce temps, ${reste.join(' et ')}, que faites-vous ?` : `Et toi, ${reste[0]}, que fais-tu ?`)
    else dit('Tout le monde est passé', VERS[sc.id])
  }
  if (sc.type === 'chain' && der && res.length < sc.opts.length) { const e = elan(sc.id), o = sc.opts[res.length]
    dit('Relais', `${o.t} : qui s’en charge ? ${e > 0 ? `L’élan est avec toi : ${e} de plus.` : e < 0 ? `Tu pars mal : ${-e} de moins.` : 'Tu pars de zéro, sans élan.'}`) }
  if (sc.type === 'fight') { const f = fight(), debout = aliveH(), bas = S.heroes.filter(h => !hp(h))
    if (f.done) dit('Victoire, lis', sc.win)
    else if (!debout.length) dit('Tout le monde est à terre', S.heroes.some(fate) ? 'Tout devient noir. Quelqu’un a encore un point de Destin ? C’est le moment.' : 'Tout devient noir. Puis une chaleur dans votre paume. « Pas encore », dit la reine. (Rends 5 Blessures à chacun, bouton +.)')
    else { bas.forEach(h => dit(`${nom(h)} est à terre`, fate(h) ? 'Tu peux te relever contre un point de Destin. Tu le fais ?' : 'Tu ne peux plus bouger. Les autres, il faut finir vite, ou trouver de quoi soigner.'))
      if (debout.every(i => f.acted.includes(i))) { dit('Tour des ennemis', 'À eux, maintenant. Préparez vos dés.'); const l = REPLIQUES[sc.id], p = l?.[(f.round - 1) % l.length]; if (p && f.foes[p[0]].hp > 0) dit(`Voix : ${f.foes[p[0]].n}`, p[1]) }
      else if (f.acted.length || f.round > 1) dit('Tour des héros', `${nom(S.heroes[f.who])}, à toi. Que fais-tu ?${f.combo ? ` Si tu frappes le même, c’est ${f.combo.n * 2} dégâts de plus.` : ''}`) } }
  if (sc.type === 'puzzle') { const p = pz(sc.id)
    if (p.ok) dit('Trouvé, lis', sc.win)
    else if (sc.vis && p.vis < sc.vis.length) dit(`À ${nom(S.heroes[p.vis])}`, p.vu ? 'Retiens bien, sans rien dire. Quand c’est bon, appuie sur Espace pour cacher.' : 'À toi. Les deux autres, fermez les yeux. Appuie sur Espace pour voir.')
    else { if (sc.kind !== 'riddle' && !S.flash && !p.hints) dit('Le clavier est à eux', sc.sol?.length === 1 ? 'Le clavier est à vous. Un seul appui, alors soyez d’accord.' : 'Le clavier est à vous. Chacun a ses touches, à sa couleur. On ne touche pas à celles des autres.'); if (S.flash) dit('Raté, lis', S.flash); if (p.hints) dit('Indice, lis', sc.hints[p.hints - 1]) } }
  if (sc.type === 'shop' && S.pick) dit('Achat', `${ITEMS[S.pick].n}. ${ITEMS[S.pick].d}. Pour qui ?`)
  if (['vote', 'choice'].includes(sc.type) && S.res[sc.id]) { const o = sc.opts[S.res[sc.id] - 1]; dit('Lis', o.r[S.step]); if (S.step >= o.r.length - 1) dit('Puis', suite(S.res[sc.id] - 1, 'ok')) }
  if ((gagne(sc) || sc.type === 'lieux') && S.butin.length) dit('Butin', `Vous trouvez : ${S.butin.map(k => ITEMS[k].n).join(', ')}. Qui prend quoi ? Mettez-vous d’accord.`)
  return out
}
