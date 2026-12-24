#!/usr/bin/env node
/* Puts the Christmas version on every page, or takes it off.
   Usage:  node tools/christmas.js on   |   node tools/christmas.js off */
"use strict";
const fs = require("fs"), path = require("path"), ROOT = path.join(__dirname,"..");
const mode = process.argv[2];
if(mode!=="on" && mode!=="off"){ console.log("Usage: node tools/christmas.js on|off"); process.exit(1); }
const LINE = /[^\S\r\n]*<(?:link|script)[^>]*\/christmas\.(?:css|js)[^>]*>(?:<\/script>)?\r?\n/g;
let n = 0;
fs.readdirSync(ROOT).filter(f => f.endsWith(".html")).forEach(f => {
  const file = path.join(ROOT,f), was = fs.readFileSync(file,"utf8"), nl = was.includes("\r\n") ? "\r\n" : "\n";
  let s = was.replace(LINE,"");
  if(mode==="on") s = s
    .replace("</head>", () => '<link rel="stylesheet" href="css/christmas.css">'+nl+"</head>")
    .replace(/<\/body>(?![\s\S]*<\/body>)/, () => '<script src="js/christmas.js"></script>'+nl+"</body>");
  if(s!==was){ fs.writeFileSync(file,s); n++; }
});
console.log("christmas "+mode+": "+n+" pages");
require("./stamp.js")();
