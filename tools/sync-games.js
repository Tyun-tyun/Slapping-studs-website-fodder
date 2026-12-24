#!/usr/bin/env node
/* ============================================================
   sync-games.js — pulls the club's real fixtures and game sheets.

   Source: https://slappingstuds.nl/games/<season> and
   https://slappingstuds.nl/game/<id> (public, server-rendered).
   For every game it reads the result, the period split, goals
   (with assists, power play / short-handed), penalties, the
   lineup and the player of the match.

   Writes:
     js/live-games.js        overrides games, pastgames, gamesheets,
                             sheetgoals, sheetpens, sheetlineup in the
                             site's content (same shape as data.js)
     js/sheets/<game>.js     one game's goals, penalties and lineup,
                             loaded by game.html for that game only
     data/live-games.json    the same rows, to copy from
     data/games-<season>.csv one fixtures table per season

   Usage:   node tools/sync-games.js            (all seasons, ~350 requests)
            node tools/sync-games.js --current  (current season, fast)

   Needs Node 18+. Run tools/sync-stats.js first (or after): player
   positions in the lineups are taken from js/live-stats.js.

   NOT available on the club site, so left empty on the sheets:
   referees, season records, 2nd/3rd stars, written match reports,
   and league standings (the club publishes no standings table).
   ============================================================ */
"use strict";
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const BASE = "https://slappingstuds.nl";
const CURRENT_ONLY = process.argv.includes("--current");

