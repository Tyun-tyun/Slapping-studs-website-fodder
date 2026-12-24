#!/usr/bin/env node
/* ============================================================
   sync-stats.js — pulls the club's live statistics into the site.

   Source: https://slappingstuds.nl/statistics (server-rendered
   HTML, public, read-only). For every season and squad it reads
   the leader cards, awards, team box, duos, goalies and the full
   skater table, and writes:

     js/live-stats.js        window.Studs.live  (what stats.html reads)
     data/live-stats.json    the same data, to copy from
     data/skaters-<scope>.csv  one CSV per scope, for spreadsheets

   Usage:   node tools/sync-stats.js            (everything)
            node tools/sync-stats.js --current  (current season only, fast)

   Run it whenever you want fresh numbers. No dependencies; needs
   Node 18+ (global fetch). It makes ~70 polite requests.
   ============================================================ */
"use strict";
const fs = require("fs");
const path = require("path");

const BASE = "https://slappingstuds.nl/statistics";
const ROOT = path.join(__dirname, "..");
const TEAMS = [["all",""],["team1","/team1"],["team2","/team2"],["team4","/team4"]];
const TEAMNAME = {all:"All teams", team1:"Studs 1", team2:"Studs 2", team3:"Studs 3", team4:"Stallions"};
const CURRENT_ONLY = process.argv.includes("--current");

