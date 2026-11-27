/* ============================================================
   stats.js — the stats page (stats.html).

   Everything on the page is counted from the game sheets
   (gamesheets, sheetgoals, sheetpens, sheetlineup in data.js),
   so the numbers, the awards and the team box always agree with
   each other and with game.html. When a real sheet is added in
   the admin, the page follows. Nothing here is typed by hand.

   The page is a scoreboard in the club's own manner: six leader
   cards, a points race, awards, the team's numbers, and the full
   table underneath for whoever wants the rest.

   Two filters, both kept in S.state:
     statSeason  "all" or a season label such as "2025–26"
     statFilter  "All" or a squad ("Studs 1", ...)

   Replaces S.renderScoring from views.js (this file loads after
   it, and renderAll calls it at run time).
   ============================================================ */

(function(S){
  "use strict";

  var esc = S.esc, $ = S.$;
  function C(){ return S.state.content; }

  var CODE  = {ST1:"Studs 1", ST2:"Studs 2", STA:"Stallions", STC:"Cadets"};
  var BYNAME = {"Slapping Studs 1":"ST1","Slapping Studs 2":"ST2","Striking Stallions":"STA","Slapping Studs Cadets":"STC"};
  var SQUADS = ["All","Studs 1","Studs 2","Stallions","Cadets"];
  var SQCODE = {"Studs 1":"ST1","Studs 2":"ST2","Stallions":"STA","Cadets":"STC"};

  /* ---------------- reading the sheets ---------------------- */

  /* "22.02.26" -> a sortable number */
  function dnum(s){
    var m = /^(\d\d)\.(\d\d)\.(\d\d)/.exec(s||"");
    return m ? (2000+(+m[3]))*10000 + (+m[2])*100 + (+m[1]) : 0;
  }
  function seasonLabel(s){ return String(s).replace("–","/"); }   // 2025–26 -> 2025/26

  /* every published sheet, with what the counting needs */
  function sheets(){
    var c = C(), games = {};
    (c.games||[]).forEach(function(g){
      /* the fixtures list carries no season field: this season is the
         one the page is about, the archive rows name their own */
      games[g.id] = {date:dnum(g.date), season:"2025–26"};
    });
    (c.pastgames||[]).forEach(function(g){ games[g.id] = {date:dnum(g.date), season:g.season}; });

    var byName = {};
    c.players.forEach(function(p){ byName[p.name] = p; });

    return (c.gamesheets||[]).map(function(sh){
      var meta = games[sh.game] || {date:0, season:"?"};
      var home = BYNAME[sh.home] || "", away = BYNAME[sh.away] || "";
      var goals = (c.sheetgoals||[]).filter(function(g){ return g.game===sh.game; });
      var pens  = (c.sheetpens||[]).filter(function(g){ return g.game===sh.game; });
      var lineup= (c.sheetlineup||[]).filter(function(g){ return g.game===sh.game; });
      return {id:sh.game, sh:sh, date:meta.date, season:meta.season,
              home:home, away:away, goals:goals, pens:pens, lineup:lineup, byName:byName};
    }).sort(function(a,b){ return a.date - b.date; });
  }

  function seasonsOf(list){
    var seen = [];
    list.forEach(function(g){ if(seen.indexOf(g.season) < 0) seen.push(g.season); });
    return seen.sort().reverse();
  }

  function pensMinutes(m){
    var t = String(m||"").split("+"), n = 0;
    t.forEach(function(x){ n += parseInt(x,10) || 0; });
    return n;
  }
  function names(s){
    return (!s || s==="—") ? [] : String(s).split(/,\s*/);
  }

  /* ---------------- the counting ---------------------------- */

  function build(season, squad){
    var all = sheets();
    var code = SQCODE[squad] || "";
    var inSeason = all.filter(function(g){ return season==="all" || g.season===season; });

    /* games that count for the squad: the squad played in them */
    var games = inSeason.filter(function(g){
      return !code || g.home===code || g.away===code;
    });

    var P = {};                           // player name -> numbers
    var byName = all.length ? all[0].byName : {};
    function row(name){
      var p = byName[name];
      if(!p || p.pos==="Goaltender") return null;
      if(squad!=="All" && p.team!==squad) return null;
      return P[name] || (P[name] = {p:p, gp:0, g:0, a:0, pts:0, pim:0, ppg:0, eng:0,
                                    hat:0, multi:0, gwg:0, opener:0, pom:0, log:[]});
    }

    var T = {games:0, w:0, l:0, d:0, gf:0, ga:0, per:[[0,0],[0,0],[0,0]],
             first:0, firstWon:0, ppf:0, ppa:0, pim:0, infr:{}, goals:0, assists:0};
    var gamesUsed = games.length;

    games.forEach(function(g){
      var per = {};                        // name -> {g,a} in this game
      function bump(name, k){
        var r = row(name); if(!r) return;
        (per[name] || (per[name] = {g:0,a:0}))[k]++;
      }

      /* who dressed: the lineup skaters, plus anyone on the sheet */
      g.lineup.forEach(function(l){
        if(l.pos==="Goalies" || l.stat==="DNP") return;
        var r = row(l.name); if(r && !per[l.name]) per[l.name] = {g:0,a:0};
      });

      /* walk the goals in order, keeping the running score */
      var h = 0, a = 0, firstDone = false;
      var hs = parseInt(g.sh.hs,10) || 0, as = parseInt(g.sh.as,10) || 0;
      var winSide = hs>as ? "home" : (as>hs ? "away" : "");
      var need = winSide==="home" ? as+1 : (winSide==="away" ? hs+1 : 0);
      var sc = {home:0, away:0};
      g.goals.forEach(function(x, i){
        var m = /(\d+)\D+(\d+)/.exec(x.score || "") || [0,h,a];
        var nh = +m[1], na = +m[2];
        var side = nh>h ? "home" : "away";
        h = nh; a = na; sc[side]++;
        var scorer = row(x.scorer);
        if(scorer){
          bump(x.scorer, "g");
          if(x.sit==="PP") scorer.ppg++;
          if(x.sit==="EN") scorer.eng++;
          if(i===0) scorer.opener++;
          if(winSide===side && sc[side]===need) scorer.gwg++;
        }
        names(x.assists).forEach(function(n){ bump(n, "a"); });
        T.goals += scorer ? 1 : 0;
      });

      /* each player's night: points, and the hat trick / multi-point flags */
      Object.keys(per).forEach(function(n){
        var r = P[n]; if(!r) return;
        var x = per[n], pts = x.g + x.a;
        r.gp++; r.g += x.g; r.a += x.a; r.pts += pts;
        if(x.g >= 3) r.hat++;
        if(pts >= 2) r.multi++;
        r.log.push(pts);
      });

      /* penalties: "ST2 · #88 Mark Tool" -> who, and how long */
      g.pens.forEach(function(x){
        var m = /^([A-Z0-9]+)\s\S\s#?\d*\s*(.*)$/.exec(x.player || "");
        var name = m ? m[2] : "";
        var r = row(name); if(r) r.pim += pensMinutes(x.min);
      });

      /* player of the match: the first star, when he or she is ours */
      var star = row(g.sh.star1); if(star) star.pom++;

      /* ---- the team's side of the sheet ---- */
      var ourSides;
      if(code){ ourSides = [g.home===code ? "home" : "away"]; }
      else if(CODE[g.home] && CODE[g.away]){ ourSides = []; }          // squad v squad: left out of "All"
      else { ourSides = [CODE[g.home] ? "home" : "away"]; }
      if(!ourSides.length) return;

      var us = ourSides[0], them = us==="home" ? "away" : "home";
      var ourScore = us==="home" ? hs : as, theirScore = us==="home" ? as : hs;
      T.games++; T.gf += ourScore; T.ga += theirScore;
      if(ourScore>theirScore) T.w++; else if(ourScore<theirScore) T.l++; else T.d++;

      var ps = (us==="home" ? g.sh.hp : g.sh.ap).split("-"), pt = (them==="home" ? g.sh.hp : g.sh.ap).split("-");
      for(var i=0;i<3;i++){ T.per[i][0] += +ps[i]||0; T.per[i][1] += +pt[i]||0; }

      /* who scored first, and special teams */
      var run = {home:0, away:0}, ph = 0, pa = 0, firstSide = "";
      g.goals.forEach(function(x){
        var m = /(\d+)\D+(\d+)/.exec(x.score || "") || [0,ph,pa];
        var side = (+m[1])>ph ? "home" : "away"; ph = +m[1]; pa = +m[2];
        if(!firstSide) firstSide = side;
        if(x.sit==="PP"){ if(side===us) T.ppf++; else T.ppa++; }
      });
      if(firstSide===us){ T.first++; if(ourScore>theirScore) T.firstWon++; }

      g.pens.forEach(function(x){
        var m = /^([A-Z0-9]+)\s/.exec(x.player || "");
        var c = m ? m[1] : "";
        var ours = code ? c===code : !!CODE[c];
        if(!ours) return;
        T.pim += pensMinutes(x.min);
        T.infr[x.inf] = (T.infr[x.inf]||0) + 1;
      });
    });

    var list = Object.keys(P).map(function(k){ return P[k]; }).filter(function(r){ return r.gp>0; });

    /* the longest run of games with a point */
    list.forEach(function(r){
      var best = 0, cur = 0;
      r.log.forEach(function(p){ cur = p>0 ? cur+1 : 0; if(cur>best) best = cur; });
      r.streak = best;
      r.ppgm = r.gp ? r.pts/r.gp : 0;
    });
    list.forEach(function(r){ T.assists += r.a; });

    return {list:list, team:T, games:gamesUsed, all:all, inSeason:inSeason};
  }

  /* ---------------- small renderers ------------------------- */

  /* the round picture: the site's own illustrated avatar, and the
     member's uploaded photo over it when there is one */
  function face(p, cls){
    return '<div class="ph ph--avatar rk-av '+(cls||"")+'" data-slot="player:'+esc(p.id)+'" data-ph="">'+
      S.avatarSVG(p)+'</div>';
  }
  function sqdot(team){
    return '<span class="sq sq-'+esc(String(team).replace(/\s+/g,"").toLowerCase())+'"></span>';
  }
  function sortBy(k){
    return function(x,y){
      return (y[k]-x[k]) || (y.pts-x.pts) || (y.g-x.g) || x.p.name.localeCompare(y.p.name);
    };
  }
  function tot(list,k){ return list.reduce(function(n,r){ return n+r[k]; },0); }
  function fmt(n){ return (Math.round(n*100)/100).toFixed(2); }

  /* competition ranking: 1, 2, 2, 4 */
  function ranks(list, k){
    var out = [];
    list.forEach(function(r,i){
      out.push(i && r[k]===list[i-1][k] ? out[i-1] : i+1);
    });
    return out;
  }

  /* --- leaders: one hero (top scorer, with sniper and playmaker
         beside it) and a quiet row for the other three --- */
  var LEADERS = [
    {k:"pts",  label:"Top scorer",  unit:"points", ic:"top"},
    {k:"g",    label:"Sniper",      unit:"goals", ic:"sniper"},
    {k:"a",    label:"Playmaker",   unit:"assists", ic:"playmaker"},
    {k:"ppgm", label:"Per game",    unit:"points per game (min. 2 games)", dec:true, min:2, ic:"pergame"},
    {k:"gp",   label:"Iron man",    unit:"games played", ic:"iron"},
    {k:"pim",  label:"Penalty box", unit:"penalty minutes", ic:"pim"}
  ];

  function poolOf(def, list){
    var pool = def.min ? list.filter(function(r){ return r.gp >= def.min; }) : list;
    return pool.filter(function(r){ return r[def.k] > 0; })
               .sort(function(x,y){ return (y[def.k]-x[def.k]) || (y.pts-x.pts) || x.p.name.localeCompare(y.p.name); });
  }
  /* the club-drawn icons sit on a bone disc, so the ink in them
     reads on the dark blocks as well as on paper */
  function icon(name, cls){
    return '<span class="rk-ic '+(cls||"")+'"><img src="assets/stats/'+name+'.png" alt="" width="320" height="320" loading="lazy"></span>';
  }
  function valOf(def, r){ return def.dec ? fmt(r[def.k]) : r[def.k]; }
  function who(p){
    return '<div class="rk-who"><b>'+esc(p.name)+'</b><span>'+sqdot(p.team)+esc(p.team)+'</span></div>';
  }
  function nextLine(def, pool, n){
    var rk = ranks(pool, def.k);
    return pool.slice(1, 1+n).map(function(r,i){
      return '<li><span class="n">'+rk[i+1]+'</span><span class="nm">'+esc(r.p.name)+'</span><span class="v">'+valOf(def,r)+'</span></li>';
    }).join("");
  }

  function heroMain(def, list){
    var pool = poolOf(def, list); if(!pool.length) return "";
    var l = pool[0];
    return '<article class="rk-top">'+
      '<h3 class="rk-top__h">'+icon(def.ic, "rk-ic--m")+esc(def.label)+'</h3>'+
      '<div class="rk-top__m">'+face(l.p, "rk-av--xl")+who(l.p)+'</div>'+
      '<div class="rk-top__f"><span class="n">'+valOf(def,l)+'</span><span class="u">'+esc(def.unit)+'</span></div>'+
      '<ol class="rk-next rk-next--d">'+nextLine(def, pool, 2)+'</ol>'+
    '</article>';
  }
  function heroSide(def, list){
    var pool = poolOf(def, list); if(!pool.length) return "";
    var l = pool[0];
    return '<article class="rk-sd">'+
      '<h3 class="rk-sd__h">'+icon(def.ic, "rk-ic--s")+esc(def.label)+'</h3>'+
      '<div class="rk-sd__m">'+face(l.p, "rk-av--l")+who(l.p)+
        '<div class="rk-sd__f"><span class="n">'+valOf(def,l)+'</span><span class="u">'+esc(def.unit)+'</span></div></div>'+
      '<ol class="rk-next rk-next--d">'+nextLine(def, pool, 1)+'</ol>'+
    '</article>';
  }
  function quiet(def, list){
    var pool = poolOf(def, list); if(!pool.length) return "";
    var l = pool[0];
    return '<article class="rk-q"><span class="n">'+valOf(def,l)+'</span>'+
      '<div><h3>'+esc(def.label)+'</h3><b>'+esc(l.p.name)+'</b><span>'+esc(def.unit)+'</span></div>'+icon(def.ic, "rk-ic--s")+'</article>';
  }
  function leadersHTML(list){
    var D = {}; LEADERS.forEach(function(d){ D[d.k] = d; });
    var main = heroMain(D.pts, list); if(!main) return "";
    return '<div class="rk-hero">'+main+
        '<div class="rk-hero__side">'+heroSide(D.g, list)+heroSide(D.a, list)+'</div></div>'+
      '<div class="rk-quiet">'+[D.ppgm, D.gp, D.pim].map(function(d){ return quiet(d, list); }).join("")+'</div>';
  }

  /* --- the points race: a podium for the first three, slim rows
         for the rest; goals and assists are one bar --- */
  function bar(r, max){
    return '<div class="rk-bar" role="img" aria-label="'+r.g+' goals, '+r.a+' assists">'+
      '<i class="g" style="width:'+Math.round(r.g/max*100)+'%"></i>'+
      '<i class="a" style="width:'+Math.round(r.a/max*100)+'%"></i></div>';
  }
  function podium(r, rank, max, pos){
    return '<li class="rk-pod rk-pod--'+pos+'">'+
      '<span class="rk-pod__rk">'+rank+'</span>'+
      face(r.p, pos===1 ? "rk-av--xl" : "rk-av--l")+
      who(r.p)+
      '<span class="rk-pod__n">'+r.pts+'</span>'+
      '<span class="rk-pod__ga">'+r.g+' goals &middot; '+r.a+' assists</span>'+
      bar(r, max)+
    '</li>';
  }
  function raceRow(r, rank, max){
    return '<li class="rk-row">'+
      '<span class="rk-row__rk">'+rank+'</span>'+
      face(r.p, "rk-av--s")+
      '<div class="rk-row__m">'+
        '<div class="rk-row__t"><b>'+esc(r.p.name)+'</b>'+
          '<span>'+sqdot(r.p.team)+esc(r.p.team)+' &middot; '+r.g+'G '+r.a+'A</span></div>'+
        bar(r, max)+
      '</div>'+
      '<span class="rk-row__n">'+r.pts+'</span></li>';
  }

  /* --- awards: who holds each one, and how many --- */
  function holders(list, k){
    var top = 0;
    list.forEach(function(r){ if(r[k] > top) top = r[k]; });
    if(!top) return null;
    var who = list.filter(function(r){ return r[k]===top; })
                  .sort(function(x,y){ return x.p.name.localeCompare(y.p.name); });
    return {n:top, who:who};
  }
  var AWARDS = [
    {k:"pom",    t:"Player of the match", u:"times named first star", ic:"pom"},
    {k:"gwg",    t:"Clutch",              u:"game-winning goals", ic:"clutch"},
    {k:"opener", t:"Opener",              u:"first goals of a game", ic:"opener"},
    {k:"hat",    t:"Hat tricks",          u:"games with 3+ goals", ic:"hat"},
    {k:"multi",  t:"Multi-point games",   u:"games with 2+ points", ic:"multi"},
    {k:"ppg",    t:"Power play",          u:"power-play goals", ic:"ppg"},
    {k:"eng",    t:"Empty net",           u:"empty-net goals", ic:"eng"},
    {k:"streak", t:"Longest streak",      u:"games in a row with a point", ic:"streak"}
  ];
  function awardRow(def, list){
    var h = holders(list, def.k); if(!h) return "";
    var shown = h.who.slice(0,3).map(function(r){ return esc(r.p.name); }).join(", ");
    if(h.who.length > 3) shown += ' <i>+'+(h.who.length-3)+' more</i>';
    return '<li class="rk-aw"><div class="rk-aw__top">'+icon(def.ic, "rk-ic--l")+'<b class="rk-aw__n">'+h.n+'</b></div>'+
      '<h4 class="rk-aw__t">'+esc(def.t)+'</h4>'+
      '<span class="rk-aw__w">'+shown+'</span>'+
      '<span class="rk-aw__u">'+esc(def.u)+'</span></li>';
  }

  /* --- the team band --- */
  function teamBox(T, squad){
    if(!T.games) return '<p class="rk-empty">No game sheet with a result for '+(squad==="All"?"the club":esc(squad))+' in this season yet.</p>';
    var maxp = 1;
    T.per.forEach(function(p){ maxp = Math.max(maxp, p[0], p[1]); });
    return '<div class="rk-tiles">'+
        tile(T.w+"–"+T.l+"–"+T.d, "won–lost–drawn")+
        tile(T.gf+"–"+T.ga, "goals for–against")+
        tile(fmt(T.gf/T.games).replace(/0$/,""), "goals for / game")+
        tile(fmt(T.ga/T.games).replace(/0$/,""), "against / game")+
      '</div>'+
      '<div class="rk-team__c">'+
        '<div>'+
          '<h4 class="rk-sub">Goals per period</h4>'+
          '<p class="rk-key"><span><i class="us"></i>Our goals</span><span><i class="them"></i>Opponents</span></p>'+
          '<div class="rk-per">'+T.per.map(function(p,i){
            return '<div class="rk-per__r"><b>P'+(i+1)+'</b>'+
              '<div class="rk-per__b"><i class="us" style="width:'+Math.round(p[0]/maxp*100)+'%"></i>'+
              '<i class="them" style="width:'+Math.round(p[1]/maxp*100)+'%"></i></div>'+
              '<span class="rk-per__v"><b>'+p[0]+'</b><em>'+p[1]+'</em></span></div>';
          }).join("")+'</div>'+
        '</div>'+
        '<ul class="rk-notes">'+
          '<li>Scored first in <b>'+T.first+'</b> of '+T.games+' game'+(T.games===1?"":"s")+', and won <b>'+T.firstWon+'</b> of those.</li>'+
          '<li>Power-play goals <b>'+T.ppf+'</b> for, <b>'+T.ppa+'</b> against.</li>'+
          '<li><b>'+T.pim+'</b> penalty minutes'+topInfr(T.infr)+'.</li>'+
        '</ul>'+
      '</div>';
  }
  function tile(n, l){ return '<div class="rk-tile"><b>'+esc(n)+'</b><span>'+esc(l)+'</span></div>'; }
  function topInfr(m){
    var a = Object.keys(m).sort(function(x,y){ return (m[y]-m[x]) || x.localeCompare(y); }).slice(0,4);
    return a.length ? '. Most called: '+a.map(function(k){ return esc(k)+' '+m[k]; }).join(", ") : "";
  }

  /* ---------------- the page -------------------------------- */

  S.renderScoring = function(){
    if(!$("#scoring")) return;                       // only on stats.html

    var st = S.state;
    var season = st.statSeason || "all";
    var f = st.statFilter || "All";
    var sortKey = st.statSort || "pts";
    var TOP = 15;

    var base = build(season, f);
    var seasons = seasonsOf(base.all);
    if(season!=="all" && seasons.indexOf(season)<0) season = st.statSeason = "all";

    /* --- the two filters --- */
    if($("#statseasons")){
      var chips = [["all","All time",base.all.length]].concat(seasons.map(function(s){
        return [s, seasonLabel(s), base.all.filter(function(g){ return g.season===s; }).length];
      }));
      $("#statseasons").innerHTML = chips.map(function(c){
        return '<button class="filt'+(c[0]===season?" on":"")+'" data-sseason="'+esc(c[0])+'">'+esc(c[1])+
          '<i>'+c[2]+'</i></button>';
      }).join("");
    }
    if($("#statfilters")) $("#statfilters").innerHTML = SQUADS.map(function(t){
      var n = build(season, t).list.length;
      return '<button class="filt'+(t===f?" on":"")+'" data-sfilt="'+esc(t)+'">'+esc(t)+'<i>'+n+'</i></button>';
    }).join("");

    var list = base.list, T = base.team;

    /* --- the line at the head of the page --- */
    if($("#scoremeta")) $("#scoremeta").innerHTML =
      '<span>'+base.games+' game'+(base.games===1?"":"s")+'</span>'+
      '<span>'+list.length+' skaters</span>'+
      '<span>'+tot(list,'g')+' goal'+(tot(list,'g')===1?'':'s')+'</span>'+
      '<span>'+tot(list,'a')+' assist'+(tot(list,'a')===1?'':'s')+'</span>';

    var empty = !list.length;
    var show = function(id, on){ var el = $(id); if(el) el.hidden = !on; };
    show("#rkbody", !empty); show("#rkempty", empty);

    /* --- leaders --- */
    if($("#leaders")) $("#leaders").innerHTML = leadersHTML(list);

    /* --- race: the top ten, five down each side --- */
    var ranked = list.slice().sort(sortBy("pts"));
    var rk = ranks(ranked, "pts");
    var max = ranked.length ? Math.max(1, ranked[0].pts) : 1;
    var top = ranked.slice(0,10);
    if($("#race")) $("#race").innerHTML =
      '<ol class="rk-pods">'+top.slice(0,3).map(function(r,i){ return podium(r, rk[i], max, i+1); }).join("")+'</ol>'+
      (top.length>3 ? '<ol class="rk-rows">'+top.slice(3).map(function(r,i){ return raceRow(r, rk[i+3], max); }).join("")+'</ol>' : '');

    /* --- awards and team --- */
    if($("#awards")) $("#awards").innerHTML = AWARDS.map(function(d){ return awardRow(d, list); }).join("");
    if($("#teamstats")) $("#teamstats").innerHTML = teamBox(T, f);

    /* --- the full table, as before but counted from the sheets --- */
    var rows = list.slice().sort(sortKey==="pts" ? sortBy("pts") : sortBy(sortKey));
    var rankOf = {}; ranked.forEach(function(r,i){ rankOf[r.p.id] = rk[i]; });
    var showAll = !!st.statAll;

    var head = [
      {k:"rk",  t:"Rk",     cls:"prk"},
      {k:"no",  t:"#",      cls:"pno"},
      {k:"name",t:"Player", cls:""},
      {k:"pos", t:"Pos",    cls:"ppos"},
      {k:"gp",  t:"GP",     cls:"pnum", sort:1},
      {k:"g",   t:"G",      cls:"pnum", sort:1},
      {k:"a",   t:"A",      cls:"pnum", sort:1},
      {k:"pts", t:"Pts",    cls:"ppts", sort:1},
      {k:"pim", t:"PIM",    cls:"pnum", sort:1}
    ];
    if($("#scorehead")) $("#scorehead").innerHTML = '<tr>'+head.map(function(h){
      var on = h.sort && h.k === sortKey;
      return '<th class="'+h.cls+(h.sort?' sortable':'')+(on?' on':'')+'"'+
        (h.sort?' data-ssort="'+h.k+'" title="Sort by '+esc(h.t)+'"':'')+'>'+
        esc(h.t)+(h.sort?'<i aria-hidden="true"></i>':'')+'</th>';
    }).join("")+'</tr>';

    var shown = showAll ? rows : rows.slice(0, TOP);
    $("#scoring").innerHTML = shown.map(function(r){
      var n = rankOf[r.p.id], posK = r.p.pos.charAt(0);
      return '<tr'+(n<=3?' class="top3"':'')+'>'+
        '<td class="prk">'+n+'</td>'+
        '<td class="pno">'+(String(r.p.no)==="0"?"&mdash;":esc(r.p.no))+'</td>'+
        '<td class="pname">'+esc(r.p.name)+(f==="All"?'<span class="psq">'+esc(r.p.team)+'</span>':'')+'</td>'+
        '<td class="ppos"><span class="pospill pos-'+posK+'">'+posK+'</span></td>'+
        '<td class="pnum'+(sortKey==="gp"?' sorted':'')+'">'+r.gp+'</td>'+
        '<td class="pnum'+(sortKey==="g"?' sorted':'')+'">'+r.g+'</td>'+
        '<td class="pnum'+(sortKey==="a"?' sorted':'')+'">'+r.a+'</td>'+
        '<td class="ppts"><span class="ptsbar" style="--w:'+Math.round(r.pts/max*100)+'%"></span>'+r.pts+'</td>'+
        '<td class="pnum'+(sortKey==="pim"?' sorted':'')+'">'+r.pim+'</td></tr>';
    }).join("");

    if($("#scoremore")) $("#scoremore").innerHTML = rows.length > TOP ?
      '<button class="sshow" data-sshow="1">'+
        (showAll ? 'Show top '+TOP : 'Show all '+rows.length+' skaters')+'</button>' : '';

    if(S.applyPhotos) S.applyPhotos();
  };
})(window.Studs);
