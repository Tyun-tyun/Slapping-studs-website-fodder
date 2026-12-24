/* ============================================================
   live-training.js - training times from a Google Sheet.

   The club admin edits a sheet; this file reads it and replaces
   the training sessions the page shows. No deploy, no code.

   Sheet columns (the first row is the header, any order):
     Day | Start | End | Group | Weeks | Note
   Two rows with the same Day become two slots on one ticket.
   Length and the "1st, 3rd & 5th Friday" line are worked out here.

   SETUP (once): in Google Sheets, File > Share > Publish to web >
   pick the sheet tab > "Comma-separated values (.csv)" > Publish,
   then paste the link between the quotes below.

   If the link is empty, unreachable or the sheet has no valid
   rows, the page keeps the times written in data.js.
   ============================================================ */
(function(S){
  "use strict";

  var SHEET_URL = "";                      /* <- paste the published CSV link here */
  var CACHE_KEY = "studs.training.sheet";  /* last good copy, so a visit never starts on old times */

  var DAYS = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
  var ORD = {1:"1st",2:"2nd",3:"3rd",4:"4th",5:"5th"};

  /* ---------- CSV: quotes, commas in cells, CRLF, blank lines ---------- */
  function parseCsv(text){
    var rows = [], row = [], cell = "", q = false, i, c;
    text = String(text||"").replace(/^\uFEFF/,"");
    for(i=0; i<text.length; i++){
      c = text.charAt(i);
      if(q){
        if(c === '"'){ if(text.charAt(i+1) === '"'){ cell += '"'; i++; } else q = false; }
        else cell += c;
      } else if(c === '"') q = true;
      else if(c === ","){ row.push(cell); cell = ""; }
      else if(c === "\n" || c === "\r"){
        if(c === "\r" && text.charAt(i+1) === "\n") i++;
        row.push(cell); cell = ""; rows.push(row); row = [];
      } else cell += c;
    }
    row.push(cell); rows.push(row);
    return rows.filter(function(r){ return r.some(function(x){ return String(x).trim(); }); });
  }

  /* "20:30", "8.30", "8:30" -> minutes since midnight, or -1 */
  function toMin(s){
    var m = /^\s*(\d{1,2})\s*[:.]\s*(\d{2})\s*$/.exec(String(s||""));
    if(!m) return -1;
    var h = +m[1], mi = +m[2];
    return (h > 23 || mi > 59) ? -1 : h*60 + mi;
  }
  function hhmm(x){ var h = Math.floor(x/60), m = x%60; return (h<10?"0":"")+h+":"+(m<10?"0":"")+m; }

  function lengthText(mins){
    if(mins < 60) return mins+" minutes";
    if(mins % 60 === 0) return (mins/60)+(mins === 60 ? " hour" : " hours");
    if(mins % 30 === 0) return (mins/60)+" hours";
    return Math.floor(mins/60)+" h "+(mins%60)+" min";
  }

  /* "1, 3 ,x,9" -> [1,3] */
  function weeksOf(s){
    var out = [];
    String(s||"").split(/[\s,;]+/).forEach(function(x){
      var n = parseInt(x,10);
      if(n >= 1 && n <= 5 && out.indexOf(n) < 0) out.push(n);
    });
    return out.sort();
  }
  function ordinals(list){
    var o = list.map(function(n){ return ORD[n]; });
    return o.length < 2 ? o.join("") : o.slice(0,-1).join(", ")+" & "+o[o.length-1];
  }
  S.weeksLabel = function(rule, day){
    var w = weeksOf(rule);
    return w.length ? ordinals(w)+" "+(day||"day")+" of the month" : "";
  };

  /* ---------- the whole conversion ---------- */
  S.trainingFromCsv = function(text){
    var rows = parseCsv(text);
    if(!rows.length) return [];
    var head = rows[0].map(function(h){ return String(h).trim().toLowerCase(); });
    var col = function(n){ return head.indexOf(n); };
    var cDay = col("day"), cStart = col("start"), cEnd = col("end");
    if(cDay < 0 || cStart < 0 || cEnd < 0) return [];
    var cGroup = col("group"), cWeeks = col("weeks"), cNote = col("note");
    var get = function(r,i){ return i < 0 ? "" : String(r[i]||"").trim(); };

    var byDay = {};
    rows.slice(1).forEach(function(r){
      var dn = get(r,cDay).toLowerCase(), day = null;
      DAYS.forEach(function(d){ if(d.toLowerCase() === dn) day = d; });
      var a = toMin(get(r,cStart)), b = toMin(get(r,cEnd));
      if(!day || a < 0 || b <= a) return;                 /* bad row: skip it, keep the rest */
      var t = byDay[day] || (byDay[day] = {day:day, slots:[], weeks:[], notes:[]});
      if(t.slots.length < 2) t.slots.push({g:get(r,cGroup), a:a, b:b});
      weeksOf(get(r,cWeeks)).forEach(function(n){ if(t.weeks.indexOf(n) < 0) t.weeks.push(n); });
      var note = get(r,cNote); if(note && t.notes.indexOf(note) < 0) t.notes.push(note);
    });

    return DAYS.filter(function(d){ return byDay[d]; }).map(function(d,i){
      var t = byDay[d], s1 = t.slots[0], s2 = t.slots[1];
      var lo = Math.min.apply(null, t.slots.map(function(s){ return s.a; }));
      var hi = Math.max.apply(null, t.slots.map(function(s){ return s.b; }));
      var weeks = t.weeks.sort();
      var parts = [lengthText(hi-lo)];
      if(weeks.length) parts.push(S.weeksLabel(weeks.join(","), d));
      parts = parts.concat(t.notes);
      return {
        id:"ts"+(i+1), day:d, len:parts.join(" \u00b7 "),
        g1:s1.g, t1:hhmm(s1.a)+" - "+hhmm(s1.b),
        g2:s2 ? s2.g : "", t2:s2 ? hhmm(s2.a)+" - "+hhmm(s2.b) : "",
        rule:weeks.join(",")
      };
    });
  };

  /* "Mon 20:30, Fri 21:15 (1st, 3rd & 5th Friday)" for the short line on hockey.html */
  S.sessionsLine = function(list){
    return (list||[]).map(function(t){
      var w = weeksOf(t.rule), start = String(t.t1||"").split(/\s*[-\u2013]\s*/)[0];
      return t.day.slice(0,3)+" "+start+(w.length ? " ("+ordinals(w)+" "+t.day+")" : "");
    }).join(", ");
  };

  /* ---------- wiring (browser only) ---------- */
  if(typeof window === "undefined" || typeof document === "undefined") return;

  function cached(){
    try{ var c = JSON.parse(localStorage.getItem(CACHE_KEY)); return c && c.length ? c : null; }
    catch(e){ return null; }
  }

  /* Before the page first draws, put the last good copy in place. */
  var load = S.load;
  S.load = function(){
    var c = load.apply(S, arguments), k = SHEET_URL && cached();
    if(k) c.sessions = k;
    return c;
  };

  /* After the page is up, ask the sheet; redraw only if it differs. */
  window.addEventListener("load", function(){
    if(!SHEET_URL || !window.fetch) return;
    fetch(SHEET_URL, {cache:"no-store"})
      .then(function(r){ if(!r.ok) throw new Error(r.status); return r.text(); })
      .then(function(text){
        var list = S.trainingFromCsv(text);
        if(!list.length) return;                          /* nothing valid: keep what is shown */
        var now = JSON.stringify(S.state.content.sessions);
        try{ localStorage.setItem(CACHE_KEY, JSON.stringify(list)); }catch(e){}
        if(JSON.stringify(list) === now) return;
        S.state.content.sessions = list;
        S.renderAll();
      })
      .catch(function(){ /* offline or sheet unpublished: the page keeps its own times */ });
  });
})(typeof window !== "undefined" ? window.Studs : S);   /* the bare S is the test harness's */