/* ---------- tiny html helpers ---------- */
const ent = {"&amp;":"&","&lt;":"<","&gt;":">","&quot;":'"',"&#039;":"'","&#39;":"'","&nbsp;":" "};
const dec = s => s.replace(/&(amp|lt|gt|quot|nbsp|#0?39);/g, m => ent[m]);
const txt = s => dec(String(s||"").replace(/<br\s*\/?>/g," ").replace(/<[^>]+>/g," ")).replace(/\s+/g," ").trim();
const all = (re, s) => { const out = []; let m; re.lastIndex = 0; while((m = re.exec(s))) out.push(m); return out; };
const num = s => { const n = parseFloat(String(s).replace(",",".")); return isNaN(n) ? 0 : n; };
const idOf = href => { const m = /playerinfo\/(\d+)/.exec(href||""); return m ? +m[1] : null; };

/* a block that opens at `start` and runs to the matching close of `tag` */
function block(h, start, tag){
  const re = new RegExp("<(/?)"+tag+"\\b[^>]*>","g");
  re.lastIndex = start; let depth = 0, m;
  while((m = re.exec(h))){
    depth += m[1] ? -1 : 1;
    if(depth === 0) return h.slice(start, re.lastIndex);
  }
  return h.slice(start);
}
function section(h, titleRe){
  const m = new RegExp('<h5 class="text-center title">\\s*(?:'+titleRe+')\\s*</h5>').exec(h);
  if(!m) return "";
  const open = h.lastIndexOf('<div class="contentborder"', m.index);
  return open < 0 ? "" : block(h, open, "div");
}

/* ---------- one page -> one scope ---------- */
function parse(h){
  const out = {};
  const intro = /<p class="st-intro">([\s\S]*?)<\/p>/.exec(h);
  out.intro = intro ? txt(intro[1]) : "";
  const gm = /(\d+)\s+games? played/.exec(out.intro);
  out.games = gm ? +gm[1] : null;

  /* leader cards */
  out.leaders = all(/<div class="st-card">/g, h).map(m => {
    const b = block(h, m.index, "div");
    const lead = /<a class="st-card-leader" href="([^"]*)">[\s\S]*?st-card-name">([^<]*)<[\s\S]*?st-card-value">([^<]*)<[\s\S]*?st-card-what">([^<]*)</.exec(b);
    if(!lead) return null;
    const rest = all(/<li><a href="([^"]*)">([^<]*)<\/a>\s*<span>([^<]*)<\/span>/g, b)
      .map(r => ({id:idOf(r[1]), name:dec(r[2]), value:num(r[3])}));
    return {
      title: txt((/st-card-title">([\s\S]*?)<\/span>/.exec(b)||[])[1]),
      unit: dec(lead[4]),
      rows: [{id:idOf(lead[1]), name:dec(lead[2]), value:num(lead[3])}].concat(rest)
    };
  }).filter(Boolean);

  /* awards */
  out.awards = all(/<li>\s*<span class="st-aw-icon">/g, h).map(m => {
    const b = block(h, m.index, "li");
    const who = all(/<a href="([^"]*)">([^<]*)<\/a>/g, (/st-aw-who">([\s\S]*?)<\/span>\s*<\/span>/.exec(b)||[,""])[1])
      .map(a => ({id:idOf(a[1]), name:dec(a[2])}));
    const val = /st-aw-value"[^>]*>([^<]*)<span class="st-aw-what">([^<]*)</.exec(b) || [];
    return {
      title: txt((/st-aw-title">([\s\S]*?)<button/.exec(b)||[])[1]),
      who, value: num(val[1]), unit: dec(val[2]||"")
    };
  });

  /* team box */
  const tb = section(h, "Team");
  if(tb){
    const stats = all(/<div class="st-team-stat"><b>([^<]*)<\/b><span>([^<]*)<\/span>/g, tb).map(m => [dec(m[1]), dec(m[2])]);
    const per = all(/st-per-label">(P\d)<[\s\S]*?st-per-n">(\d+)<br>(\d+)</g, tb).map(m => ({p:m[1], us:+m[2], them:+m[3]}));
    const lines = all(/<p class="st-team-line">([\s\S]*?)<\/p>/g, tb).map(m => txt(m[1]));
    out.team = {
      record: (stats[0]||[])[0]||"", goals: (stats[1]||[])[0]||"",
      gfpg: (stats[2]||[])[0]||"", gapg: (stats[3]||[])[0]||"",
      periods: per, notes: lines
    };
  }

  /* duos */
  const du = section(h, "Best duos");
  out.duos = du ? all(/st-duo-names">([\s\S]*?)<\/span>\s*<span class="st-duo-n">(\d+)/g, du)
    .map(m => ({names: txt(m[1]), goals: +m[2]})) : [];

  /* goalies */
  const go = section(h, "Goalies");
  out.goalies = go ? all(/<tr>\s*<td class="st-player"><a href="([^"]*)">([^<]*)<\/a><\/td>\s*<td>(\d+)<\/td>\s*<td>([^<]*)<\/td>\s*<td>(\d+)<\/td>\s*<td>([^<]*)<\/td>\s*<td>(\d+)<\/td>/g, go)
    .map(m => ({id:idOf(m[1]), name:dec(m[2]), gp:+m[3], wld:m[4], ga:+m[5], gaa:num(m[6]), so:+m[7]})) : [];

  /* the skater table */
  const ti = h.indexOf('<table id="stats"');
  const tbl = ti < 0 ? "" : block(h, ti, "table");
  out.players = all(/<tr>\s*<td class="st-rank-cell">/g, tbl).map(m => {
    const r = block(tbl, m.index, "tr");
    const td = all(/<td\b[^>]*>([\s\S]*?)<\/td>/g, r).map(x => x[1]);
    const link = /<a href="([^"]*)">[\s\S]*?<span>([\s\S]*?)<\/span>\s*<\/a>/.exec(td[1]||"") || [];
    const no = /st-number">#?(\d+)</.exec(td[1]||"");
    const nm = txt(String(link[2]||"").replace(/<span class="st-number">[\s\S]*?<\/span>/,""));
    const fire = /st-fire"[^>]*>[\s\S]*?<\/i>(\d+)/.exec(td[1]||"");
    const posTitle = /title="([^"]*)"/.exec(td[2]||"");
    return {
      rank:+txt(td[0]), id:idOf(link[1]), name:nm, no:no ? +no[1] : null,
      pos: txt(td[2]), posName: posTitle ? posTitle[1] : "",
      gp:+txt(td[3]), g:+txt(td[4]), a:+txt(td[5]), pts:+txt(td[6]), ppg:num(txt(td[7])),
      pp:+txt(td[8]), sh:+txt(td[9]), gw:+txt(td[10]), ht:+txt(td[11]), pim:+txt(td[12]),
      streak: fire ? +fire[1] : 0
    };
  });
  return out;
}

