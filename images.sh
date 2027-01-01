#!/bin/sh
# Télécharge les illustrations Warhammer (captures officielles des boutiques Steam, © Games Workshop et leurs éditeurs).
# Usage privé seulement : elles restent dans images/, hors du dépôt. Sans elles, le jeu affiche ses propres décors.
cd "$(dirname "$0")" && mkdir -p images
while read -r nom url; do [ -s "images/$nom.jpg" ] || curl -sSf -o "images/$nom.jpg" "$url" && echo "$nom"; done <<'FIN'
toits https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/828790/ss_bc33e3f2c066403d0f9d9fdd88d56ca083f00b1c.1920x1080.jpg
brume https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/828790/ss_9ddca3267894c8eba1637c05dada78c1ff8375b6.1920x1080.jpg
ruelle https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/975400/ss_dd704d537784eb2e3d8cbec894aacbdc9781d056.1920x1080.jpg
taverne https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/975400/ss_c829e6ccbfe9c97c2c635082fe28e1f4da7ec2a8.1920x1080.jpg
place https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/828790/ss_b6beaba5a3fd3462d10317738fc8528c5a34c0dd.1920x1080.jpg
couloir https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/235540/ss_a6ef9fc25a0888bcc8be7d5a7ca68b5443bb5a18.1920x1080.jpg
chapelle-morr https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/450812/ss_4ccab7bded2899346b59e08e15d1f4bf1197a4fe.1920x1080.jpg
bibliotheque https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/235540/ss_289a3259988be0faa780d5b0d55d658477670be5.1920x1080.jpg
squelettes https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2585630/ss_1026afed21ac3d758dcb1c1bba02362a00e82547.1920x1080.jpg
incendie https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1782450/ss_b5e0d8e7bdab6ca8af508e81a547ebc22ae93c7b.1920x1080.jpg
cathedrale https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/774241/ss_a0450cfaf05380a885e10bb06db9d2824ac2b966.1920x1080.jpg
hameau https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/828790/ss_44b9f3e31d583076119b36524d00ec4f250c2931.1920x1080.jpg
chateau https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/552500/ss_47cb6973bf85d08e99621406c87ca8543a6caeae.1920x1080.jpg
bivouac https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/975400/ss_70dc5f71b8f9a9822a409f05ec0944ae3651b3ee.1920x1080.jpg
goule https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/534990/ss_f530655544dc003747053f5a1831e5379e34d353.1920x1080.jpg
dame https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/534330/ss_86a55ed8cf5439c83b9d238177ef6eb1f980c1cd.1920x1080.jpg
tombeau https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1004919/ss_aaee6fd05b193ab4a3c9cf36012a82de6957b5d9.1920x1080.jpg
sarcophage https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1004919/ss_0752c2cf038d97818a08cb59117a9a7d9aca81f7.1920x1080.jpg
corbillard https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/404013/ss_1558ed9ee12c82484c5a9d0c56569d087208f726.1920x1080.jpg
champs https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/552500/ss_82f6e4be1711f1fcd5e6c15687df03a9d96d8f32.1920x1080.jpg
khemri https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/617870/ss_39a1b12b7d4bf1508d1f683c31093df9ef8b9014.1920x1080.jpg
colosse https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/617870/ss_a8fc43680cb2f2cf2624a1adb740fe057a7a9461.1920x1080.jpg
reine https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/617870/ss_6039c126a1c62b0acad193d9bc12669bc1ab1a54.1920x1080.jpg
siege https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/617870/ss_6a91e490f2904fd595539cf7fe437129d3d109fe.1920x1080.jpg
sphinx https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1004919/ss_f9fe1799e0004990c459fd749b7ee5fd6dc12955.1920x1080.jpg
bassin https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1004919/ss_6189f96f155b5a7b28ab41393bde8a8333398c14.1920x1080.jpg
garde https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1004919/ss_603733ddf2e77d04f10c4f9555da74d869602a43.1920x1080.jpg
salle https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/774241/ss_c88820145c291a8915e686d0bb225916eb926e1a.1920x1080.jpg
rituel https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/774241/ss_904732a798a99389f4478ccd3cd673a015547a1b.1920x1080.jpg
chaos https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/774241/ss_85a03104662b0b6d5274043214a804e17c7ccb3a.1920x1080.jpg
garde-ville https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/450812/ss_52ff29d2eca026cda318eca0d9da2fda6f2cdea6.1920x1080.jpg
rats https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/276810/ss_113be23ef6c28b6fc1a37998267ed890b027df64.1920x1080.jpg
portail https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1004919/ss_e035cfc56e0509b3930ff598ffd3ac4c109f44a5.1920x1080.jpg
FIN
