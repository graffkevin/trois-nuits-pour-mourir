#!/bin/sh
# Assemble src/ en un seul fichier HTML, jouable hors ligne.
cd "$(dirname "$0")" && node -e '
const fs=require("fs"),r=f=>fs.readFileSync("src/"+f,"utf8")
const html=r("index.html").replace("/*STYLE*/",()=>r("fonts.css")+r("style.css")).replace("/*SCRIPT*/",()=>["scenario.js","oral.js","recits.js","indices.js","icones.js","cartes.js","decor.js","peintures.js","figures.js","moteur.js"].map(r).join("\n"))
fs.writeFileSync("trois-nuits-pour-mourir.html",html);console.log("trois-nuits-pour-mourir.html",Math.round(html.length/1024)+" Ko")'