/* ---------- fetching ---------- */
async function get(url){
  for(let i = 0; i < 3; i++){
    try{
      const r = await fetch(url, {headers:{"User-Agent":"Mozilla/5.0 (club-site stats sync)"}});
      if(r.status === 404) return null;
      if(r.ok) return await r.text();
    }catch(e){ /* retry */ }
    await new Promise(r => setTimeout(r, 600*(i+1)));
  }
  throw new Error("could not fetch "+url);
}

async function main(){
  const first = await get(BASE);
  const seasons = [...new Set(all(/statistics\/(\d{4})\/(\d{4})"/g, first).map(m => m[1]+"/"+m[2]))].sort().reverse();
  const current = (/Statistics (\d{4})-(\d{4})/.exec(first)||[]).slice(1,3).join("/") || seasons[0];
  const jobs = [];
  const seasonList = CURRENT_ONLY ? [current] : seasons;
  seasonList.forEach(s => TEAMS.forEach(([t, suf]) => {
    const isCur = s === current;
    jobs.push({key:s+"|"+t, season:s, team:t, url: isCur && !suf ? BASE : isCur ? BASE+suf : BASE+"/"+s+suf});
  }));
  if(!CURRENT_ONLY){
    [["all",""],["team1","/team1"],["team2","/team2"],["team3","/team3"],["team4","/team4"]].forEach(([t,suf]) =>
      jobs.push({key:"alltime|"+t, season:"alltime", team:t, url:BASE+"/alltime"+suf}));
  }

  const scopes = {};
  let done = 0;
  const queue = jobs.slice();
  async function worker(){
    while(queue.length){
      const j = queue.shift();
      const html = await get(j.url);
      if(html){
        const p = parse(html);
        if(p.players.length || p.leaders.length){
          scopes[j.key] = Object.assign({season:j.season, squad:j.team, teamName:TEAMNAME[j.team], url:j.url}, p);
        }
      }
      process.stdout.write("\r"+(++done)+"/"+jobs.length+" "+j.key.padEnd(20));
    }
  }
  await Promise.all([worker(), worker(), worker(), worker()]);
  console.log("");

  const data = {
    fetched: new Date().toISOString(),
    source: BASE,
    current,
    seasons: seasonList,
    scopes
  };
  /* keep keys in a stable order so diffs stay small */
  const ordered = {};
  Object.keys(scopes).sort().forEach(k => ordered[k] = scopes[k]);
  data.scopes = ordered;

  const outDir = path.join(ROOT, "data");
  fs.mkdirSync(outDir, {recursive:true});
  fs.writeFileSync(path.join(outDir, "live-stats.json"), JSON.stringify(data, null, 1));
  fs.writeFileSync(path.join(ROOT, "js", "live-stats.js"),
    "/* GENERATED by tools/sync-stats.js from slappingstuds.nl/statistics. Do not edit by hand. */\n" +
    "window.Studs = window.Studs || {};\nwindow.Studs.live = " + JSON.stringify(data) + ";\n");

  /* one CSV per scope, for spreadsheets */
  const cols = ["rank","name","no","pos","gp","g","a","pts","ppg","pp","sh","gw","ht","pim"];
  Object.keys(ordered).forEach(k => {
    const sc = ordered[k];
    const rows = [cols.join(",")].concat(sc.players.map(p =>
      cols.map(c => /[",]/.test(String(p[c]??"")) ? '"'+String(p[c]).replace(/"/g,'""')+'"' : (p[c] ?? "")).join(",")));
    fs.writeFileSync(path.join(outDir, "skaters-"+k.replace("|","-").replace("/","_")+".csv"), rows.join("\n")+"\n");
  });

  const cur = ordered[current+"|all"];
  console.log("Scopes: "+Object.keys(ordered).length+" · current season "+current+": "+
    (cur ? cur.players.length+" skaters, "+cur.games+" games" : "not found"));
}
main().then(() => require("./stamp.js")())   /* new data, new ?v= on the pages */
  .catch(e => { console.error(e); process.exit(1); });