const ent = {"&amp;":"&","&lt;":"<","&gt;":">","&quot;":'"',"&#039;":"'","&#39;":"'","&nbsp;":" "};
const dec = s => String(s||"").replace(/&(amp|lt|gt|quot|nbsp|#0?39);/g, m => ent[m]);
const txt = s => dec(String(s||"").replace(/<br\s*\/?>/g," ").replace(/<[^>]+>/g," ")).replace(/\s+/g," ").trim();
const all = (re, s) => { const out = []; let m; re.lastIndex = 0; while((m = re.exec(s))) out.push(m); return out; };
const MON = {Jan:1,Feb:2,Mar:3,Apr:4,May:5,Jun:6,Jul:7,Aug:8,Sep:9,Oct:10,Nov:11,Dec:12,
  January:1,February:2,March:3,April:4,June:6,July:7,August:8,September:9,October:10,November:11,December:12};
const pad = n => String(n).padStart(2,"0");

function block(h, start, tag){
  const re = new RegExp("<(/?)"+tag+"\\b[^>]*>","g");
  re.lastIndex = start; let depth = 0, m;
  while((m = re.exec(h))){
    depth += m[1] ? -1 : 1;
    if(depth === 0) return h.slice(start, re.lastIndex);
  }
  return h.slice(start);
}
async function get(url){
  for(let i = 0; i < 3; i++){
    try{
      const r = await fetch(url, {headers:{"User-Agent":"Mozilla/5.0 (club-site games sync)"}});
      if(r.status === 404) return null;
      if(r.ok) return await r.text();
    }catch(e){ /* retry */ }
    await new Promise(r => setTimeout(r, 600*(i+1)));
  }
  throw new Error("could not fetch "+url);
}

/* ---------- squads ---------- */
const SQUAD = [
  [/^Studs 1$|^Slapping Studs 1$/i, "Studs 1", "ST1"],
  [/^Studs 2$|^Slapping Studs 2$/i, "Studs 2", "ST2"],
  [/^Studs 3$|^Slapping Studs 3$/i, "Studs 3", "ST3"],
  [/^Stallions$|^Striking Stallions$/i, "Stallions", "STA"],
  [/^Cadets$|^Slapping Studs Cadets$/i, "Cadets", "STC"]
];
const squadOf = name => { const t = String(name||"").trim(); const s = SQUAD.find(x => x[0].test(t)); return s ? {team:s[1], code:s[2]} : null; };
function oppCode(name){
  const w = String(name).replace(/\d+/g,"").trim().split(/\s+/).filter(Boolean);
  const c = (w.length > 1 ? w.map(x => x[0]).join("") : (w[0]||"OPP").slice(0,3)).toUpperCase();
  return c.slice(0,3).padEnd(3,"X");
}

/* ---------- positions, from the stats sync ---------- */
function positions(){
  const map = {};
  try{
    const src = fs.readFileSync(path.join(ROOT, "data", "live-stats.json"), "utf8");
    const d = JSON.parse(src);
    Object.keys(d.scopes).forEach(k => d.scopes[k].players.forEach(p => { if(p.pos && !map[p.name]) map[p.name] = p.pos; }));
  }catch(e){ /* optional */ }
  return map;
}
const lineupPos = p => p === "G" ? "Goalies" : /D$/.test(p||"") ? "Defense" : "Forwards";

/* ---------- a season's fixture list ---------- */
function parseList(h, season){
  const out = [];
  const parts = h.split(/<div class="gr-month">/).slice(1);
  parts.forEach(part => {
    const head = txt(part.slice(0, part.indexOf("</div>")));
    const my = /^(\w+)\s+(\d{4})/.exec(head); if(!my) return;
    const month = MON[my[1]], year = +my[2];
    all(/<li class="(gr-[a-z ]+)">/g, part).forEach(m => {
      const li = block(part, m.index, "li");
      const cls = m[1];
      const id = (/\/game\/(\d+)/.exec(li)||[])[1]; if(!id) return;
      const day = +txt((/fp-day">([^<]*)</.exec(li)||[])[1]);
      const strongs = all(/<strong>([^<]*)<\/strong>/g, li).map(x => dec(x[1]));
      const title = (/gr-title">([\s\S]*?)<\/span>\s*<span class="gr-meta"/.exec(li)||[])[1] || "";
      const sep = (/fp-sep">([^<]*)</.exec(title)||[])[1] || "vs";
      const sides = title.split(/<span class="fp-sep">[^<]*<\/span>/).map(txt);
      const meta = txt((/gr-meta">([\s\S]*?)<\/span>\s*(?:<span class="gr-(?:score|status)|<\/a>)/.exec(li)||[])[1]);
      const time = (/gr-time">(\d\d:\d\d)</.exec(li)||/(\d\d:\d\d)/.exec(meta)||[])[1] || "";
      const venue = meta.replace(/Next game/,"").replace(/^\s*\d\d:\d\d\s*·\s*/,"").trim();
      const score = /gr-score gr-res-([wldi])"[^>]*>([^<]*)</.exec(li);
      const status = /gr-status[^>]*>([^<]*)</.exec(li);
      out.push({
        id, season, date:`${pad(day)}.${pad(month)}.${String(year).slice(2)}`,
        iso:`${year}-${pad(month)}-${pad(day)}`,
        us: strongs[0] || "", sep, sides, venue, time,
        res: score ? score[1] : "", score: score ? dec(score[2]) : "",
        cancelled: /gr-cancelled/.test(cls) || /Cancelled/i.test(status ? status[1] : ""),
        played: !!score
      });
    });
  });
  return out;
}

/* ---------- one game sheet ---------- */
function parseGame(h){
  const sb = /<div class="scoreboard">([\s\S]*?)<ul class="gamemeta">/.exec(h);
  if(!sb) return null;
  const names = all(/sb-name">([^<]*)</g, sb[1]).map(x => dec(x[1]));
  const cities = all(/sb-city">([^<]*)</g, sb[1]).map(x => dec(x[1]));
  const sc = /sb-goals">(\d+)<span class="sb-sep">[^<]*<\/span>(\d+)</.exec(sb[1]);
  if(names.length < 2 || !sc) return null;
  const bothUs = !!squadOf(names[0]) && !!squadOf(names[1]);
  const homeUs = !!squadOf(names[0]);

  const meta = (/<ul class="gamemeta">([\s\S]*?)<\/ul>/.exec(h)||[])[1] || "";
  const lis = all(/<li>([\s\S]*?)<\/li>/g, meta).map(x => txt(x[1]));

  /* periods */
  const pt = (/<table class="table table-sm periodtable">([\s\S]*?)<\/table>/.exec(h)||[])[1] || "";
  const prow = all(/<tr[^>]*>\s*<th scope="row">([^<]*)<\/th>([\s\S]*?)<\/tr>/g, pt).map(r => {
    const c = all(/<td[^>]*>([^<]*)</g, r[2]).map(x => +x[1]);
    return {name:dec(r[1]), per:c.slice(0, c.length-2), f:c[c.length-2], pim:c[c.length-1]};
  });

  /* timeline */
  const tl = all(/<div class="period-head">\s*<span>([^<]*)<\/span>[\s\S]*?<ol class="timeline">([\s\S]*?)<\/ol>/g, h);
  const events = [];
  tl.forEach(p => {
    const per = (/(\d+|Overtime|OT|Shootout|SO)/.exec(p[1])||[])[1] || "1";
    const perN = /^\d+$/.test(per) ? per : /^(Overtime|OT)$/.test(per) ? "4" : "5";
    all(/<li class="(ev ev-(?:goal|penalty)[^"]*)">([\s\S]*?)<\/li>\s*(?=<li class="ev|$)/g, p[2] + "<li class=\"ev\">").forEach(e => {
      const cls = e[1], b = e[2];
      const mine = /ev-studs/.test(cls);
      const time = txt((/ev-time">([^<]*)</.exec(b)||[])[1]);
      const main = (/ev-main">([\s\S]*?)<\/div>/.exec(b)||[])[1] || "";
      const who = txt(main.replace(/<span class="visually-hidden">[\s\S]*?<\/span>/,"").replace(/<span class="badge[\s\S]*?<\/span>/g,"").replace(/<span class="ev-ptype"[\s\S]*?<\/span>/,""));
      if(/ev-goal/.test(cls)){
        const sub = (/ev-sub">([\s\S]*?)<\/div>/.exec(b)||[])[1] || "";
        const as = all(/<a [^>]*>([^<]*)<\/a>/g, sub).map(x => dec(x[1]));
        const badge = (/ev-badge"[^>]*>([^<]*)</.exec(b)||[])[1] || "";
        events.push({kind:"goal", per:perN, time, mine, who, assists: as.length ? as : (txt(sub).replace(/^assisted by\s*/i,"") ? [txt(sub).replace(/^assisted by\s*/i,"")] : []),
          sit: /Power/i.test(badge) ? "PP" : /Short/i.test(badge) ? "SH" : /Empty/i.test(badge) ? "EN" : /Penalty shot/i.test(badge) ? "PS" : "EV",
          score: txt((/ev-score[^>]*>([^<]*)</.exec(b)||[])[1])});
      }else{
        events.push({kind:"pen", per:perN, time, mine, who,
          inf: txt((/ev-ptype"[^>]*>([^<]*)</.exec(b)||[])[1]),
          min: (/ev-pim">\s*(\d+)/.exec(b)||[])[1] || "2"});
      }
    });
  });

  /* player of the match and lineup */
  const potm = /class="potm" href="[^"]*">[\s\S]*?potm-number">#?(\d*)<\/span>\s*([^<]*)<\/span>\s*<span class="potm-stats">([^<]*)</.exec(h);
  const lu = all(/<li>\s*<span class="lu-number">([^<]*)<\/span>[\s\S]*?class="lu-name"[^>]*>([^<]*)<\/a>(?:\s*<span class="lu-points"[^>]*>([^<]*)<)?/g, h)
    .map(x => ({no:dec(x[1]).trim(), name:dec(x[2]), pts:(x[3]||"").trim()}));

  return {names, cities, hs:+sc[1], as:+sc[2], homeUs, bothUs, lis, prow, events,
    potm: potm ? {no:potm[1], name:dec(potm[2]).trim(), line:dec(potm[3]).trim()} : null, lu};
}

/* ---------- assembling the rows ---------- */
function build(fx, g, pos){
  const home = g.names[0], away = g.names[1];
  const hsq = squadOf(home), asq = squadOf(away);
  /* the side events are listed from: normalise every running score to home-away */
  const goals = g.events.filter(e => e.kind === "goal");
  let swap = false;
  if(goals.length){
    const last = (/(\d+)\D+(\d+)/.exec(goals[goals.length-1].score)||[]);
    if(last[1] && +last[1] === g.as && +last[2] === g.hs && g.hs !== g.as) swap = true;
  }
  const sheet = {id:"gs"+fx.id, game:"g"+fx.id, comp:(g.lis[3]||"Competition").replace(/^\s*/,""),
    home, away, homeRec:"", awayRec:"", hs:String(g.hs), as:String(g.as),
    status:"FT", hp:"", ap:"",
    date:(g.lis[0]||""), faceoff:(g.lis[1]||""), venue:(g.lis[2]||fx.venue), refs:"",
    star1:g.potm ? g.potm.name : "", star1line:g.potm ? g.potm.line : "",
    star2:"", star2line:"", star3:"", star3line:"", report:""};
  if(g.prow.length >= 2){
    sheet.hp = g.prow[0].per.join("-");
    sheet.ap = g.prow[1].per.join("-");
  }
  const homeCode = hsq ? hsq.code : oppCode(home), awayCode = asq ? asq.code : oppCode(away);
  /* if both sides are Studs squads the "mine" flag marks the first one only */
  const sideOfEvent = e => g.bothUs ? "home" : (e.mine ? (g.homeUs ? "home" : "away") : (g.homeUs ? "away" : "home"));

  const noOf = {}; g.lu.forEach(l => { noOf[l.name] = l.no; });
  const sg = [], sp = [];
  g.events.forEach((e, i) => {
    const side = sideOfEvent(e), code = side === "home" ? homeCode : awayCode;
    if(e.kind === "goal"){
      let sc = e.score;
      if(swap){ const m = /(\d+)\D+(\d+)/.exec(sc); if(m) sc = m[2]+"–"+m[1]; }
      sg.push({id:"sg"+fx.id+"_"+(sg.length+1), game:sheet.game, per:e.per, time:e.time, team:code,
        scorer:e.who, assists:e.assists.length ? e.assists.join(", ") : "—", sit:e.sit, score:sc.replace("-","–")});
    }else{
      const n = noOf[e.who];
      const isUs = (side === "home" ? hsq : asq);
      sp.push({id:"sp"+fx.id+"_"+(sp.length+1), game:sheet.game, per:e.per, time:e.time,
        player: isUs ? code+" · "+(n ? "#"+n+" " : "")+e.who : code+" · "+e.who,
        inf:e.inf || "Penalty", min:e.min+":00"});
    }
  });

  /* lineup: our players on our side; the opponent's roster is not published */
  const usSide = g.bothUs ? "home" : (g.homeUs ? "home" : "away");
  const sl = g.lu.map((l, i) => ({id:"sl"+fx.id+"_"+(i+1), game:sheet.game, side:usSide,
    pos:lineupPos(pos[l.name]), no:l.no || "0", name:l.name, stat:""}));
  const order = {Goalies:0, Defense:1, Forwards:2};
  sl.sort((a, b) => order[a.pos] - order[b.pos]);
  sl.forEach((r, i) => r.id = "sl"+fx.id+"_"+(i+1));
  return {sheet, goals:sg, pens:sp, lineup:sl};
}

function fixtureRow(fx, g){
  const us = squadOf(fx.us) || {team:fx.us};
  const [a, b] = fx.sides;
  /* a fixture is written home — away, like the sheets */
  let home, away;
  if(g){ home = g.names[0]; away = g.names[1]; }
  else if(fx.sep === "@"){ home = b; away = a; } else { home = a; away = b; }
  let result;
  if(fx.cancelled) result = "Cancelled";
  else if(fx.played){
    /* list scores read ours-theirs; sheets read home-away */
    let [x, y] = fx.score.split(/[–-]/);
    const ourFirst = fx.sep !== "@";
    const hsC = ourFirst ? x : y, asC = ourFirst ? y : x;
    result = hsC+"–"+asC+(fx.res === "i" ? "" : " "+fx.res.toUpperCase());
  }
  else result = fx.time || "";
  return {id:"g"+fx.id, date:fx.date, team:us.team, fixture:home+" — "+away, venue:fx.venue,
    result, outcome: fx.cancelled ? "x" : ("wld".indexOf(fx.res) > -1 && fx.res) ? fx.res : ""};
}

async function main(){
  const home = await get(BASE+"/games");
  const seasons = [...new Set(all(/games\/(\d{4})\/(\d{4})"/g, home).map(m => m[1]+"/"+m[2]))].sort().reverse();
  const current = (/Games (\d{4})–(\d{4})/.exec(home)||[]).slice(1,3).join("/") || seasons[0];
  const list = CURRENT_ONLY ? [current] : seasons;
  const pos = positions();

  const fixtures = [];
  for(const s of list){
    const html = s === current ? home : await get(BASE+"/games/"+s);
    if(!html) continue;
    const rows = parseList(html, s);
    rows.forEach(r => fixtures.push(r));
    process.stdout.write("\r"+s+" "+rows.length+" games      ");
  }
  console.log("");

  /* the game pages */
  const sheets = {};
  const queue = fixtures.filter(f => f.played).slice();
  let done = 0;
  async function worker(){
    while(queue.length){
      const f = queue.shift();
      const html = await get(BASE+"/game/"+f.id);
      const g = html ? parseGame(html) : null;
      if(g) sheets[f.id] = {g, built:build(f, g, pos)};
      process.stdout.write("\r"+(++done)+" sheets      ");
    }
  }
  await Promise.all([worker(), worker(), worker(), worker()]);
  console.log("");

  /* chronological, newest first within a season (the site's own order) */
  fixtures.sort((a, b) => b.iso.localeCompare(a.iso));
  const rowsOf = f => Object.assign(fixtureRow(f, sheets[f.id] && sheets[f.id].g), {season:f.season});
  const games = fixtures.filter(f => f.season === current).map(rowsOf).map(r => { delete r.season; return r; });
  const pastgames = fixtures.filter(f => f.season !== current).map(rowsOf).map(r => { r.season = r.season.replace("/","–"); return r; });
  /* the pages' ids: season label uses the site's en dash, e.g. 2025–26 */
  pastgames.forEach(r => { const m = /^(\d{4})–(\d{4})$/.exec(r.season); if(m) r.season = m[1]+"–"+m[2].slice(2); });

  const out = {gamesheets:[], sheetgoals:[], sheetpens:[], sheetlineup:[]};
  fixtures.forEach(f => { const s = sheets[f.id]; if(!s) return;
    out.gamesheets.push(s.built.sheet);
    out.sheetgoals.push(...s.built.goals); out.sheetpens.push(...s.built.pens); out.sheetlineup.push(...s.built.lineup); });

  const data = {fetched:new Date().toISOString(), source:BASE+"/games", current, seasons:list,
    games, pastgames, gamesheets:out.gamesheets, sheetgoals:out.sheetgoals,
    sheetpens:out.sheetpens, sheetlineup:out.sheetlineup};

  /* --current refreshes one season; the archive from an earlier full run is kept */
  const jsonPath = path.join(ROOT, "data", "live-games.json");
  if(CURRENT_ONLY && fs.existsSync(jsonPath)){
    try{
      const prev = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
      const fresh = new Set(games.map(g => g.id));
      data.pastgames = prev.pastgames;
      data.seasons = prev.seasons;
      ["gamesheets","sheetgoals","sheetpens","sheetlineup"].forEach(k => {
        const keep = (prev[k] || []).filter(r => !fresh.has(r.game));
        data[k] = keep.concat(data[k]);
      });
    }catch(e){ /* no usable earlier run */ }
  }
  fs.mkdirSync(path.join(ROOT, "data"), {recursive:true});
  fs.writeFileSync(jsonPath, JSON.stringify(data, null, 1));
  const overlay = (file, note, body) => fs.writeFileSync(path.join(ROOT, "js", file), [
    "/* GENERATED by tools/sync-games.js from slappingstuds.nl/games. Do not edit by hand.",
    "   "+note+" */",
    "(function(S){",
    '  "use strict";',
    "  var L = "+JSON.stringify(body)+";",
    "  var load = S.load;",
    "  S.load = function(){",
    "    var c = load.apply(this, arguments);",
    "    Object.keys(L).forEach(function(k){ c[k] = S.clone(L[k]); });",
    "    return c;",
    "  };",
    "})(window.Studs);",
    ""].join("\n"));
  /* every page: the fixture lists, the list of games that have a sheet, and no
     invented league tables (the club publishes none) */
  overlay("live-games.js", "Loaded after core.js on every page: real fixtures replace the placeholders, also over a copy saved in the browser.",
    {games:data.games, pastgames:data.pastgames, gamesheets:data.gamesheets, standings:[]});
  /* game.html only: the goals, penalties and lineups (the big part), one small
     file per game so a sheet loads only its own rows (game.html?id=g425 loads
     js/sheets/g425.js). A full run starts from an empty folder, so a game the
     club took down loses its file too. */
  const sheetDir = path.join(ROOT, "js", "sheets");
  if(!CURRENT_ONLY && fs.existsSync(sheetDir)) fs.rmSync(sheetDir, {recursive:true});
  fs.mkdirSync(sheetDir, {recursive:true});
  const oneGame = gid => r => r.game === gid;
  data.gamesheets.forEach(s => {
    if(CURRENT_ONLY && !new Set(games.map(g => g.id)).has(s.game)) return;
    overlay(path.join("sheets", s.game+".js"), "Loaded after core.js on game.html?id="+s.game+": the goals, penalties and lineup of this one game.",
      {sheetgoals:data.sheetgoals.filter(oneGame(s.game)), sheetpens:data.sheetpens.filter(oneGame(s.game)),
       sheetlineup:data.sheetlineup.filter(oneGame(s.game))});
  });
  const oldAll = path.join(ROOT, "js", "live-sheets.js");     /* the old all-in-one file */
  if(fs.existsSync(oldAll)) fs.rmSync(oldAll);

  /* csv per season */
  const cols = ["id","date","team","fixture","venue","result"];
  const bySeason = {};
  games.forEach(r => (bySeason[current] = bySeason[current] || []).push(r));
  pastgames.forEach(r => (bySeason[r.season] = bySeason[r.season] || []).push(r));
  Object.keys(bySeason).forEach(s => {
    const q = v => /[",]/.test(v) ? '"'+v.replace(/"/g,'""')+'"' : v;
    fs.writeFileSync(path.join(ROOT, "data", "games-"+s.replace(/[\/–]/g,"_")+".csv"),
      [cols.join(",")].concat(bySeason[s].map(r => cols.map(c => q(String(r[c]||""))).join(","))).join("\n")+"\n");
  });

  console.log("Games this season: "+games.length+" · archive: "+pastgames.length+" · sheets: "+out.gamesheets.length+
    " (goals "+out.sheetgoals.length+", penalties "+out.sheetpens.length+", lineup rows "+out.sheetlineup.length+")");
}
main().then(() => require("./stamp.js")())   /* new data, new ?v= on the pages */
  .catch(e => { console.error(e); process.exit(1); });
