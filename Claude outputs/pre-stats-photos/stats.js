/* ============================================================
   stats.js — the stats page (stats.html).

   Everything here is the club's own live statistics, copied from
   slappingstuds.nl/statistics by tools/sync-stats.js into
   js/live-stats.js (window.Studs.live). Nothing is invented and
   nothing is recounted: the numbers on this page are the numbers
   on the club's site, as of the date shown under the title.

   To refresh:   node tools/sync-stats.js     (then reload)
   To copy:      data/live-stats.json, or data/skaters-*.csv

   Two filters, both kept in S.state:
     statSeason  "all" (all-time) or a season such as "2026/2027"
     statFilter  "All" or a squad ("Studs 1", "Studs 2", "Stallions")

   Replaces S.renderScoring from views.js (this file loads after
   it, and renderAll calls it at run time).
   ============================================================ */

(function(S){
  "use strict";

  var esc = S.esc, $ = S.$;

  var SQUADS = ["All","Studs 1","Studs 2","Stallions"];
  var TEAMKEY = {"All":"all","Studs 1":"team1","Studs 2":"team2","Stallions":"team4"};
  var POS = {G:"Goaltender", LD:"Defence", RD:"Defence", D:"Defence", C:"Forward", LW:"Forward", RW:"Forward"};

  function L(){ return S.live || null; }
  function scopeOf(season, squad){
    var live = L(); if(!live) return null;
    var key = (season==="all" ? "alltime" : season) + "|" + (TEAMKEY[squad] || "all");
    return live.scopes[key] || null;
  }
  function seasonLabel(s){ return s==="all" ? "All time" : s.replace(/\/\d\d/, "–"); }

  /* a player as the avatar and the rows want him: the roster entry
     when the name is on it, else what the live table says */
  var rosterByName = null;
  function personOf(r, squad){
    if(!rosterByName){
      rosterByName = {};
      ((S.state.content||{}).players||[]).forEach(function(p){ rosterByName[p.name] = p; });
    }
    var hit = rosterByName[r.name];
    if(hit) return hit;
    return {id:"live"+(r.id||r.name), no:r.no==null ? "" : String(r.no), name:r.name,
            pos:POS[r.pos] || "Forward", team:squad!=="All" ? squad : "Studs 1"};
  }
  function rowsOf(sc, squad){
    return sc.players.map(function(r){
      var o = {p:personOf(r, squad), raw:r};
      ["gp","g","a","pts","pim","pp","sh","gw","ht","streak"].forEach(function(k){ o[k] = r[k]; });
      o.ppgm = r.ppg;
      return o;
    });
  }

  /* ---------------- small renderers ------------------------- */

  function face(p, cls){
    return '<div class="ph ph--avatar rk-av '+(cls||"")+'" data-slot="player:'+esc(p.id)+'" data-ph="">'+
      S.avatarSVG(p)+'</div>';
  }
  function fmt(n){ return (Math.round(n*100)/100).toFixed(2); }
  function sortBy(k){
    return function(x,y){
      return (y[k]-x[k]) || (y.pts-x.pts) || (y.g-x.g) || x.p.name.localeCompare(y.p.name);
    };
  }
  function ranks(list, k){
    var out = [];
    list.forEach(function(r,i){ out.push(i && r[k]===list[i-1][k] ? out[i-1] : i+1); });
    return out;
  }
  function who(p){
    var sub = p.pos && p.pos!=="Forward" || p.no ? (p.no && String(p.no)!=="0" ? "#"+esc(p.no)+" · " : "")+esc(p.pos||"") : "";
    return '<div class="rk-who"><b>'+esc(p.name)+'</b><span>'+sub+'</span></div>';
  }

  /* --- leaders: the club's own leader cards. The first is the
         hero, the next two sit beside it, the rest are the quiet row --- */
  function pe(row, squad){          // a leader row -> a person
    var live = L(), sc = null, hit = null;
    return personOf({id:row.id, name:row.name, no:null, pos:""}, squad);
  }
  function valText(c, v){ return /per game/.test(c.unit) ? fmt(v) : String(v); }
  function nextLine(c, from, n){
    return c.rows.slice(from, from+n).map(function(r,i){
      return '<li><span class="n">'+(from+i+1)+'</span><span class="nm">'+esc(r.name)+'</span><span class="v">'+valText(c,r.value)+'</span></li>';
    }).join("");
  }
  /* the club-drawn icons (assets/stats/, made with Gemini), keyed by
     the title the club's own statistics use */
  var ICON = {
    "top scorer":"top", "sniper":"sniper", "playmaker":"playmaker",
    "per game":"pergame", "iron man":"iron", "penalty box":"pim",
    "player of the match":"pom", "clutch":"clutch", "opener":"opener",
    "hat tricks":"hat", "multi-point games":"multi", "power play":"ppg",
    "shorthanded":"shorthanded", "longest streak":"chain", "on fire":"streak"
  };
  function icon(title, cls){
    var f = ICON[String(title).toLowerCase()];
    return f ? '<img class="rk-ic '+(cls||"")+'" src="assets/stats/'+f+'.png" alt="" width="320" height="320" loading="lazy">' : "";
  }

  function leadBig(c, squad, first){
    var l = c.rows[0], p = pe(l, squad);
    return '<article class="rk-ld'+(first?' rk-ld--first':'')+'">'+
      '<h3 class="rk-ld__h">'+icon(c.title, "rk-ic--m")+'<span>'+esc(c.title)+'</span></h3>'+
      '<div class="rk-ld__who">'+face(p, "rk-av--m")+'<b>'+esc(l.name)+'</b></div>'+
      '<div class="rk-ld__fig"><span class="n">'+valText(c,l.value)+'</span><span class="u">'+esc(c.unit)+'</span></div>'+
      '<ol class="rk-ld__next">'+nextLine(c, 1, 2)+'</ol>'+
    '</article>';
  }
  function leadSmall(c){
    var l = c.rows[0];
    return '<article class="rk-q">'+icon(c.title, "rk-ic--s")+
      '<div><h3>'+esc(c.title)+'</h3><b>'+esc(l.name)+'</b><span>'+esc(c.unit)+'</span></div>'+
      '<span class="n">'+valText(c,l.value)+'</span></article>';
  }
  function leadersHTML(sc, squad){
    var cs = sc.leaders.filter(function(c){ return c.rows.length; });
    if(!cs.length) return "";
    var html = '<div class="rk-lead">'+cs.slice(0,3).map(function(c,i){ return leadBig(c, squad, i===0); }).join("")+'</div>';
    if(cs.length>3) html += '<div class="rk-quiet">'+cs.slice(3,6).map(leadSmall).join("")+'</div>';
    return html;
  }

  /* --- the points race --- */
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
          '<span>'+r.g+'G '+r.a+'A</span></div>'+
        bar(r, max)+
      '</div>'+
      '<span class="rk-row__n">'+r.pts+'</span></li>';
  }

  /* --- awards, as the club lists them --- */
  function awardRow(a){
    if(!a.who.length) return "";
    var shown = a.who.slice(0,3).map(function(w){ return esc(w.name); }).join(", ");
    if(a.who.length > 3) shown += ' <i>+'+(a.who.length-3)+' more</i>';
    return '<li class="rk-aw"><div class="rk-aw__top">'+icon(a.title, "rk-ic--l")+'<b class="rk-aw__n">'+a.value+'</b></div>'+
      '<h4 class="rk-aw__t">'+esc(a.title)+'</h4>'+
      '<span class="rk-aw__w">'+shown+'</span>'+
      '<span class="rk-aw__u">'+esc(a.unit)+'</span></li>';
  }

  /* --- the team band --- */
  function tile(n, l){ return '<div class="rk-tile"><b>'+esc(n)+'</b><span>'+esc(l)+'</span></div>'; }
  function teamBox(T){
    var maxp = 1;
    T.periods.forEach(function(p){ maxp = Math.max(maxp, p.us, p.them); });
    return '<div class="rk-tiles">'+
        tile(T.record, "won–lost–drawn")+
        tile(T.goals, "goals for–against")+
        tile(T.gfpg, "goals for / game")+
        tile(T.gapg, "against / game")+
      '</div>'+
      '<div class="rk-team__c">'+
        '<div>'+
          '<h4 class="rk-sub">Goals per period</h4>'+
          '<p class="rk-key"><span><i class="us"></i>Our goals</span><span><i class="them"></i>Opponents</span></p>'+
          '<div class="rk-per">'+T.periods.map(function(p){
            return '<div class="rk-per__r"><b>'+esc(p.p)+'</b>'+
              '<div class="rk-per__b"><i class="us" style="width:'+Math.round(p.us/maxp*100)+'%"></i>'+
              '<i class="them" style="width:'+Math.round(p.them/maxp*100)+'%"></i></div>'+
              '<span class="rk-per__v"><b>'+p.us+'</b><em>'+p.them+'</em></span></div>';
          }).join("")+'</div>'+
        '</div>'+
        '<ul class="rk-notes">'+T.notes.map(function(n){ return '<li>'+esc(n)+'</li>'; }).join("")+'</ul>'+
      '</div>';
  }

  /* --- duos and goalies --- */
  function duosHTML(d){
    if(!d.length) return "";
    return '<section class="rk-sec"><div class="rk-sec__h"><h3 class="rk-h">Best duos</h3></div>'+
      '<ul class="rk-awards">'+d.map(function(x){
        return '<li class="rk-aw"><b class="rk-aw__n">'+x.goals+'</b><h4 class="rk-aw__t">'+esc(x.names)+'</h4>'+
          '<span class="rk-aw__u">goals together</span></li>';
      }).join("")+'</ul></section>';
  }
  function goaliesHTML(g){
    if(!g.length) return "";
    return '<section class="rk-sec"><div class="rk-sec__h"><h3 class="rk-h">Goalies</h3></div>'+
      '<div class="ptable-wrap"><table class="ptable scoretable"><thead><tr>'+
        '<th>Goalie</th><th class="pnum">GP</th><th class="pnum">W-L-D</th><th class="pnum">GA</th><th class="pnum">GAA</th><th class="pnum">SO</th>'+
      '</tr></thead><tbody>'+g.map(function(x){
        return '<tr><td class="pname">'+esc(x.name)+'</td><td class="pnum">'+x.gp+'</td><td class="pnum">'+esc(x.wld)+
          '</td><td class="pnum">'+x.ga+'</td><td class="pnum">'+fmt(x.gaa)+'</td><td class="pnum">'+x.so+'</td></tr>';
      }).join("")+'</tbody></table></div></section>';
  }

  /* ---------------- the page -------------------------------- */

  function stamp(live){
    var d = new Date(live.fetched);
    return isNaN(d) ? "" : d.toLocaleString("en-GB", {day:"numeric", month:"short", year:"numeric", hour:"2-digit", minute:"2-digit"});
  }

  S.renderScoring = function(){
    if(!$("#scoring")) return;                       // only on stats.html
    var live = L();
    var show = function(id, on){ var el = $(id); if(el) el.hidden = !on; };
    if(!live){
      $("#scoremeta").innerHTML = "";
      show("#rkbody", false); show("#rkempty", true);
      $("#rkempty").innerHTML = '<p class="rk-empty">No statistics loaded yet. Run <code>node tools/sync-stats.js</code> and reload.</p>';
      return;
    }

    var st = S.state;
    var season = st.statSeason || live.current;
    var f = st.statFilter || "All";
    var sortKey = st.statSort || "pts";
    var TOP = 15;

    if(season!=="all" && live.seasons.indexOf(season)<0) season = st.statSeason = live.current;
    var sc = scopeOf(season, f);
    /* a squad that did not play that season: fall back to the club */
    if(!sc){ f = st.statFilter = "All"; sc = scopeOf(season, f); }

    /* --- the two filters --- */
    if($("#statseasons")){
      var chips = [["all","All time"]].concat(live.seasons.map(function(s){ return [s, seasonLabel(s)]; }));
      $("#statseasons").innerHTML = chips.map(function(c){
        return '<button class="filt'+(c[0]===season?" on":"")+'" data-sseason="'+esc(c[0])+'">'+esc(c[1])+'</button>';
      }).join("");
    }
    if($("#statfilters")) $("#statfilters").innerHTML = SQUADS.filter(function(t){ return scopeOf(season, t); }).map(function(t){
      var n = scopeOf(season, t).players.length;
      return '<button class="filt'+(t===f?" on":"")+'" data-sfilt="'+esc(t)+'">'+esc(t==="All"?"All teams":t)+'<i>'+n+'</i></button>';
    }).join("");

    var list = rowsOf(sc, f);

    /* --- the line at the head of the page --- */
    $("#scoremeta").innerHTML =
      '<span>'+esc(sc.intro || "")+'</span>'+
      '<span>'+list.length+' skaters</span>'+
      '<span>synced '+esc(stamp(live))+'</span>';

    var empty = !list.length;
    show("#rkbody", !empty); show("#rkempty", empty);
    if(empty) return;

    $("#leaders").innerHTML = leadersHTML(sc, f);

    /* --- race: the top ten --- */
    var ranked = list.slice().sort(sortBy("pts"));
    var rk = ranks(ranked, "pts");
    var max = Math.max(1, ranked[0].pts);
    var top = ranked.slice(0,10);
    $("#race").innerHTML =
      '<ol class="rk-pods">'+top.slice(0,3).map(function(r,i){ return podium(r, rk[i], max, i+1); }).join("")+'</ol>'+
      (top.length>3 ? '<ol class="rk-rows">'+top.slice(3).map(function(r,i){ return raceRow(r, rk[i+3], max); }).join("")+'</ol>' : '');

    /* --- awards and team --- */
    var hasTeam = !!(sc.team && sc.team.periods && sc.team.periods.length);
    var aw = sc.awards.map(awardRow).join("");
    show("#awardsec", !!aw);
    $("#awards").innerHTML = aw;
    show("#teamsec", hasTeam);
    $("#teamstats").innerHTML = hasTeam ? teamBox(sc.team) : "";
    if($("#extras")) $("#extras").innerHTML = duosHTML(sc.duos) + goaliesHTML(sc.goalies);

    /* --- the full table: every column the club publishes --- */
    var rows = list.slice().sort(sortKey==="pts" ? sortBy("pts") : sortBy(sortKey));
    var rankOf = {}; ranked.forEach(function(r,i){ rankOf[r.p.id] = rk[i]; });
    var showAll = !!st.statAll;

    var head = [
      {k:"rk",  t:"Rk",   cls:"prk"},
      {k:"no",  t:"#",    cls:"pno"},
      {k:"name",t:"Player", cls:""},
      {k:"pos", t:"Pos",  cls:"ppos"},
      {k:"gp",  t:"GP",   cls:"pnum", sort:1},
      {k:"g",   t:"G",    cls:"pnum", sort:1},
      {k:"a",   t:"A",    cls:"pnum", sort:1},
      {k:"pts", t:"Pts",  cls:"ppts", sort:1},
      {k:"ppgm",t:"P/GP", cls:"pnum", sort:1},
      {k:"pp",  t:"PP",   cls:"pnum", sort:1},
      {k:"sh",  t:"SH",   cls:"pnum", sort:1},
      {k:"gw",  t:"GW",   cls:"pnum", sort:1},
      {k:"ht",  t:"HT",   cls:"pnum", sort:1},
      {k:"pim", t:"PIM",  cls:"pnum", sort:1}
    ];
    $("#scorehead").innerHTML = '<tr>'+head.map(function(h){
      var on = h.sort && h.k === sortKey;
      return '<th class="'+h.cls+(h.sort?' sortable':'')+(on?' on':'')+'"'+
        (h.sort?' data-ssort="'+h.k+'" title="Sort by '+esc(h.t)+'"':'')+'>'+
        esc(h.t)+(h.sort?'<i aria-hidden="true"></i>':'')+'</th>';
    }).join("")+'</tr>';

    function cell(k, v){ return '<td class="pnum'+(sortKey===k?' sorted':'')+'">'+v+'</td>'; }
    var shown = showAll ? rows : rows.slice(0, TOP);
    $("#scoring").innerHTML = shown.map(function(r){
      var n = rankOf[r.p.id], pos = r.raw.pos || "";
      return '<tr'+(n<=3?' class="top3"':'')+'>'+
        '<td class="prk">'+n+'</td>'+
        '<td class="pno">'+(r.raw.no==null?"&mdash;":esc(r.raw.no))+'</td>'+
        '<td class="pname">'+esc(r.p.name)+'</td>'+
        '<td class="ppos">'+(pos ? '<span class="pospill pos-'+esc(pos.charAt(pos.length-1)==="D"?"D":pos.charAt(0))+'">'+esc(pos)+'</span>' : '&mdash;')+'</td>'+
        cell("gp", r.gp)+cell("g", r.g)+cell("a", r.a)+
        '<td class="ppts"><span class="ptsbar" style="--w:'+Math.round(r.pts/max*100)+'%"></span>'+r.pts+'</td>'+
        cell("ppgm", fmt(r.ppgm))+cell("pp", r.pp)+cell("sh", r.sh)+cell("gw", r.gw)+cell("ht", r.ht)+cell("pim", r.pim)+
        '</tr>';
    }).join("");

    $("#scoremore").innerHTML = rows.length > TOP ?
      '<button class="sshow" data-sshow="1">'+
        (showAll ? 'Show top '+TOP : 'Show all '+rows.length+' skaters')+'</button>' : '';

    if(S.applyPhotos) S.applyPhotos();
  };
})(window.Studs);
