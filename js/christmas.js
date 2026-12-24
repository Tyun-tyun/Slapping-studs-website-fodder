/* ============================================================
   christmas.js — draws the lights under the header, the baubles
   beside the page, and the wish in the footer. Decoration only:
   nothing here takes a click. Styles are in css/christmas.css.
   ============================================================ */
(function(){
  "use strict";
  var hdr = document.getElementById("hdr");
  if(!hdr) return;

  var box = document.createElement("div");
  box.className = "xm-lights";
  box.setAttribute("aria-hidden","true");
  hdr.insertBefore(box, hdr.firstChild);     // first, so menus open over it

  var COL = ["#F7C325","#C4283A","#3E9A72"];

  /* The glow is kept apart from the bulbs, in four sheets that fade in
     turn. A sheet is painted once and the graphics card does the fading;
     forty circles fading inside one drawing meant repainting it on
     every frame, on every page. */
  var PHASES = 4, glow;
  function bulb(x,y,tilt,i){
    var c = COL[i%3], a = tilt*Math.PI/180;
    glow[Math.floor((i*1.37)%3.6/3.6*PHASES)] += '<circle cx="'+(x-Math.sin(a)*9).toFixed(1)+'" cy="'+(y+Math.cos(a)*9).toFixed(1)+'" r="17" fill="url(#xmg'+(i%3)+')"/>';
    return '<g transform="translate('+x.toFixed(1)+' '+y.toFixed(1)+') rotate('+tilt.toFixed(1)+')">'+
      '<rect x="-2.2" y="-1" width="4.4" height="4.6" rx="1" fill="#1B1E21"/>'+
      '<path d="M-2.6 3.4C-5.4 7.6-4 13.4 0 15.6 4 13.4 5.4 7.6 2.6 3.4Z" fill="'+c+'"/>'+
      '<path d="M-1.7 6.2C-2.6 8.2-2.4 10-1.6 11.4" stroke="#fff" stroke-opacity=".6" stroke-width="1.1" fill="none" stroke-linecap="round"/></g>';
  }

  /* a bauble on a thread; the middle one carries the club's horse */
  function ball(x,len,r,c,dark,n,logo){
    var y = len+r+5, id = "xmb"+n, w = r*1.12;
    var bw = Math.ceil(r)+6;
    return '<svg class="xm-ball" width="'+bw*2+'" height="'+Math.ceil(y+r+6)+'" viewBox="'+(x-bw)+' 0 '+bw*2+' '+Math.ceil(y+r+6)+'" style="left:'+(x-bw)+'px;animation-delay:-'+(n*2.3)+'s">'+
      '<clipPath id="'+id+'"><circle cx="'+x+'" cy="'+y+'" r="'+r+'"/></clipPath>'+
      '<path d="M'+x+' 0V'+len+'" stroke="#8A7A45" stroke-width="1.2"/>'+
      '<rect x="'+(x-4)+'" y="'+(len-1)+'" width="8" height="7" rx="1.5" fill="#B99625"/>'+
      '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'+
      '<g clip-path="url(#'+id+')">'+
        (logo ? '' : '<path d="M'+(x-r)+' '+(y-r*.18)+'H'+(x+r)+'M'+(x-r)+' '+(y+r*.22)+'H'+(x+r)+'" stroke="'+dark+'" stroke-width="'+(r*.2)+'"/>')+
        '<circle cx="'+(x-r*.45)+'" cy="'+(y-r*.5)+'" r="'+(r*1.25)+'" fill="none" stroke="#000" stroke-opacity=".13" stroke-width="'+(r*.5)+'"/>'+
      '</g>'+
      (logo ? '<image href="assets/logo.svg" x="'+(x-w/2)+'" y="'+(y-w*.56)+'" width="'+w+'" height="'+(w*1.12)+'"/>' : '')+
      '<ellipse cx="'+(x-r*.42)+'" cy="'+(y-r*.5)+'" rx="'+(r*.2)+'" ry="'+(r*.12)+'" transform="rotate(-38 '+(x-r*.42)+' '+(y-r*.5)+')" fill="#fff" fill-opacity=".6"/></svg>';
  }

  var lastW = 0;
  function draw(){
    var W = document.documentElement.clientWidth;
    if(W===lastW) return;
    lastW = W;
    var n = Math.max(3,Math.round(W/(W<700?125:205))), s = W/n, sag = W<700?11:17, per = W<700?4:6;
    var wire = "M0 0", out = "", i = 0;
    glow = []; for(var g=0;g<PHASES;g++) glow.push("");
    for(var k=0;k<n;k++){
      wire += "Q"+(s*(k+.5)).toFixed(1)+" "+sag*2+" "+(s*(k+1)).toFixed(1)+" 0";
      for(var b=0;b<per;b++){
        var t = (b+.5)/per;
        out += bulb(s*(k+t), sag*4*t*(1-t), (t-.5)*-16, i++);
      }
    }
    /* baubles hang in the empty margin beside the page, if there is one */
    var side = "", wrap = document.querySelector("main .wrap, main .lk");
    var edge = wrap ? wrap.getBoundingClientRect().right-parseFloat(getComputedStyle(wrap).paddingRight) : W;
    /* (the history page fills that margin with its rink, the news with its horse) */
    if(W-edge>=88 && !/^(history|news)$/.test(document.body.dataset.page)){
      var m = edge+50;
      side = ball(m-22,62,13,"#F7C325","#111417",1)+ball(m+24,40,12,"#9AA0A2","#F5F0E4",2)+ball(m+8,108,25,document.body.dataset.page==="home"?"#A61E2D":"#111417","#F5F0E4",3,true);
    }
    box.innerHTML = side+glow.map(function(c,j){ return '<svg class="xm-glow" width="'+W+'" height="70" style="animation-delay:-'+(j*3.6/PHASES).toFixed(2)+'s">'+c+'</svg>'; }).join("")+
      '<svg width="'+W+'" height="70"><defs>'+COL.map(function(c,j){
        return '<radialGradient id="xmg'+j+'"><stop offset="0" stop-color="'+c+'" stop-opacity=".75"/><stop offset="1" stop-color="'+c+'" stop-opacity="0"/></radialGradient>';
      }).join("")+'</defs>'+
      '<path d="'+wire+'" fill="none" stroke="#4A4F54" stroke-width="2"/>'+out+'</svg>';
  }
  draw();
  addEventListener("resize",draw);
  addEventListener("load",draw);

  var foot = document.querySelector(".sitefoot .fbot");
  if(foot){
    var p = document.createElement("span"), now = new Date();
    /* the year to come, also when read in the first days of January */
    var year = now.getMonth()>5 ? now.getFullYear()+1 : now.getFullYear();
    p.className = "xm-wish";
    p.textContent = "Merry Christmas and a happy "+year+" from the Studs";
    foot.appendChild(p);
  }
})();

/* ============================================================
   The calendar on the home page is a present: a gold ribbon is tied
   round the berry block. As soon as it scrolls into view the bow comes
   undone and the ribbon is pulled off. Once per page load, and it
   never takes a click. window.StudsRibbon.play() plays it again.
   ============================================================ */
