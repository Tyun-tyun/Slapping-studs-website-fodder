#!/usr/bin/env node
/* ============================================================
   stamp.js — puts a version on every CSS and JS link.

   The host may keep js/ and css/ files for a year (see _headers),
   so a changed file has to get a new address, or visitors keep
   the old one. This script reads every page in the root, and each
   "js/....js" or "css/....css" it finds in quotes (in a src or
   href, or as a string in an inline script) gets ?v=<first 8 hex
   of the file's SHA-1>. A file that did not change keeps its
   stamp, so a visitor downloads only what changed.

   Usage:   node tools/stamp.js
   Run it after any edit to css/ or js/ and before publishing.
   tools/sync-games.js and tools/sync-stats.js run it themselves.

   Needs Node 18+, no dependencies.
   ============================================================ */
"use strict";
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const ROOT = path.join(__dirname, "..");

/* "js/views.js", 'css/base.css', "js/views.js?v=1a2b3c4d" — the quote
   on both ends keeps it to whole links ('js/sheets/' + id is left alone) */
const LINK = /(["'])((?:js|css)\/[\w./-]+\.(?:js|css))(?:\?v=[0-9a-f]*)?\1/g;

function stamp(){
  const hashes = {};
  const hashOf = rel => {
    if(!(rel in hashes)){
      const file = path.join(ROOT, rel);
      hashes[rel] = fs.existsSync(file)
        ? crypto.createHash("sha1").update(fs.readFileSync(file)).digest("hex").slice(0, 8)
        : null;
    }
    return hashes[rel];
  };

  /* js/sheets/<game>.js is picked in the page by id, so it cannot be
     stamped one by one: game.html carries one version for the whole
     folder (var sheetsRev = "..."), and any synced change renews it */
  const sheetDir = path.join(ROOT, "js", "sheets");
  const all = crypto.createHash("sha1");
  if(fs.existsSync(sheetDir)) fs.readdirSync(sheetDir).sort().forEach(f => {
    all.update(f); all.update(fs.readFileSync(path.join(sheetDir, f)));
  });
  const sheetsRev = all.digest("hex").slice(0, 8);

  const pages = fs.readdirSync(ROOT).filter(f => f.endsWith(".html"));
  let changed = 0;
  const missing = new Set();
  pages.forEach(page => {
    const file = path.join(ROOT, page);
    const before = fs.readFileSync(file, "utf8");
    const after = before.replace(LINK, (whole, q, rel) => {
      const h = hashOf(rel);
      if(!h){ missing.add(page+": "+rel); return whole; }
      return q + rel + "?v=" + h + q;
    }).replace(/(var sheetsRev = ")[0-9a-f]*(")/g, "$1" + sheetsRev + "$2");
    if(after !== before){ fs.writeFileSync(file, after); changed++; }
  });
  console.log("stamp: "+pages.length+" pages, "+changed+" updated, "+Object.keys(hashes).length+" files");
  missing.forEach(m => console.warn("stamp: no such file - "+m));
}

module.exports = stamp;
if(require.main === module) stamp();