(function(){
  "use strict";
  var box = document.getElementById("calendar");
  if(document.body.dataset.page!=="home" || !box) return;

  var HOLD = .08;      // seconds the bow stays tied once it is seen
  var UNTIE = .24;     // seconds the loops take to slip through the knot
  var PULL = .6;       // seconds the ribbon takes to leave
  var FRONT = [247,195,37], BACK = [193,140,14];
  var started = false, cv, cx, W, H, w, arms, knot, t, raf = 0, last, way;

  function ease(u){ u = u<0?0:u>1?1:u; return u*u*(3-2*u); }
  function rgb(k){            // k: 1 faces us, -1 shows the back
    var a = k>0 ? FRONT : BACK, m = k>0 ? .84+.16*k : .86+.14*-k;
    return "rgb("+a.map(function(v){ return Math.round(v*m); }).join()+")";
  }

  /* a length of ribbon fixed to the knot at its first point */
  function arm(dx,dy,len,tail,bend){
    var n = Math.max(8,Math.round(len/11)), p = [];
    for(var i=0;i<=n;i++){
      var x = knot.x+dx*len*i/n, y = knot.y+dy*len*i/n;
      if(bend && i){          // a tail hangs in a slight curve
        var g = Math.atan2(dy,dx)-bend*(i/n-.35);
        x = p[i-1].x+Math.cos(g)*len/n; y = p[i-1].y+Math.sin(g)*len/n;
      }
      p.push({x:x,y:y,x0:x,y0:y,d:len*i/n});
    }
    return {p:p, dx:dx, dy:dy, len:len, tail:tail};
  }

  function reset(){
    W = box.clientWidth; H = box.clientHeight;
    var d = Math.min(devicePixelRatio||1,2,Math.sqrt(7e6/(W*H)));   // a large block does not need a huge canvas
    cv.width = W*d; cv.height = H*d; cx.setTransform(d,0,0,d,0,0);
    w = Math.max(22,Math.min(46,W*.031));
    var g = (box.querySelector(".calgrid")||box).getBoundingClientRect();
    knot = {x:W/2, y:g.top+g.height*.26-box.getBoundingClientRect().top};
    knot.x0 = knot.x; knot.y0 = knot.y;
    arms = [
      arm(0,-1,knot.y+60), arm(0,1,H-knot.y+60),
      arm(-1,0,knot.x+60), arm(1,0,W-knot.x+60),
      arm(-.62,.78,w*4.1,true,.55), arm(.5,.87,w*3.5,true,-.5)
    ];
    way = W/2+Math.max(knot.x,knot.y,H-knot.y)+60+w*3;
    t = 0;
  }

  /* The knot leaves to the right along one easy curve. Every other
     point stays on its own line until it has been drawn in to where
     the knot was, then follows the same curve: four ends, one ribbon. */
  function out(s,D){          // s px along the curve, D px pulled so far
    var u = Math.min(1,D/260);
    return [knot.x0+s, knot.y0-s*s/W*.16*u+Math.sin(s/W*7-D/W*4)*w*.8*u*Math.min(1,s/200)];
  }
  function pose(){
    var go = t-HOLD-UNTIE*.85, D = 0;
    if(go>0){ var u = Math.min(1.2,go/PULL); D = way*(.22*u+.78*u*u); }
    var k = out(D,D); knot.x = k[0]; knot.y = k[1];
    if(!D) return;
    arms.forEach(function(a){
      var p = a.p, n = p.length-1, i, j, q;
      p.forEach(function(c){
        var u = c.d-D;
        if(a.dx===1) q = out(D+c.d,D);                       // the end that leads
        else if(u<=0) q = out(-u,D);
        else q = [knot.x0+a.dx*u, knot.y0+a.dy*u];
        if(a.tail){ var m = ease(D/a.len); q = out(Math.max(0,D-c.d),D); q = [c.x0+D*(1-m)*.6+(q[0]-c.x0-D*(1-m)*.6)*m, c.y0+(q[1]-c.y0)*m]; }
        c.x = q[0]; c.y = q[1];
      });
      if(a.dy && !a.tail) for(j=0;j<14;j++) for(i=1;i<n;i++){   // round the corner
        p[i].x = (p[i-1].x+p[i].x*2+p[i+1].x)/4; p[i].y = (p[i-1].y+p[i].y*2+p[i+1].y)/4;
      }
    });
  }

  function strip(a,go,shadow){
    var p = a.p, L = [], R = [], K = [], i, n = p.length-1;
    var loose = ease(go/.3);
    for(i=0;i<=n;i++){
      var A = p[Math.max(0,i-2)], B = p[Math.min(n,i+2)], dx = B.x-A.x, dy = B.y-A.y, l = Math.hypot(dx,dy)||1;
      /* loose, it turns a little and shows its edge */
      var tw = loose*Math.min(1,p[i].d/220)*1.05*Math.sin(p[i].d/150-t*5);
      var c = Math.cos(tw), hw = w/2*Math.max(.1,Math.abs(c))*(a.tail?.86:1);
      L.push([p[i].x-dy/l*hw, p[i].y+dx/l*hw]); R.push([p[i].x+dy/l*hw, p[i].y-dx/l*hw]); K.push(c);
    }
    if(a.tail){               // cut on the slant
      var e = p[n], b = p[n-1], q = Math.hypot(e.x-b.x,e.y-b.y)||1;
      L[n][0] += (e.x-b.x)/q*w*.4; L[n][1] += (e.y-b.y)/q*w*.4;
    }
    if(shadow){
      cx.beginPath();
      L.forEach(function(v,j){ cx[j?"lineTo":"moveTo"](v[0],v[1]+w*.16); });
      R.reverse().forEach(function(v){ cx.lineTo(v[0],v[1]+w*.16); });
      cx.fill(); return;
    }
    if(loose===0 && !a.tail){ // taut: one plain band
      cx.fillStyle = rgb(1); cx.beginPath();
      L.concat(R.reverse()).forEach(function(v,j){ cx[j?"lineTo":"moveTo"](v[0],v[1]); });
      cx.fill(); return;
    }
    for(i=0;i<n;i++){
      cx.fillStyle = cx.strokeStyle = rgb((K[i]+K[i+1])/2);
      cx.beginPath(); cx.moveTo(L[i][0],L[i][1]); cx.lineTo(L[i+1][0],L[i+1][1]); cx.lineTo(R[i+1][0],R[i+1][1]); cx.lineTo(R[i][0],R[i][1]); cx.closePath();
      cx.fill(); cx.stroke();                  // the hairline closes the seams
    }
  }

  /* one loop of the bow, long and low; k: 1 tied, 0 pulled through.
     Drawn in ribbon widths, the right one; the left is its mirror */
  function path(m,c){
    cx.beginPath(); cx.moveTo(m[0],m[1]);
    c.forEach(function(q){ cx.bezierCurveTo.apply(cx,q); }); cx.closePath();
  }
  function satin(x0,x1,stops){
    var g = cx.createLinearGradient(x0,0,x1,0);
    stops.forEach(function(q){ g.addColorStop(q[0],q[1]); });
    return g;
  }
  function loop(s,k){
    cx.save(); cx.translate(knot.x,knot.y); cx.scale(s*w*k,w*(.4+.6*k)); cx.rotate(s<0?-.05:-.1);
    cx.fillStyle = satin(0,3.2,[[0,"#B9850C"],[.16,"#E9B31C"],[.5,"#FBCD3B"],[.84,"#F5C024"],[1,"#D49E12"]]);
    path([0,-.15],[[.8,-.9,2.4,-1.08,3,-.42],[3.32,-.04,3.08,.46,2.5,.42],[1.7,.37,.8,.2,0,.2]]);
    cx.fill();
    cx.shadowColor = "transparent";
    cx.fillStyle = satin(.5,2.9,[[0,"#7E5906"],[.6,"#A87809"],[1,"#C08C10"]]);     // the inside, a sliver
    path([.55,0],[[1.2,-.4,2.3,-.62,2.76,-.26],[2.92,-.06,2.7,.12,2.35,.1],[1.7,.07,1.05,.05,.55,0]]);
    cx.fill();
    cx.fillStyle = "rgba(128,84,0,.3)";                                            // folds out of the knot
    path([.1,-.14],[[.5,-.42,.95,-.6,1.4,-.7],[.95,-.52,.55,-.32,.1,-.14]]); cx.fill();
    path([.1,.1],[[.6,.13,1.1,.18,1.6,.27],[1.1,.24,.6,.2,.1,.1]]); cx.fill();
    cx.restore();
  }

  function draw(){
    cx.clearRect(0,0,W,H); cx.lineWidth = 1.2;
    var go = t-HOLD-UNTIE*.85, k = 1-ease((t-HOLD)/UNTIE);
    [[0,1],[2,3],[4,5]].forEach(function(pair){
      cx.fillStyle = "rgba(60,30,0,.28)";
      pair.forEach(function(i){ strip(arms[i],go,true); });
      pair.forEach(function(i){ strip(arms[i],go); });
    });
    cx.save();                // the bow stands clear of the ribbon under it
    cx.shadowColor = "rgba(60,32,0,.4)"; cx.shadowBlur = w*.2; cx.shadowOffsetY = w*.12;
    if(k>.02){ loop(-1,k); loop(1,k); }
    if(knot.x<W+w){
      var kw = w*.36, kh = w*(.36+.06*k);
      cx.translate(knot.x,knot.y);
      cx.fillStyle = satin(-kw,kw,[[0,"#C48F0F"],[.3,"#F7C325"],[.55,"#FDD249"],[1,"#C9940F"]]);
      path([-kw*.8,-kh],[[-kw*.3,-kh*1.12,kw*.3,-kh*1.12,kw*.8,-kh],[kw*1.12,-kh*.4,kw*1.12,kh*.4,kw*.8,kh],[kw*.3,kh*1.12,-kw*.3,kh*1.12,-kw*.8,kh],[-kw*1.12,kh*.4,-kw*1.12,-kh*.4,-kw*.8,-kh]]);
      cx.fill();
    }
    cx.restore();
  }

  function done(){ return t>HOLD+UNTIE*.85+PULL*1.08; }
  function end(){ cancelAnimationFrame(raf); raf = 0; if(cv) cv.remove(); cv = null; }
  function run(sec){ t += sec; pose(); draw(); }
  function tick(now){
    run(Math.min(.05,Math.max(0,now-last)/1000)); last = now;
    if(done()) end(); else raf = requestAnimationFrame(tick);
  }
  function open(){
    end();
    cv = document.createElement("canvas"); cv.className = "xm-ribbon"; cv.setAttribute("aria-hidden","true");
    cx = cv.getContext("2d"); box.appendChild(cv);
    reset(); draw();
  }
  function pull(){ started = true; last = performance.now(); raf = requestAnimationFrame(tick); }
  function look(){            // as soon as the top of the block shows
    if(started || !cv) return;
    var b = box.getBoundingClientRect();
    if(b.top<innerHeight*.78 && b.bottom>innerHeight*.2) pull();
  }
  window.StudsRibbon = {play:function(){ open(); pull(); }, open:function(){ started = true; open(); }, run:function(s){ run(s); return done(); }};

  if(matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  open();
  addEventListener("scroll",look,{passive:true});
  addEventListener("load",look);
  /* another month or another width: tie it again to fit */
  new ResizeObserver(function(){ if(!cv) return; if(started){ if(box.clientWidth!==W) end(); } else { reset(); draw(); look(); } }).observe(box);
})();

/* ============================================================
   The firs above the footer, brought to life.
   - Santa's sleigh flies over: the club's horse leads the reindeer,
     Santa holds a hockey stick. At the top of the arc he is brought
     down, by a missile or by a can of beer. A click on him before
     that lets a present go.
   - A Zamboni drives through, between the two rows of trees.
   - A curly boy on a bike puts his stick through his own wheel.
   - A burglar at an old Dutch house walks into a giant puck.
   - The club's minibus takes the team to a game.
   - A tree shakes off its snow when touched. In some a puck is stuck.
   Black silhouettes, with bone and gold for the details.
   They pass in turn and rarely: the first when the trees are first
   seen, then one in every two to four minutes (RARE).
   ============================================================ */
(function(){
  "use strict";
  var foot = document.querySelector(".sitefoot");
  if(document.body.dataset.page==="admin" || !foot) return;
  var still = matchMedia("(prefers-reduced-motion:reduce)").matches;
  if(still) return;

  var SKY = 190;            // px of air above the trees (css: .xm-woods)
  var RARE = [2,4];         // minutes between one passing and the next, on all pages together
  var INK = "#08090A", GREY = "#9AA0A2", BONE = "#F5F0E4", GOLD = "#F7C325";
  var GROUND = "#0E2B22", FAR = "#B9A596";      // the footer and the front trees; the trees behind
  var LOW = document.body.dataset.page!=="home"; // elsewhere the text ends close above the trees
  var NS = "http://www.w3.org/2000/svg";

  var box = document.createElement("div");
  box.className = "xm-woods"; box.setAttribute("aria-hidden","true");
  box.innerHTML = '<svg class="xm-row"></svg><svg class="xm-mid"></svg><svg class="xm-row"></svg><svg class="xm-sky"></svg>';
  var layer = box.children, mid = layer[1], sky = layer[3], rows = [], W, F, seen = false, busy = false, timer = 0;

  /* ---- drawings, all facing right ---- */
  function legs(){          // two pairs; the far one a little behind
    var fore = "M37.5 28L45.5 29C46 35 47 39 50 43L54.5 51.5L51.5 53L46 46C42 41 39 36 37.5 28Z",
        hind = "M7 28L18 31C17 36 14.5 38 12 41L10.5 46L7 53.5L3.8 52.5L7 44.5C8 39 6 34 7 28Z";
    return '<path data-leg="f0" d="'+fore+'"/><path data-leg="f1" d="'+fore+'"/><path data-leg="h0" d="'+hind+'"/><path data-leg="h1" d="'+hind+'"/>';
  }
  function deer(){
    return legs()+
      '<path d="M6 29C7 23 16 21.500 25 22.500C33 23.300 37 21 40.500 15.500L45 8.500C46.500 5.800 49.500 5 52.500 6L60 9.800C62 11 61.300 13.300 59 13.400L52.500 14C51 19 49.500 24 47 29C44.500 34 39 35 33 33.800C26 32.600 20 33.500 15 35.500C9.500 36.800 5.300 34 6 29Z"/>'+
      '<path d="M8 25.500L1.500 21.500L5.500 30ZM47.500 7.800L41.500 6.200L46 11Z"/>'+
      '<path d="M49.500 6C49-1 45-5 38.500-7.500M48.200-.5C50-3 50.500-5.500 50.200-9M44.500-4.600C45.500-7 45.300-9 44.300-12M50.500 6C52 2 54.500 0 57.500-2.500" fill="none" stroke="'+INK+'" stroke-width="1.7" stroke-linecap="round"/>';
  }
  function horse(){
    return legs()+
      '<path d="M5 28C6 21 16 19.500 25 21C32 22 36 19 39.500 12.500L43.500 4.500C45 1.500 48 .8 50.500 2.200L62 11.500C63.500 13.200 62.300 15.600 60 15.400L53 13.500C52.300 19 51 25 48 30C45 35 39 35.800 33 34.400C26 33 20 34 15 36C9 37.300 4.300 34 5 28Z"/>'+
      '<path d="M46.500 3.500L47-2.500L50.500 2.500Z"/>'+                                                   // ear
      '<path d="M48 .5C42-2 37 0 33.500 4.500L36.500 4.500C32.500 7 30 10 28 14.500L31.500 13.500C29.500 16 28 18.500 26.500 22L38 20Z"/>'+   // mane
      '<path d="M7 23.500C-1 19.500-7 21-14 27C-9 26-7 27-9.500 31C-4 28 1 29 6 31Z"/>'+                 // tail
      '<path d="M53 4.500L50.500 13M45.500 8.500L52.500 11.500" stroke="'+GOLD+'" stroke-width="1.100" fill="none"/>'; // bridle
  }
  var HAT = '<path d="M40-6C41-15 47-18 52-14C54-12 54-9 54-6Z"/><path d="M44-15.500C38-18 33-15 31.500-9.500L36-10C37-12 39-12 41-10Z"/>'+
      '<circle cx="32.500" cy="-8.500" r="2.600" fill="'+BONE+'"/>';
  function sleigh(){
    return '<path d="M12 20C4 5 8-6 18-9L15.500-14.500L26-14.500L23.500-9C34-5 36 8 32 23Z" fill="'+GREY+'"/>'+
      '<path d="M16-9.500H25.500" stroke="'+GOLD+'" stroke-width="2" stroke-linecap="round"/>'+
      '<path d="M50 9L57-6" stroke="'+INK+'" stroke-width="6" stroke-linecap="round"/>'+                 // the arm with the stick
      '<path d="M50.500 7L68-31C69-33 71-33.500 73-32.500L80-29" fill="none" stroke="'+INK+'" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/>'+
      '<path d="M72.500-32.700L80-29" stroke="'+BONE+'" stroke-width="2.800" stroke-linecap="round"/>'+
      '<path d="M35 30C32 14 36 3 45 2C54 3 58 14 57 30Z"/>'+
      '<circle cx="47" cy="-6" r="6"/><g data-hat="">'+HAT+'</g><path d="M39.500-5.500H54.500" stroke="'+BONE+'" stroke-width="3.400" stroke-linecap="round"/>'+
      '<path d="M43-3.500H54.500C57 3 55 10 50 12.500C45 11 42 5 43-3.500Z" fill="'+BONE+'"/><circle cx="54.500" cy="-.8" r="1.900"/>'+
      '<path d="M46 14L62 19" stroke="'+INK+'" stroke-width="6" stroke-linecap="round"/>'+
      '<path d="M4 13C2 27 8 39 20 41L58 41C71 41 80 33 78 22C77 16 69.500 16.500 70 22.500C70.300 28 64 29.500 57 28.500C47 27 42 28 36 25C28 21 21 22 16 13.500C12 6.500 5 6 4 13Z"/>'+
      '<path d="M9 20C13 31 20 34.500 30 34.500H58C66 34.500 72 31 74 24" fill="none" stroke="'+GOLD+'" stroke-width="1.300"/>'+
      '<path d="M0 52H66C81 52 89 45 87 36M19 40L16 52M52 40L55 52" fill="none" stroke="'+INK+'" stroke-width="2.600" stroke-linecap="round"/>';
  }
  var STEP = 66, LONG = 110+STEP*4;
  function train(){
    var s = '<path data-trace="" d="M64 19L138 20" fill="none" stroke="'+INK+'" stroke-width="1.100"/><path d="M138 20H'+(138+STEP*3)+'" fill="none" stroke="'+INK+'" stroke-width="1.100"/>';
    for(var i=0;i<4;i++) s += '<g data-beast="'+i+'" data-x="'+(96+STEP*i+(i===3?14:0))+'">'+(i===3?horse():deer())+'</g>';
    return s;
  }
  function zamboni(){
    return '<defs><linearGradient id="xmbeam"><stop offset="0" stop-color="'+GOLD+'" stop-opacity=".6"/><stop offset="1" stop-color="'+GOLD+'" stop-opacity="0"/></linearGradient>'+
      '<linearGradient id="xmwet"><stop offset="0" stop-color="'+BONE+'" stop-opacity="0"/><stop offset="1" stop-color="'+BONE+'" stop-opacity=".9"/></linearGradient></defs>'+
      '<path d="M88 25L170 14V50H88Z" fill="url(#xmbeam)"/><rect x="-190" y="48.600" width="194" height="1.600" fill="url(#xmwet)"/>'+
      '<path d="M0 49L3 40L14 33V24H33L36 16H42L43 7C43 5 44 4 46 4L81 7C83 7 84 8 84.500 10L88 23V43H14L10 49Z"/>'+
      '<path d="M18 25C17 14 20 8 25.500 8C31 8 33 14 33 25Z"/><circle cx="26" cy="2.500" r="4.800"/>'+
      '<path d="M20.500 1C21-5 31-5 31.500 1Z" fill="'+GREY+'"/><circle cx="26" cy="-4.500" r="1.900" fill="'+BONE+'"/>'+
      '<path d="M28 13L37 14M36 10L39 17" stroke="'+INK+'" stroke-width="2.600" stroke-linecap="round"/>'+
      '<path d="M17 30H87.500" stroke="'+BONE+'" stroke-width="2"/><path d="M17 33.500H88" stroke="'+GOLD+'" stroke-width="1.500"/>'+
      '<circle cx="29" cy="43" r="7.500"/><circle cx="72" cy="43" r="7.500"/><circle cx="29" cy="43" r="3" fill="'+GREY+'"/><circle cx="72" cy="43" r="3" fill="'+GREY+'"/>'+
      '<circle cx="86.500" cy="26" r="2.300" fill="'+GOLD+'"/>';
  }

  /* ---- the trees, one by one, so that each can shake ---- */
  function plant(){
    W = box.clientWidth; F = box.clientHeight-SKY;
    var k = F/90, tile = 1370*k;
    rows.forEach(function(r){
      var s = "";
      for(var x=r.shift-(r.shift>0?tile:0); x<W; x+=tile)
        s += '<g transform="translate('+x.toFixed(1)+' '+(SKY+5*k).toFixed(1)+') scale('+k.toFixed(4)+')">'+r.trees.map(function(d){ return '<path class="xm-fir" d="'+d+'"/>'; }).join("")+'</g>';
      r.el.innerHTML = s; r.el.setAttribute("fill",r.fill);
    });
  }
  function el(tag,attr){ var e = document.createElementNS(NS,tag); for(var k in attr) e.setAttribute(k,attr[k]); sky.appendChild(e); return e; }
  function drop(e,from,to,ms,ease){
    var a = e.animate([from,to],{duration:ms,easing:ease||"cubic-bezier(.4,0,.9,.6)",fill:"forwards"});
    a.onfinish = function(){ e.remove(); };
    return a;
  }
  function shake(tree,hard){
    if(!hard && tree.classList.contains("is-shaken")) return;
    tree.classList.remove("is-shaken"); tree.getBoundingClientRect(); tree.classList.add("is-shaken");
    var b = tree.getBoundingClientRect(), o = box.getBoundingClientRect(), n = hard ? 16 : 7;
    for(var i=0;i<n;i++){
      var h = Math.random(), x = b.left-o.left+b.width*(.5+(Math.random()-.5)*(.25+h*.8)), y = b.top-o.top+b.height*(.08+h*.6);
      drop(el("circle",{cx:x,cy:y,r:(1+Math.random()*1.7).toFixed(1),fill:BONE}),
        {transform:"none",opacity:1},{transform:"translate("+((Math.random()-.5)*22).toFixed(1)+"px,"+(o.height-y).toFixed(1)+"px)",opacity:.3},500+Math.random()*600);
    }
    if(hard && Math.random()<.3){                    // there it is
      var px = b.left-o.left+b.width/2, py = b.top-o.top+b.height*.35, side = Math.random()<.5?-1:1;
      var p = el("rect",{x:px-6,y:py-2.5,width:12,height:5,rx:1.5,fill:INK,stroke:BONE,"stroke-width":1});
      p.style.transformBox = "fill-box"; p.style.transformOrigin = "center";
      p.animate([{transform:"none"},{transform:"translate("+side*b.width*.55+"px,-14px) rotate("+side*70+"deg)",offset:.3,easing:"ease-in"},{transform:"translate("+side*b.width*.95+"px,"+(o.height-py+8)+"px) rotate("+side*300+"deg)"}],{duration:900,easing:"ease-out"}).onfinish = function(){ p.remove(); };
    }
  }
  function under(x){                                 // the front tree nearest to x
    var best = null, d = 1e9, o = box.getBoundingClientRect().left;
    rows[1] && rows[1].el.querySelectorAll(".xm-fir").forEach(function(t){
      var b = t.getBoundingClientRect(), q = Math.abs(b.left+b.width/2-o-x);
      if(q<d){ d = q; best = t; }
    });
    return d<40 ? best : null;
  }

  /* ---- the sleigh. It climbs in an arc and is brought down at the top:
          by a missile (flak) or by a can of beer (beer). The sleigh goes
          down behind the trees, the team gallops on without it ---- */
  var team, beasts, size, at = {x:0,y:0};
  var SNOW = LOW ? "#C3C9CB" : BONE;
  function gallop(t,wild){
    beasts.forEach(function(b){
      var a = t*(wild?19:13)-b.i*(wild?1.700:.9), s = Math.sin(a);
      b.g.setAttribute("transform","translate("+(b.x+(wild||0)*b.i*7)+" "+(Math.sin(a+.6)*(wild?5:2.4)).toFixed(2)+") rotate("+(-s*(wild?7:3.5)).toFixed(2)+" 28 30)");
      b.f0.setAttribute("transform","rotate("+(-22+s*34).toFixed(1)+" 41 29)");
      b.f1.setAttribute("transform","rotate("+(-22+Math.sin(a-.7)*34).toFixed(1)+" 41 29)");
      b.h0.setAttribute("transform","rotate("+(20-s*32).toFixed(1)+" 12 30)");
      b.h1.setAttribute("transform","rotate("+(20-Math.sin(a-.7)*32).toFixed(1)+" 12 30)");
    });
  }
  function harness(){
    size = Math.max(.6,F/82);
    team = put2(mid,'<rect x="-6" y="-34" width="'+(LONG+10)+'" height="92" fill="transparent"/>'+train());
    team.setAttribute("class","xm-team");
    beasts = [].map.call(team.querySelectorAll("[data-beast]"),function(g,i){
      var b = {g:g,i:i,x:+g.dataset.x};
      g.querySelectorAll("[data-leg]").forEach(function(l){ b[l.dataset.leg] = l; });
      return b;
    });
  }
  function gift(s,fill){ return '<rect x="'+(-s/2)+'" y="'+(-s/2)+'" width="'+s+'" height="'+s+'" rx="1" fill="'+fill+'"/><path d="M0 '+(-s/2)+'V'+s/2+'M'+(-s/2)+' 0H'+s/2+'M0 '+(-s/2)+'l-4-4M0 '+(-s/2)+'l4-4" stroke="'+INK+'" stroke-width="1.800" stroke-linecap="round"/>'; }
  function present(){
    var x = at.x+8*size, y = at.y+30*size, end = SKY+F*.72, dx = 70*size, g = el("g",{}), way = [], n = 14;
    g.innerHTML = '<g transform="translate('+x+' '+y+')">'+gift(13*Math.max(.8,size),GOLD)+'</g>';
    for(var i=0;i<=n;i++){ var u = i/n; way.push({transform:"translate("+(dx*u)+"px,"+((end-y)*u*u)+"px)"}); }
    g.animate(way,{duration:750}).onfinish = function(){ g.remove(); var t = under(x+dx); if(t) shake(t,true); };
  }
  /* ---- small helpers ---- */
  function put2(host,html){ var g = document.createElementNS(NS,"g"); g.setAttribute("fill",INK); g.innerHTML = html; host.appendChild(g); return g; }
  function clamp(v,a,b){ return v<a?a:v>b?b:v; }
  function smooth(u){ u = clamp(u,0,1); return u*u*(3-2*u); }
  function off(e){ if(e._off!==true){ e._off = true; e.setAttribute("display","none"); } }
  function set(e,x,y,k,r,o){
    if(o!==undefined && o<=0){ off(e); return; }
    if(e._off!==false){ e._off = false; e.removeAttribute("display"); }
    e.setAttribute("transform","translate("+x.toFixed(1)+" "+y.toFixed(1)+") scale("+Math.max(0,k).toFixed(3)+") rotate("+(r||0).toFixed(1)+")"); o = clamp(o===undefined?1:o,0,1).toFixed(2); if(e._o!==o){ e._o = o; e.setAttribute("opacity",o); }
  }
  function bez(a,c,b,p){ var q = 1-p; return [q*q*a[0]+2*q*p*c[0]+p*p*b[0], q*q*a[1]+2*q*p*c[1]+p*p*b[1]]; }
  function many(host,n,html){ var g = put2(host,""), i; for(i=0;i<n;i++) g.insertAdjacentHTML("beforeend",'<g display="none">'+html(i)+'</g>'); return g; }
  function pen(w,c){ return 'fill="none" stroke="'+(c||INK)+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"'; }
  /* two bones from (x,y) to (X,Y); side says which way the joint points */
  function bones(e,x,y,X,Y,l,side,toe){
    var dx = X-x, dy = Y-y, d = Math.hypot(dx,dy)||1, m = Math.min(1,(2*l-.2)/d); dx *= m; dy *= m; d *= m;
    var h = Math.sqrt(Math.max(0,l*l-d*d/4))*side;
    e.setAttribute("d","M"+x.toFixed(1)+" "+y.toFixed(1)+"L"+(x+dx/2+dy/d*h).toFixed(1)+" "+(y+dy/2-dx/d*h).toFixed(1)+"L"+(x+dx).toFixed(1)+" "+(y+dy).toFixed(1)+(toe||""));
  }
  /* the clearest spot between the front trees, from a to b */
  function gap(a,b){
    var o = box.getBoundingClientRect().left, best = (a+b)/2, room = -1, x, trees = [];
    if(rows[1]) rows[1].el.querySelectorAll(".xm-fir").forEach(function(t){ var q = t.getBoundingClientRect(); trees.push([q.left-o,q.right-o]); });
    for(x=a;x<=b;x+=5){
      var d = 1e9; trees.forEach(function(t){ d = Math.min(d,x<t[0]?t[0]-x:x>t[1]?x-t[1]:0); });
      if(d>room){ room = d; best = x; }
    }
    return best;
  }

  function shot(kind){
    var flak = kind==="flak", ground = SKY+F;
    var gear = put2(mid,""), trail = many(mid,flak?46:0,function(){ return '<circle r="5" fill="'+GREY+'"/>'; });
    var wake = many(mid,24,function(i){ return flak ? '<circle r="6" fill="'+(i%3?GREY:INK)+'"/>' : '<circle r="2.200" fill="'+(i%4?GOLD:BONE)+'"/>'; });
    harness();
    var sled = put2(mid,sleigh()), hatOn = sled.querySelector("[data-hat]");
    var L = LONG*size, v = clamp((W+L)/4.2,190,430), hx = W*(W<700?.48:.54), th = (hx+L)/v, fall = 1.350;
    function height(X){ return F*(LOW?-.55:-.25)+24*size+Math.sin(Math.PI/2*clamp((X+L)/(hx+L),0,2))*F*(LOW?1.050:1.450); }
    function place(x){
      var a = -Math.atan2(height(x+L*.1)-height(x-L*.1),L*.2)*.7;
      return {x:x, y:ground-height(x)-24*size, a:a};
    }
    function hang(e,p){ e.setAttribute("transform","translate("+p.x.toFixed(1)+" "+p.y.toFixed(1)+") scale("+size+") rotate("+(p.a*57.3).toFixed(2)+" 48 40)"); }
    var p0 = place(hx), c = Math.cos(p0.a), n = Math.sin(p0.a), hit = [p0.x+(48-6*c+20*n)*size, p0.y+(40-6*n-20*c)*size];
    var up = 95*size, g = 2*(ground+62*size-hit[1]+up*fall)/fall/fall;
    function down(d){ return [hit[0]+v*.55*d, hit[1]-up*d+g*d*d/2]; }

    /* what hits it */
    var from = W<700 ? gap(32,56) : gap(W*.05,W*.15), k = Math.max(.7,size*1.150), gone = th-(flak?1.150:.95), aim = flak?hit:[hit[0]+4*size,hit[1]-24*size], muzzle, bend, tube, thing;
    if(flak){
      gear.innerHTML = '<g data-p="tube"><path d="M-46-10.500H6V.5H-46Z"/><path d="M-46-5H4" stroke="'+GREY+'" stroke-width="1.200"/><path d="M-40-10.500V.5M-22-10.500V.5M-4-10.500V.5" stroke="'+GREY+'" stroke-width="1.600"/></g>'+
        '<path d="M-44-9L-42-19C-41.500-21.500-40-22.500-38-22.500H-27V-13H40V-7H-44Z"/><path d="M-39.500-19.500H-31V-14.500H-41Z" fill="'+GOLD+'"/><path d="M14-13L20-21H30L34-13Z"/>'+
        [-34,-18,12,28].map(function(x){ return '<circle cx="'+x+'" cy="-6" r="6.200"/><circle cx="'+x+'" cy="-6" r="2.400" fill="'+GREY+'"/>'; }).join("");
      tube = gear.querySelector("[data-p]");
      var A = 38/57.3;                              // how steep the tubes stand
      muzzle = [from+(46*Math.cos(A)-24)*k, ground-(19+46*Math.sin(A))*k];
      bend = [muzzle[0]+Math.max(24,muzzle[1]-hit[1]-6)/Math.tan(A), Math.min(hit[1]+6,muzzle[1]-24*Math.tan(A))];   // up, then level behind him
      thing = put2(sky,'<path d="M-13-2.300H7L14 0L7 2.300H-13Z"/><path d="M7-2.300L14 0L7 2.300Z" fill="'+BONE+'"/><path d="M-13-2L-17-5.500H-13L-8-2ZM-13 2L-17 5.500H-13L-8 2Z"/><path data-p="fire" d="M-13-2L-26 0L-13 2Z" fill="'+GOLD+'"/>');
    }else{
      muzzle = [from,ground+14]; bend = [from+(hit[0]-from)*.5, aim[1]-F*(LOW?.8:1.200)];
      thing = put2(sky,'<g data-p="can"><path d="M-6.500-9.500L-5-12H5L6.500-9.500V9.500L5 12H-5L-6.500 9.500Z" fill="'+GOLD+'" stroke="'+INK+'" stroke-width="1.500" stroke-linejoin="round"/><path d="M-5-11.800H5M-5 11.800H5" stroke="'+GREY+'" stroke-width="2"/><path d="M-6-5H6V5H-6Z" fill="'+BONE+'"/><path d="M-3.500-1.500H3.500M-2 1.800H2" stroke="'+INK+'" stroke-width="1.500"/></g>'+
        '<g data-p="flat" opacity="0"><path d="M-7-6L-4-8L5-6L7-3L4 0L7 4L4 7L-5 6L-7 3L-4 0Z" fill="'+GOLD+'" stroke="'+INK+'" stroke-width="1.500" stroke-linejoin="round"/><path d="M-4 0H4" stroke="'+BONE+'" stroke-width="2.400"/></g>');
    }

    /* what comes off it */
    var burst = put2(sky,flak ? '<path d="M0-34L7-15L23-25L17-8L36-4L19 5L28 20L10 14L4 33L-5 15L-21 25L-16 8L-35 5L-18-5L-27-20L-9-14Z" fill="'+GOLD+'"/><path d="M0-19L5-7L15-11L10 0L17 7L5 7L0 18L-5 7L-17 8L-9 0L-15-11L-5-7Z" fill="'+BONE+'"/>' : '<circle r="19" fill="'+GOLD+'"/><circle cx="-7" cy="-7" r="11" fill="'+BONE+'"/><circle cx="8" cy="-4" r="9" fill="'+BONE+'"/><circle cx="0" cy="7" r="9" fill="'+BONE+'"/>');
    var bits = many(sky,flak?12:26,function(i){ return flak ? '<path d="M-4-1.500L4-2.500L2 2.500Z"/>' : '<circle r="'+(2+i%4)+'" fill="'+(i%2?GOLD:BONE)+'"/>'; });
    var gifts = many(mid,5,function(i){ return gift(12,[GOLD,BONE,GREY][i%3]); });
    var snow = many(mid,18,function(i){ return '<circle r="'+(2+i%3)+'" fill="'+SNOW+'"/>'; });
    var hat = put2(sky,'<g transform="translate(-44 7)">'+HAT+'<path d="M39.500-5.500H54.500" stroke="'+BONE+'" stroke-width="3.400" stroke-linecap="round"/></g>');
    var tree = under(hit[0]-30*size), rest = [hit[0]-30*size,ground-F*.5], land = down(fall), hatched = false;
    if(tree){ var b = tree.getBoundingClientRect(), o = box.getBoundingClientRect(); rest = [b.left-o.left+b.width/2, b.top-o.top+1]; }

    team.addEventListener("click",function(){ if(team.dataset.free===undefined) present(); });
    sled.setAttribute("class","xm-team"); sled.addEventListener("click",function(){ if(team.dataset.free===undefined) present(); });
    var parts = [gear,trail,wake,sled,team,thing,burst,bits,gifts,snow,hat], trace = team.querySelector("[data-trace]");

    return {T:th+3.300, end:function(){ parts.forEach(function(e){ e.remove(); }); }, pose:function(u,t,live){
      var d = t-th, i, p, a, q;
      /* the flight */
      if(d<0){ p = place(-L+v*t); at.x = p.x; at.y = p.y; hang(sled,p); hang(team,p); gallop(t); }
      else{
        team.dataset.free = "";
        p = place(Math.min(W*2,hx+v*d*(1+Math.min(.7,d*.8)))); hang(team,p); gallop(t,Math.min(1,d*3));
        q = down(Math.min(d,fall+.2));
        sled.setAttribute("transform","translate("+q[0].toFixed(1)+" "+q[1].toFixed(1)+") scale("+size+") rotate("+(p0.a*57.3+smooth(d/.25)*20+Math.max(0,d-.08)*(flak?330:-290)).toFixed(1)+") translate(-42 -20)");
      }
      trace.setAttribute("visibility",d<0?"visible":"hidden");
      hatOn.setAttribute("visibility",d<.12?"inherit":"hidden");
      sled.setAttribute("visibility",d<fall+.15?"visible":"hidden");

      /* the shot */
      if(flak){
        var rise = smooth(t/.5)*(1-smooth((d-1.300)/.6));
        gear.setAttribute("transform","translate("+from.toFixed(1)+" "+(ground+(1-rise)*70*k+(t>gone?Math.sin(Math.min(1,(t-gone)*5)*Math.PI)*3:0)).toFixed(1)+") scale("+(-k)+" "+k+")");
        tube.setAttribute("transform","translate(24 -15) rotate("+(38*smooth((t-.45)/.5)).toFixed(1)+")");
      }
      var s = (t-gone)/(th-gone), run = flak ? Math.pow(clamp(s,0,1),1.350) : clamp(s,0,1);
      if(s<=0) thing.setAttribute("visibility","hidden");
      else if(s<1){
        thing.setAttribute("visibility","visible");
        q = bez(muzzle,bend,aim,run); a = bez(muzzle,bend,aim,Math.min(1,run+.02)); p = bez(muzzle,bend,aim,Math.max(0,run-.02));
        set(thing,q[0],q[1],k*(flak?1.350:1.200),flak?Math.atan2(a[1]-p[1],a[0]-p[0])*57.3:-t*620);
      }else if(flak) thing.setAttribute("visibility","hidden");
      else{ thing.setAttribute("visibility","visible"); set(thing,aim[0]-95*k*d,aim[1]-110*k*d+330*k*d*d,k*1.200,d*520,2.200-d*1.400); }
      if(!flak){ thing.children[0].setAttribute("opacity",s<1?1:0); thing.children[1].setAttribute("opacity",s<1?0:1); }
      [].forEach.call(trail.children,function(e,i){
        var f = i/46, age = t-(gone+(th-gone)*Math.pow(f,1/1.350)); q = bez(muzzle,bend,aim,f);
        if(age<0) off(e); else set(e,q[0]+Math.sin(i*2.300)*3,q[1]-age*7,k*(.45+age*.95),0,.85-age*.62);
      });

      /* the hit and the way down */
      if(d<0) off(burst); else set(burst,aim[0],aim[1],k*(.35+.75*Math.min(1,d/.11)+d*.4),d*30,1-(d-.16)/.2);
      [].forEach.call(bits.children,function(e,i){
        var w = i*2.399, r = (90+(i*37)%90)*k;
        if(d<0) off(e); else set(e,hit[0]+Math.cos(w)*r*d*1.300,hit[1]+(Math.sin(w)*r-50*k)*d+190*k*d*d,k,d*500+i*40,1.500-d*1.300);
      });
      [].forEach.call(gifts.children,function(e,i){
        if(d<0) off(e); else set(e,hit[0]+(i-1.600)*46*k*d,hit[1]-(70+(i*31)%60)*k*d+250*k*d*d,size*(.85+(i%2)*.25),d*(i%2?260:-210));
      });
      [].forEach.call(wake.children,function(e,i){
        var f = i/24*fall, age = d-f; q = down(f);
        if(age<0) off(e);
        else if(flak) set(e,q[0]+Math.sin(i*1.900)*5*k,q[1]-age*16,k*(.6+age*1.100),0,.8-age*.8);
        else set(e,q[0]+Math.sin(i*1.900)*9*k,q[1]+age*age*120*k,k,0,1-age*1.500);
      });
      var z = d-fall+.12;
      [].forEach.call(snow.children,function(e,i){
        var r = ((i*53)%100/50-1)*85*k;
        if(z<0) off(e); else set(e,land[0]+r*z,ground-(95+(i*41)%95)*k*z+230*k*z*z,k,0,1.300-z*.9);
      });
      if(live && z>0 && !hatched){ hatched = true; [-34,0,38].forEach(function(x){ var f = under(land[0]+x*size); if(f) shake(f,true); }); }

      /* the hat takes its time */
      if(d<.12) off(hat);
      else{
        var h = clamp((d-.12)/2.050,0,1), m = smooth(h), sway = Math.sin(d*5.200)*(1-m);
        set(hat,hit[0]+(rest[0]-hit[0])*m+sway*20*size,hit[1]-16*size-Math.sin(Math.min(1,h*2.500)*Math.PI)*16*size+(rest[1]-hit[1]+16*size)*h,size*1.100,sway*24,(3.300-d)/.3);
      }
    }};
  }
  /* ---- the acts. Each returns how long it takes, how it looks at
          u (0 to 1) after t seconds, and what to clear away ---- */
  var ACTS = {
    flak:function(){ return shot("flak"); },
    beer:function(){ return shot("beer"); },
    /* a curly boy on his bike puts his own stick through the front wheel
       and goes head over heels across the handlebars */
    stick:function(){
      var s = Math.max(.74,F/60), ground = SKY+F, x1 = W*(W<700?.4:.44), v = clamp(W/3.6,150,300), th = (x1+50*s)/v, DIM = "#33393C";
      var STICK = '<path d="M-12 0H29" '+pen(2.4,"#C89B5A")+'/><path d="M28 0L31-1L37-6.500" '+pen(3.200)+'/><path d="M31.500-1.500L36-5.500" '+pen(1.400,BONE)+'/>';
      function wheel(x){ return '<g data-w="'+x+'"><circle r="10.200" '+pen(2.600)+'/><path d="M-9 0H9M0-9V9M-6.400-6.400L6.400 6.400M-6.400 6.400L6.400-6.400" '+pen(.8,GREY)+'/><circle r="1.800"/></g>'; }
      var bike = put2(sky,wheel(-19)+wheel(19)+'<path d="M-19-11H-2L-9-31M-19-11L-8-27M-2-11L13-29L-7.500-26M19-11L12.500-34" '+pen(2.400,GREY)+'/><path d="M12.500-34L11-39L6-39.500M-14-33H-4" '+pen(3)+'/><g data-p="jam">'+STICK+'</g>');
      var CURL = [[-6.500,1.500,3],[-7,-2.500,3.400],[-5,-6.500,3.500],[-1,-8.800,3.600],[3.200,-8,3.300],[6,-5,2.700],[-2.500,-4.500,4],[1.500,-5,3.500]];
      var boy = put2(sky,'<path data-p="a0" '+pen(4.400,GREY)+'/><path data-p="l0" '+pen(5,DIM)+'/><path data-p="body" '+pen(10.500,"#DDE0E0")+'/><path data-p="scarf" '+pen(3.400,"#E0452F")+'/>'+
        '<g data-p="head"><path d="M-5.500 0C-5.500-8 6-8.500 6.300-1.500L8 1.200L6.300 2C6.300 5 4 6.500 1 6.500C-3 6.500-5.500 4-5.500 0Z"/>'+CURL.map(function(c){ return '<circle cx="'+c[0]+'" cy="'+c[1]+'" r="'+c[2]+'" fill="'+GOLD+'"/>'; }).join("")+'</g>'+
        '<path data-p="l1" '+pen(5.200)+'/><g data-p="held">'+STICK+'</g><path data-p="a1" '+pen(4.600,"#F4F4F0")+'/>');
      var puff = many(sky,14,function(i){ return '<circle r="'+(2+i%3)+'" fill="'+SNOW+'"/>'; }), P = {}, wheels = bike.querySelectorAll("[data-w]"), jam = bike.querySelector("[data-p]"), hit = false;
      boy.querySelectorAll("[data-p]").forEach(function(e){ P[e.dataset.p] = e; });
      /* lean, near foot, far foot, near hand, far hand; all from the hip */
      var RIDE = [.36,6,22,6,22,18,-6,18,-6], AIR = [.5,-13,19,-5,23,25,-25,21,-31], TUCK = [.85,12,7,10,9,13,1,12,3], SIT = [-.12,16,2,25,1.500,10,-9,8,-7];
      function mix(a,b,u){ return a.map(function(q,i){ return q+(b[i]-q)*u; }); }
      function draw(k,sw){
        var X = Math.sin(k[0])*17, Y = -Math.cos(k[0])*17;
        P.body.setAttribute("d","M0-1L"+(X*.92).toFixed(1)+" "+(Y*.92).toFixed(1));
        P.head.setAttribute("transform","translate("+(X+Math.sin(k[0]*.6)*12).toFixed(1)+" "+(Y-Math.cos(k[0]*.6)*12).toFixed(1)+") rotate("+(k[0]*18+(sw||0)).toFixed(1)+")");
        P.scarf.setAttribute("d","M"+(X-4).toFixed(1)+" "+(Y-3).toFixed(1)+"L"+(X+4.500).toFixed(1)+" "+(Y-3).toFixed(1));
        bones(P.l1,0,0,k[1],k[2],13,1,"l4.500 .5"); bones(P.l0,0,0,k[3],k[4],13,1,"l4.500 .5");
        bones(P.a1,X,Y+2,k[5],k[6],10.500,-1); bones(P.a0,X,Y+2,k[7],k[8],10.500,-1);
      }
      return {T:th+3.300, end:function(){ bike.remove(); boy.remove(); puff.remove(); }, pose:function(u,t,live){
        var d = t-th, x = x1+Math.min(0,d)*v, turn = x/s/11.500, i, k, f, a;
        var bye = clamp((3.300-d)/.35,0,1); bike.setAttribute("opacity",bye); boy.setAttribute("opacity",bye);
        /* the bike: stops dead, stands on its nose, lands upside down */
        a = d<0?0:180*clamp(d/.8,0,1); if(d>0) a = d<.8 ? 180*Math.pow(d/.8,1.250) : 180-Math.sin(Math.min(1,(d-.8)/.3)*Math.PI)*9;
        f = smooth((a-70)/110);
        bike.setAttribute("transform","translate("+(x+f*12*s).toFixed(1)+" "+(ground-f*17*s).toFixed(1)+") scale("+s+") rotate("+a.toFixed(1)+" 19 -11)");
        wheels[0].setAttribute("transform","translate(-19 -11) rotate("+((turn+(d>0?14*(1-Math.exp(-d*1.300)):0))*57.3).toFixed(1)+")");
        wheels[1].setAttribute("transform","translate(19 -11) rotate("+(turn*57.3).toFixed(1)+")");
        /* the stick: held up ahead, then down between the spokes */
        var down = smooth((d+.62)/.5), ang = -38+118*down, hx = 18+3*down, hy = -6-5*down;
        P.held.setAttribute("visibility",d<0?"inherit":"hidden"); jam.setAttribute("visibility",d<0?"hidden":"inherit");
        P.held.setAttribute("transform","translate("+hx+" "+hy+") rotate("+ang.toFixed(1)+")");
        jam.setAttribute("transform","translate(13 -44) rotate(80)");
        /* the boy */
        if(d<.1){
          k = RIDE.slice(); a = turn*.8;
          k[1] += Math.cos(a)*4.600; k[2] += Math.sin(a)*4.600; k[3] -= Math.cos(a)*4.600; k[4] -= Math.sin(a)*4.600; k[5] = hx; k[6] = hy; k[0] += down*.12;
          draw(k,down*14);
          boy.setAttribute("transform","translate("+(x-8*s).toFixed(1)+" "+(ground-33*s).toFixed(1)+") scale("+s+") rotate("+(d>0?d*200:0).toFixed(1)+")");
        }else{
          f = clamp((d-.1)/.95,0,1);
          k = f<.28?mix(RIDE,AIR,smooth(f/.28)):f<.62?mix(AIR,TUCK,smooth((f-.28)/.34)):mix(TUCK,SIT,smooth((f-.62)/.38));
          var w = d-1.050, hop = w>0?Math.abs(Math.sin(Math.min(Math.PI,w*12)))*5:0;
          if(w>.25){ k = k.slice(); i = Math.sin((w-.25)*7); k[5] += i*1.500; k[0] += i*.05; }
          draw(k,w>0?Math.sin(w*9)*12*Math.exp(-w*1.200):0);
          boy.setAttribute("transform","translate("+(x+(-8+122*f+(w>0?7*(1-Math.exp(-w*6)):0))*s).toFixed(1)+" "+(ground+(-33+28.500*f*f-Math.sin(Math.PI*f)*44-hop)*s).toFixed(1)+") scale("+s+") rotate("+(20+340*f).toFixed(1)+")");
        }
        var z = d-1.020;
        [].forEach.call(puff.children,function(e,i){
          var r = ((i*47)%100/50-1)*70*s;
          if(z<0) off(e); else set(e,x+114*s+r*z,ground-(50+(i*37)%60)*s*z+190*s*z*z,s*.9,0,1.300-z*1.300);
        });
        if(live && z>0 && !hit){ hit = true; var tr = under(x+114*s); if(tr) shake(tr,true); }
      }};
    },
    zamboni:function(){
      var g = put2(mid,zamboni()), s = Math.max(.52,F/84);
      return {T:clamp(W/150,5,13), end:function(){ g.remove(); }, pose:function(u,t){ roll(g,s,-175*s+(W+375*s)*u,t); }};
    },

    /* a burglar tiptoes up to an old Dutch house. From the hoisting beam
       comes a giant puck on a rope; the curly boy cheers at the window */
    trap:function(){
      var s = Math.max(.74,F/60), ground = SKY+F, hx = W*(W<700?.52:.44), x1 = hx-39*s, v = clamp((x1+40)/2.900,55,215), th = (x1+40)/v+.75;
      var LIGHT = "#E3E6E6", ROPE = 34, PX = -14, PY = -58;
      var house = put2(sky,'<defs><clipPath id="xmwin"><rect x="28" y="-35" width="25" height="21"/></clipPath></defs>'+
        '<path d="M31-58H-17M12-45L-3-58" '+pen(2.600)+'/>'+
        '<path d="M4 1V-38H13V-47H22V-56H31V-66H41V-56H50V-47H59V-38H68V1Z" fill="#1B2023"/>'+
        '<path d="M3.500-39H13M12.500-48H22M21.500-57H31M30.500-67H41.500M41-57H50.500M50-48H59.500M59-39H68.500" '+pen(3,SNOW)+'/>'+
        '<path d="M33-43V-49C33-52.500 39-52.500 39-49V-43Z" fill="'+GOLD+'"/><path d="M8 1V-22C8-27 20-27 20-22V1Z" fill="#8A1723" stroke="'+LIGHT+'" stroke-width="1"/><circle cx="14" cy="-16" r="3.200" fill="none" stroke="#3E9A72" stroke-width="2"/><circle cx="17.600" cy="-10" r=".9" fill="'+GOLD+'"/>'+
        '<rect x="28" y="-35" width="25" height="21" fill="#FFF3C4"/><g clip-path="url(#xmwin)"><g data-p="kid"><path data-p="arms" '+pen(3)+'/><path d="M34-8C34-20 47-20 47-8Z"/><circle cx="40.500" cy="-23" r="4.200"/>'+
          [[-4.500,0],[-4.800,-3],[-3,-5.600],[0,-6.600],[3,-5.600],[4.800,-3],[4.500,0],[0,-3]].map(function(c){ return '<circle cx="'+(40.500+c[0])+'" cy="'+(-23+c[1])+'" r="2.500" fill="#E9A800"/>'; }).join("")+'</g></g>'+
        '<path d="M40.500-35V-14M28-24.500H53" stroke="#1B2023" stroke-width="1" opacity=".55"/><rect x="27.500" y="-35.500" width="26" height="22" fill="none" stroke="'+LIGHT+'" stroke-width="1.300"/><path d="M26-13H55" '+pen(2.600,SNOW)+'/>');
      var line = put2(sky,'<g data-p="rope"><path d="M0 0V'+(ROPE-4)+'" stroke="'+LIGHT+'" stroke-width="1.300"/><rect x="-13" y="'+(ROPE-6)+'" width="26" height="12" rx="3" stroke="'+LIGHT+'" stroke-width="1.400"/><path d="M-9 '+(ROPE-2)+'H9M-9 '+(ROPE+2)+'H9" stroke="'+GREY+'" stroke-width=".9" stroke-dasharray="2 1.600"/></g>');
      var sack = put2(sky,'<path d="M-3-9C-12-6-13 9-6 10H7C13 8 11-6 3-9L6-13H-6Z" fill="'+GREY+'"/><path d="M-4-9.500H4" '+pen(1.800,GOLD)+'/>');
      var man = put2(sky,'<path data-p="a0" '+pen(4,"#59646A")+'/><path data-p="l0" '+pen(4.800,"#33393C")+'/><path data-p="body" '+pen(10,LIGHT)+'/><path data-p="bars" fill="none" stroke="'+INK+'" stroke-width="10.200" stroke-dasharray="2.300 2.500"/>'+
        '<g data-p="head"><circle r="5.600"/><path d="M-5.900-.8C-6.500-9.500 6-9.500 6-1.400Z" fill="'+GREY+'"/><circle cy="-7.600" r="1.900" fill="'+GREY+'"/><path d="M1.200 1H5.600" stroke="'+BONE+'" stroke-width="2"/></g>'+
        '<path data-p="l1" '+pen(5)+'/><path data-p="a1" '+pen(4.200,LIGHT)+'/>');
      var stars = many(sky,3,function(){ return '<path d="M0-3.500L1-1L3.500 0L1 1L0 3.500L-1 1L-3.500 0L-1-1Z" fill="'+GOLD+'"/>'; });
      var pow = put2(sky,'<path d="M0-20L4-8L14-14L9-4L21-1L10 4L15 13L4 8L0 19L-4 8L-14 14L-9 4L-21 0L-9-4L-14-13L-4-8Z" fill="'+GOLD+'"/><path d="M0-10L3-4L9-5L5 0L8 6L2 4L-1 10L-3 4L-9 5L-5 0L-8-5L-3-4Z" fill="'+BONE+'"/>');
      var puff = many(sky,12,function(i){ return '<circle r="'+(2+i%3)+'" fill="'+SNOW+'"/>'; });
      var P = {}, kid = house.querySelector('[data-p="kid"]'), arms = house.querySelector('[data-p="arms"]'), rope = line.firstChild, thump = false;
      man.querySelectorAll("[data-p]").forEach(function(e){ P[e.dataset.p] = e; });
      var UP = [-.1,1,19.500,-3,19.500,-5,-17,13,-15], FOLD = [1,17,6,19,1,16,-11,18,-15], SIT = [-.14,16,2,20,1.500,7,-1,-9,2];
      function mix(a,b,u){ return a.map(function(q,i){ return q+(b[i]-q)*u; }); }
      function draw(k,nod){
        var X = Math.sin(k[0])*16, Y = -Math.cos(k[0])*16, d = "M0 0L"+(X*.95).toFixed(1)+" "+(Y*.95).toFixed(1);
        P.body.setAttribute("d",d); P.bars.setAttribute("d",d);
        P.head.setAttribute("transform","translate("+(X+Math.sin(k[0]*.6)*10).toFixed(1)+" "+(Y-Math.cos(k[0]*.6)*10).toFixed(1)+") rotate("+(k[0]*18+(nod||0)).toFixed(1)+")");
        bones(P.l1,0,0,k[1],k[2],10.500,1,"l4 .4"); bones(P.l0,0,0,k[3],k[4],10.500,1,"l4 .4");
        bones(P.a1,X,Y+2,k[5],k[6],9,-1); bones(P.a0,X,Y+2,k[7],k[8],9,-1);
      }
      function step(a,far,lift,lean){                       // feet on the way, a: how far
        function f(b){ return [Math.sin(b)*far, 20-Math.max(0,Math.cos(b))*lift]; }
        var n = f(a), m = f(a+Math.PI); return [lean,n[0],n[1],m[0],m[1],-5,-17,12,-13];
      }
      function stand(x,y,turn,flip){ man.setAttribute("transform","translate("+x.toFixed(1)+" "+y.toFixed(1)+") scale("+(flip?-s:s)+" "+s+") rotate("+turn.toFixed(1)+")"); }
      return {T:th+3.900, end:function(){ [house,line,sack,man,stars,pow,puff].forEach(function(e){ e.remove(); }); }, pose:function(u,t,live){
        var d = t-th, k, f, a, x, w;
        var sunk = (1-smooth(t/.6)+smooth((d-3.250)/.6))*82*s;
        house.setAttribute("transform","translate("+hx.toFixed(1)+" "+(ground+sunk).toFixed(1)+") scale("+s+")");
        /* the puck: tied up beside the gable, let go, swings itself out */
        if(d<-.42) a = 72; else if(d<0) a = 72-86*Math.pow((d+.42)/.42,1.700); else a = -(14*Math.cos(d*5.200)+36*Math.sin(d*5.200))*Math.exp(-d*.95);
        line.setAttribute("transform","translate("+(hx+PX*s).toFixed(1)+" "+(ground+PY*s+sunk).toFixed(1)+") scale("+s+")");
        rope.setAttribute("transform","rotate("+(-a).toFixed(1)+")");
        /* the boy: only his curls show, then he jumps for joy */
        w = d>.1 ? Math.abs(Math.sin((d-.1)*8)) : 0;
        kid.setAttribute("transform","translate(0 "+(d<-.7?9:d<.1?9-7*smooth((d+.7)/.3):1-w*4).toFixed(1)+")");
        arms.setAttribute("d",d>.1?"M36-13L31.500-20L30-28M45-13L49.500-20L51-28":"M36-13L34-9M45-13L47-9");

        if(d<0){                                            // on tiptoe, a stop, a look up
          x = Math.min(x1,-40+v*t); k = step((x+40)/s/7,9,7,.24);
          f = smooth((t-(x1+40)/v)/.22);
          draw(mix(k,UP,f),-f*24);
          stand(x,ground-(20+(1-f)*Math.abs(Math.cos((x+40)/s/7))*1.800)*s,0);
          set(sack,x-13*s,ground-37*s,s,-14);
        }else{
          var far = x1-112*s;
          if(d<1.650){                                      // backwards through the air, and down
            f = clamp(d/.85,0,1); x = x1+(far-x1)*f-(d>.85?10*s*(1-Math.exp(-(d-.85)*6)):0);
            k = f<.25?mix(UP,FOLD,smooth(f/.25)):mix(FOLD,SIT,smooth((f-.55)/.45));
            draw(k,d>.85?Math.sin((d-.85)*9)*14:0);
            stand(x,ground+(-20+15.500*f*f-Math.sin(Math.PI*f)*34-(d>.85?Math.abs(Math.sin(Math.min(Math.PI,(d-.85)*12)))*4:0))*s,-360*f);
          }else{                                            // up again and off, the way he came
            f = smooth((d-1.650)/.22); x = far-10*s-Math.max(0,d-1.750)*330*Math.max(.62,s/1.200);
            k = step(d*17,12,10,.42); k[5] = Math.sin(d*17)*11; k[6] = -9; k[7] = -Math.sin(d*17)*11; k[8] = -9;
            draw(mix(SIT,k,f),0); stand(x,ground-(4.500+15.500*f+Math.abs(Math.sin(d*17))*2*f)*s,0,true);
          }
          f = clamp(d/.7,0,1); set(sack,x1-(13+34*f)*s,ground+(-37+27*f*f-Math.sin(Math.PI*f)*22)*s,s,-14-346*f,(3.700-d)/.35);
        }
        [].forEach.call(stars.children,function(e,i){
          if(d<.95||d>1.700) off(e); else{ var q = d*7+i*2.094; set(e,x1-124*s+Math.cos(q)*11*s,ground-(37-Math.sin(q)*3)*s,s*.95,d*90); }
        });
        if(d<0||d>.26) off(pow); else set(pow,x1+8*s,ground-29*s,s*(.4+.75*Math.min(1,d/.08)),12,1-(d-.12)/.14);
        var z = d-.85;
        [].forEach.call(puff.children,function(e,i){
          var r = ((i*47)%100/50-1)*62*s; if(z<0) off(e); else set(e,x1-112*s+r*z,ground-(45+(i*37)%55)*s*z+190*s*z*z,s*.9,0,1.300-z*1.300);
        });
        if(live && z>0 && !thump){ thump = true; var tr = under(x1-112*s); if(tr) shake(tr,true); }
      }};
    },
    /* the club's minibus, drawn to the measures of the real van: 5 m long,
       2 m high, a tall blunt nose, dark glass, unpainted plastic below */
    bus:function(){
      var s = Math.max(.56,F/80), BODY = "#E3E6E6", SHADE = "#C2C8CA", SEAM = "#8E979A", GLASS = "#15191B";
      function player(x,y,c){ return '<path d="M'+(x-5.500)+' 30C'+(x-5.500)+' '+(y+2)+' '+(x+5.500)+' '+(y+2)+' '+(x+5.500)+' 30Z" fill="#3B4447"/><circle cx="'+x+'" cy="'+y+'" r="3.100" fill="#59646A"/><path d="M'+(x-3.700)+' '+(y+.8)+'C'+(x-4.200)+' '+(y-5)+' '+(x+3.800)+' '+(y-5.200)+' '+(x+3.900)+' '+(y-.6)+'Z" fill="'+c+'"/>'; }
      function wheel(x){
        var h = "", i, a; for(i=0;i<10;i++){ a = i*Math.PI/5; h += '<circle cx="'+(Math.cos(a)*4.700).toFixed(2)+'" cy="'+(Math.sin(a)*4.700).toFixed(2)+'" r=".7" fill="'+INK+'"/>'; }
        return '<g data-w="'+x+'"><circle r="9.700"/><circle r="6.200" fill="#B4BBBE"/>'+h+'<circle r="2.500"/></g>';
      }
      function arch(x){ return '<path d="M'+(x-11.600)+' 53V49.800A11.600 11.600 0 0 1 '+(x+11.600)+' 49.800V53Z"/>'; }
      var body = "M3.500 53C2.600 40 2.800 20 4.600 7.500C5.200 4 7 2.800 11 2.500C36 1.300 64 1.400 83 2.700C90 3.200 95 5 100 8.500L119.500 21.800C129 23 138 25.500 143 29C147 32 148.600 37 149 43C149.300 47 149.300 50 148.600 53Z",
          back = "M11 8.300H43.500V25.500H15C11 25.500 9.300 23.500 9.300 20C9.300 15.500 9.900 11.500 11 8.300Z",
          mid2 = "M45.500 8.300H78V21.500C78 24.300 76.500 25.500 74 25.500H45.500Z",
          door = "M83 8.300H91C94.500 8.300 97.500 9.800 100.500 12.300L112.500 23.500L112 27C104 26.500 98 25.800 93.500 23C90 21 83 21 83 17.500Z";
      var g = put2(mid,'<defs><clipPath id="xmvan"><path d="'+body+'"/></clipPath><clipPath id="xmglass"><path d="'+back+mid2+door+'"/></clipPath></defs><g transform="translate(0 -10)">'+
        /* sticks strapped flat to the roof */
        '<path d="M22 .3H80L85-2.500M28-1.200H86L91-4.200" fill="none" stroke="'+INK+'" stroke-width="1.300" stroke-linecap="round" stroke-linejoin="round"/><path d="M34 2V-2M72 2V-2" stroke="'+INK+'" stroke-width="1.500"/>'+
        '<path d="'+body+'" fill="'+BODY+'"/>'+
        '<g clip-path="url(#xmvan)">'+
          '<path d="M0 36C40 38 84 38 96 37C106 36 112 31 116 26L152 34V56H0Z" fill="'+SHADE+'"/>'+                    // the light falls from above
          '<path d="M0 45.500H152V56H0Z"/><path d="M41 45.500H111V44.300H41Z" fill="'+SEAM+'"/>'+                       // plastic
          '<path d="M137 45.500C139 41 144 39.500 152 39.500V46H137Z"/>'+                                              // grille and bumper
          '<path d="M2 24H5.200V40H2Z" fill="#C4202F"/>'+
        '</g>'+arch(30)+arch(122)+
        /* windscreen, seen edge on */
        '<path d="M95.500 5.600L100 8.500L119.500 21.800L115 23.200C109 17 102.500 10.500 95.500 5.600Z" fill="'+GLASS+'"/>'+
        '<path d="'+back+mid2+door+'" fill="'+GLASS+'"/><g clip-path="url(#xmglass)">'+player(20,17,GREY)+player(35,16.200,GOLD)+player(54,17,BONE)+player(69,16.200,"#C4202F")+player(90,16.500,GOLD)+
          '<path d="M97 24L104 21" stroke="#59646A" stroke-width="1.400" stroke-linecap="round"/><path d="M24 6L14 28H20L30 6ZM62 6L52 28H54.500L64.500 6Z" fill="#fff" opacity=".13"/></g>'+
        /* seams, rail, handles */
        '<path d="M44.500 4V44M80.500 4V44M114 24C113 31 110.500 34 110 38M7 28.500H44" fill="none" stroke="'+SEAM+'" stroke-width=".7"/>'+
        '<path d="M72.500 31H77.500M84 31H89" stroke="'+INK+'" stroke-width="1.500" stroke-linecap="round"/>'+
        /* mirror, side lamp, headlight */
        '<path d="M105.500 18.500C105.500 17.300 106.300 16.700 107.500 16.700H110.500C112 16.700 112.700 17.500 112.700 19V25C112.700 26.300 112 27 110.700 27H107.700C106.300 27 105.500 26.300 105.500 25Z"/>'+
        '<path d="M117 31H119.500" stroke="'+GOLD+'" stroke-width="1.400" stroke-linecap="round"/>'+
        '<path d="M127 25.300C135 26.500 141.500 29.500 145.300 33.500C146.300 35 146.300 37 145.500 38C138.500 37.500 130.500 32.500 127 25.300Z" fill="'+GLASS+'"/><path d="M134.500 29.500C139 31 142.800 33 144.300 35.200C140.500 35.500 137 33 134.500 29.500Z" fill="#FFF3C4"/>'+
        wheel(30)+wheel(122)+'</g>');
      var wheels = g.querySelectorAll("[data-w]");
      return {T:clamp(W/210,4.500,9.500), end:function(){ g.remove(); }, pose:function(u,t){
        var x = -160*s+(W+330*s)*u;
        roll(g,s,x,t);
        wheels.forEach(function(e){ e.setAttribute("transform","translate("+e.dataset.w+" 49.8) rotate("+(x/s/9.7*57.3%360).toFixed(1)+")"); });
      }};
    }
  };
  function roll(g,s,x,t){ g.setAttribute("transform","translate("+x.toFixed(1)+" "+(SKY+F-49.5*s+Math.sin(t*16)*.35).toFixed(2)+") scale("+s+")"); }

  /* ---- who goes when: Santa first, then the next one in turn,
          whatever page it is. StudsWoods.play("bus") shows one now ---- */
  var ORDER = ["flak","stick","bus","trap","beer","zamboni"];
  var mem = {};             // kept between pages and visits; in memory if the browser refuses
  function recall(k){ try{ return +localStorage.getItem(k)||0; }catch(e){ return mem[k]||0; } }
  function keep(k,v){ mem[k] = v; try{ localStorage.setItem(k,v); }catch(e){} }
  function turn(){
    var n = recall("xm-act")%ORDER.length;
    keep("xm-act",(n+1)%ORDER.length);
    return ORDER[n];
  }
  function rest(){ keep("xm-due",Date.now()+(RARE[0]+Math.random()*(RARE[1]-RARE[0]))*60000); }
  function over(){ busy = false; rest(); plan(); }
  /* the wait is never longer than RARE allows, also when the clock was changed */
  function plan(){
    clearTimeout(timer);
    if(seen && !busy) timer = setTimeout(go,Math.max(400,Math.min(recall("xm-due")-Date.now(),RARE[1]*60000)));
  }
  function perform(name){
    var a = ACTS[name](), t0 = performance.now(), last = 0;
    (function tick(now){
      if(now-last<10.5){ requestAnimationFrame(tick); return; }   // a 144 or 180 Hz screen gets every second frame
      last = now;
      var t = Math.max(0,now-t0)/1000, u = t/a.T;
      if(u>=1){ a.end(); over(); return; }
      a.pose(u,t,true); requestAnimationFrame(tick);
    })(t0);
  }
  function go(){
    if(!seen || busy) return;
    if(document.hidden){ clearTimeout(timer); timer = setTimeout(go,5000); return; }
    if(recall("xm-due")-Date.now()>1000){ plan(); return; }      // another tab has just had its turn
    busy = true; rest(); perform(rows.length ? turn() : "beer");
  }

  function start(){
    foot.appendChild(box);
    W = box.clientWidth; F = box.clientHeight-SKY;
    if(rows.length){ foot.classList.add("has-woods"); plant(); }
    var w0 = W;
    addEventListener("resize",function(){ if(box.clientWidth!==w0){ w0 = box.clientWidth; W = w0; F = box.clientHeight-SKY; if(rows.length) plant(); } });
    box.addEventListener("pointerover",function(e){ if(e.pointerType==="mouse" && e.target.classList.contains("xm-fir")) shake(e.target); });
    box.addEventListener("click",function(e){ if(e.target.classList.contains("xm-fir")) shake(e.target,true); });
    new IntersectionObserver(function(e){ seen = e[e.length-1].isIntersecting; if(seen) plan(); else clearTimeout(timer); },{rootMargin:"-"+(SKY-40)+"px 0px -20px 0px"}).observe(box);
    var stage;
    window.StudsWoods = {
      hold:function(){ busy = true; clearTimeout(timer); },     // for looking at one frame
      frame:function(name,u,t){ if(!stage || stage.name!==name){ if(stage) stage.end(); stage = ACTS[name](); stage.name = name; } stage.pose(u,t===undefined?u*stage.T:t); },
      play:perform,
      present:present
    };
  }
  /* the same two drawings the other pages use as a background */
  Promise.all(["back","front"].map(function(n){
    return fetch("assets/christmas/firs-"+n+".svg?4").then(function(r){ if(!r.ok) throw 0; return r.text(); });
  })).then(function(txt){
    rows = txt.map(function(s,i){
      return {el:layer[i*2], fill:[FAR,GROUND][i], shift:[40,0][i], trees:s.match(/ d="([^"]+)"/)[1].match(/M[^M]+/g)};
    });
  }).catch(function(){ rows = []; }).then(start);
})();

/* ============================================================
   The drawn horse on the news and archive pages gets a Santa hat.
   The hat lies in a box laid exactly over the drawing, so it keeps
   its place at every width.
   ============================================================ */
(function(){
  "use strict";
  var horse = document.querySelector(".nwhorse,.arhorse");
  if(!horse) return;
  var on = document.createElement("div");
  on.className = "xm-onhorse "+(horse.classList.contains("nwhorse") ? "is-news" : "is-archive");
  on.setAttribute("aria-hidden","true");
  horse.after(on);
  function fit(){
    on.style.cssText = "left:"+horse.offsetLeft+"px;top:"+horse.offsetTop+"px;width:"+horse.offsetWidth+"px;height:"+horse.offsetHeight+"px;transform:"+getComputedStyle(horse).transform;
    on.hidden = !horse.offsetWidth;
  }
  fit(); addEventListener("load",fit); addEventListener("resize",fit);
})();

/* ============================================================
   Home: the A of SLAPPING is a Christmas tree. The letter itself
   stays in the text, so the heading still reads and copies as it
   did. While the board edits the heading it is plain text again.
   ============================================================ */
(function(){
  "use strict";
  var h1 = document.querySelector("#hero .wordmark-hero");
  if(!h1) return;
  var FIR = "M32 0L48 28H42L55 55H48.500L64 88H39V100H25V88H0L15.500 55H9L22 28H16Z";
  function ball(x,y,c){ return '<circle cx="'+x+'" cy="'+y+'" r="3.300" fill="'+c+'"/>'; }
  var TREE = '<svg viewBox="0 0 64 100" aria-hidden="true">'+
    '<path d="M25 86H39V100H25Z" fill="#8C6239"/>'+
    '<path data-solid="" d="'+FIR+'" fill="none"/>'+
    '<path d="M32 0L48 28H42L55 55H48.500L64 88H0L15.500 55H9L22 28H16Z" fill="#2F7D5B"/>'+
    '<path d="M32 0L48 28H42L55 55H48.500L64 88H32Z" fill="#256A4C"/>'+                                  // the side away from the light
    '<path d="M16 28L19.500 22C23 25.500 26 22.500 29 25C32.500 28 37 23 44.300 21.500L48 28H42L41 28C36 27 34 32 29.500 30C26 28.500 24 30 22 28ZM9 55L12.500 47.700C18 52 22 48 27 51C33 55 40 48.500 51.300 47.300L55 55H48.500C41 53.500 37 59 31 57C25 55 20 57.500 15.500 55ZM0 88L4 79.500C11 85 17 80.500 24 84C33 88.500 45 80.500 60 79.500L64 88Z" fill="#F5F0E4"/>'+   // snow on the boughs
    ball(32,38,"#F7C325")+ball(23,67,"#D43A48")+ball(41,69,"#F7C325")+ball(31,14,"#D43A48")+
    '<path d="M32-13L35.300-5.300L43.500-4.500L37.300 1L39.200 9L32 4.800L24.800 9L26.700 1L20.500-4.500L28.700-5.300Z" fill="#F7C325"/></svg>';
  function dress(){
    var plain = document.body.classList.contains("editing"), on = h1.querySelector(".xm-tree");
    if(plain){ if(on) h1.textContent = h1.textContent; return; }
    if(on || h1.children.length) return;
    var m = /^(\s*)(sl)(a)(pping)([\s\S]*)$/i.exec(h1.textContent);
    if(!m) return;
    h1.innerHTML = m[1]+'<span class="xm-word">'+m[2]+'<span class="xm-tree"><span>'+m[3]+'</span>'+TREE+'</span>'+m[4]+'</span>';
    h1.appendChild(document.createTextNode(m[5]));
    h1.setAttribute("aria-label",(m[2]+m[3]+m[4]+m[5]).trim());
    if(window.StudsSnow) StudsSnow.refresh();
  }
  dress();
  new MutationObserver(dress).observe(h1,{childList:true});
  new MutationObserver(dress).observe(document.body,{attributes:true,attributeFilter:["class"]});
})();
