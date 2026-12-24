/* ============================================================
   snow.js — snow on the home cover that can be played with.

   Snow falls, settles on the letters of the wordmark and on the
   floor of the cover. Press on a drift to make a ball, drag it
   through snow to grow it, let go over another ball to stack it,
   flick to throw. Two in a stack are a snowman, three are the most
   it can be. A ball set on a smaller one brings the whole thing down.

   HOW IT IS BUILT
   A "field" is one surface snow can lie on: each line of the
   wordmark is one, the floor is another. A field is a row of
   columns COL px wide; base[i] is where the solid surface is
   (NaN = nothing there, snow falls through) and h[i] is how much
   snow is on it. The letters' surface is read from the real
   glyphs, so a new font or name needs no change here.
   Balls are circles whose mass is their area; the uneven outline
   is only drawn. A stacked ball is pinned to the one below.
   Everything resets when the cover changes size.

   No dependencies. Remove the feature by removing snow.css and
   snow.js from index.html.
   ============================================================ */
(function(){
  "use strict";

  var hero = document.getElementById("hero");
  var h1 = hero && hero.querySelector(".wordmark-hero");
  if(!h1) return;
  var inner = hero.querySelector(".panel__in");
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- tuning ---------------------------------- */
  var G = 1500;             // gravity, px/s2
  var STEP = 1/120;
  var REPOSE = 0.8;         // steepest slope snow holds
  var EDGE = 6;             // height snow keeps right at a ledge
  var GROW = 1.6;           // ball area gained per area of snow
  var GATHER = .07;         // how fast a rolled ball picks snow up: lower = slower
  var R0 = 9;               // a fresh ball
  var THROW = 450;          // faster than this on release = a throw
  var VMAX = 1900;
  var KNOCK = 110;          // speed change that knocks a ball off a stack
  var BREAK = 820;          // ball against ball
  var BREAK_GROUND = 1050;  // ball against letters or floor
  var MAX_BALLS = 24;
  var MAX_STACK = 3;        // a snowman is 2 or 3 balls
  var EVEN = 1.03;          // up to 3% bigger still counts as the same size
  var TOTTER = .4;          // seconds a top-heavy stack stands before it falls

  var cv = document.createElement("canvas");
  cv.className = "snow";
  cv.setAttribute("aria-hidden","true");
  var cx = cv.getContext("2d");
  inner.appendChild(cv);
  /* lying snow is drawn on a second canvas BEHIND the wordmark and
     runs on a little under the letters, so it meets their edges
     exactly, whatever the column width is */
  var back = cv.cloneNode(false), bk = back.getContext("2d");
  inner.insertBefore(back, inner.firstChild);
  hero.classList.add("has-snow");

  var W=0, H=0, COL=4, RMAX=60, fields=[], floor=null;
  var flakes=[], bits=[], balls=[], held=null, storm=false, clock=0, uid=0;

  function rnd(a,b){ return a+Math.random()*(b-a); }
  function clamp(v,a,b){ return v<a?a:v>b?b:v; }
  function mass(b){ return b.r*b.r; }

  /* ---------------- surfaces -------------------------------- */
  function makeField(base, cap){
    return {base:base, h:new Float32Array(base.length), cap:cap};
  }

  /* Draws the wordmark off screen exactly where the page has it
     and reads the top edge of the ink, column by column. */
  function readLetters(){
    var box = cv.getBoundingClientRect(), st = getComputedStyle(h1);
    var lines = [], n, i;
    var walk = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT);
    while((n = walk.nextNode())){
      for(i=0;i<n.data.length;i++){
        if(!n.data[i].trim()) continue;
        var rg = document.createRange();
        rg.setStart(n,i); rg.setEnd(n,i+1);
        var r = rg.getBoundingClientRect();
        if(!r.width || !r.height) continue;
        var y = r.top-box.top, line = null;
        lines.forEach(function(l){ if(Math.abs(l.y-y) < r.height*.3) line = l; });
        if(!line){ line = {y:y, h:r.height, ch:[]}; lines.push(line); }
        line.ch.push({c:st.textTransform==="uppercase" ? n.data[i].toUpperCase() : n.data[i], x:r.left-box.left});
      }
    }
    /* a drawing standing in for a letter: data-solid is its outline */
    h1.querySelectorAll("svg [data-solid]").forEach(function(e){
      var svg = e.ownerSVGElement, r = svg.getBoundingClientRect(), mid = r.top+r.height/2-box.top;
      lines.forEach(function(l){ if(mid>l.y && mid<l.y+l.h) l.ch.push({path:e.getAttribute("d"), x:r.left-box.left, y:r.top-box.top, k:r.width/svg.viewBox.baseVal.width}); });
    });
    return lines.map(function(l){
      var oc = document.createElement("canvas"), top = Math.floor(l.y);
      oc.width = Math.ceil(W); oc.height = Math.ceil(l.h)+2;
      var o = oc.getContext("2d",{willReadFrequently:true});
      o.font = st.fontWeight+" "+st.fontSize+" "+st.fontFamily;
      o.textBaseline = "alphabetic";
      var asc = o.measureText("S").fontBoundingBoxAscent;
      l.ch.forEach(function(c){
        if(!c.path){ o.fillText(c.c, c.x, l.y-top+asc); return; }
        o.save(); o.translate(c.x,c.y-top); o.scale(c.k,c.k); o.fill(new Path2D(c.path)); o.restore();
      });
      var px = o.getImageData(0,0,oc.width,oc.height).data;
      var base = new Float32Array(Math.ceil(W/COL));
      for(var k=0;k<base.length;k++){
        var x = Math.min(oc.width-1, Math.round((k+.5)*COL)), y = 0;
        while(y<oc.height && px[(y*oc.width+x)*4+3]<128) y++;
        base[k] = y<oc.height ? top+y : NaN;
      }
      var f = makeField(base, 22);
      /* the same edge pixel by pixel, for where a ledge truly ends */
      f.fine = new Float32Array(oc.width).fill(NaN);
      for(var q=0;q<oc.width;q++) for(var v=0;v<oc.height;v++) if(px[(v*oc.width+q)*4+3]>=128){ f.fine[q] = top+v; break; }
      f.under = clamp(parseFloat(st.fontSize)*.045,2,8);
      return f;
    });
  }

  function build(){
    var r = inner.getBoundingClientRect();
    W = r.width; H = r.height;
    if(W<50 || H<50) return;
    var dpr = Math.min(2, window.devicePixelRatio||1);
    [cv,back].forEach(function(c){
      c.width = Math.round(W*dpr); c.height = Math.round(H*dpr);
      c.getContext("2d").setTransform(dpr,0,0,dpr,0,0);
    });
    COL = W<700 ? 3 : 4;
    RMAX = clamp(W*.05, 30, 62);
    var pad = parseFloat(getComputedStyle(inner).paddingBottom)||40;
    var fb = new Float32Array(Math.ceil(W/COL)+1).fill(H);
    floor = makeField(fb, Math.max(12, pad-14));
    fields = readLetters().concat(floor);
    flakes = [];
    var count = still ? 0 : Math.round(clamp(W*H/7500, 45, 170));
    for(var i=0;i<count;i++) flakes.push(newFlake(true));
    melt();
  }

  /* the first layer of snow, also what "Melt" goes back to */
  function melt(){
    balls = []; bits = []; held = null;
    hero.classList.remove("snow-hold");
    fields.forEach(function(f){
      var a = rnd(0,9), b = rnd(0,9), top = f===floor ? Math.min(20,f.cap*.6) : clamp(W/110,5,12);
      for(var i=0;i<f.h.length;i++){
        var x = i*COL;
        f.h[i] = isNaN(f.base[i]) ? 0 : top*(.72+.22*Math.sin(x/70+a)+.14*Math.sin(x/23+b));
      }
    });
    for(var k=0;k<60;k++) settle();
    bits = [];
  }

  function at(f,x){ return clamp(Math.floor(x/COL),0,f.base.length-1); }
  function topOf(f,i){ return f.base[i]-f.h[i]; }

  function wall(f,i,j){ return Math.abs(f.base[i]-f.base[j])>=COL*6; }

  /* puts an area of snow down as a small mound */
  function deposit(f,x,area,spread){
    var c = at(f,x), n = Math.max(1,Math.round(spread/COL)), sum=0, i, w;
    for(i=c-n;i<=c+n;i++) if(f.base[i]===f.base[i] && i>=0 && i<f.h.length) sum += 1-Math.abs(i-c)/(n+1);
    if(!sum) return;
    for(i=c-n;i<=c+n;i++) if(i>=0 && i<f.h.length && f.base[i]===f.base[i]){
      w = 1-Math.abs(i-c)/(n+1);
      f.h[i] += area/COL*w/sum;
    }
  }

  function spill(x,y,area,dir){
    if(bits.length>500) return;
    bits.push({x:x,y:y,vx:dir*rnd(10,45),vy:rnd(0,30),r:clamp(Math.sqrt(area/3),.8,4),a:area});
  }

  /* steep slopes slide, ledges shed what they cannot hold */
  function settle(){
    var lim = REPOSE*COL;
    fields.forEach(function(f){
      var n = f.h.length, rev = Math.random()<.5;
      for(var q=0;q<n;q++){
        var i = rev ? n-1-q : q;
        if(f.h[i]<=0 || f.base[i]!==f.base[i]) continue;
        for(var s=-1;s<=1;s+=2){
          var j = i+s;
          if(j<0||j>=n) continue;
          if(f.base[j]!==f.base[j] || f.base[j]-f.base[i]>=COL*6){
            /* a ledge; one that slopes away holds nothing */
            var k = i-s, steep = k>=0 && k<n && Math.abs(f.base[i]-f.base[k])>COL*1.6;
            var over = f.h[i]-(steep?0:EDGE);
            if(over>(steep?.1:.6)){ over = Math.min(steep?over:over*.4,4); f.h[i]-=over; spill(j*COL+COL/2, f.base[i]-f.h[i], over*COL, s); }
            continue;
          }
          var d = topOf(f,j)-topOf(f,i)-lim;
          if(d>0){ var m = Math.min(f.h[i], d*.3); f.h[i]-=m; f.h[j]+=m; }
        }
      }
      /* sharp crests and creases round off, gentle shapes stay */
      for(var c=1;c<n-1;c++){
        if(f.h[c]<2 || f.h[c-1]<1 || f.h[c+1]<1) continue;
        /* not against the side of a letter: that is a wall, not a slope */
        if(wall(f,c,c-1) || wall(f,c,c+1)) continue;
        var bend = (topOf(f,c-1)+topOf(f,c+1))/2-topOf(f,c);
        if(Math.abs(bend)<.22) continue;
        var give = clamp(bend*.3,-1,1);
        if(give<0) give = Math.max(give,-Math.min(f.h[c-1],f.h[c+1]));
        f.h[c] -= give; f.h[c-1] += give/2; f.h[c+1] += give/2;
      }
      /* the drift on the floor must not climb over the intro text */
      if(f===floor) for(var k=0;k<n;k++) if(f.h[k]>f.cap) f.h[k] += (f.cap-f.h[k])*.02;
    });
  }

  /* ---------------- falling snow ---------------------------- */
  function newFlake(any){
    var z = Math.random();
    return {x:rnd(-W*.2,W*1.2), y:any?rnd(0,H):rnd(-40,-4), z:z, r:.8+z*1.7, v:38+z*50, p:rnd(0,7)};
  }
  function wind(){
    var gust = Math.sin(clock*.37)*14 + Math.sin(clock*.91+2)*10 + Math.max(0,Math.sin(clock*.23+1))*26;
    return storm ? 300+gust*4 : gust;
  }
  /* did something moving from y0 to y1 at x land on snow or letters? */
  function landing(x,y0,y1){
    if(x<0||x>=W) return null;
    for(var k=0;k<fields.length;k++){
      var f = fields[k], i = at(f,x), b = f.base[i];
      if(b!==b) continue;
      var t = b-f.h[i];
      if(y1>=t && y0<=b+1 && y0<=t+8) return f;
    }
    return null;
  }
  function moveFlakes(dt){
    var w = wind(), fall = storm?2.7:1;
    for(var k=0;k<flakes.length;k++){
      var p = flakes[k], y0 = p.y;
      p.y += p.v*fall*dt;
      p.x += (w*(.5+p.z*.7)+Math.sin(clock*1.3+p.p)*9)*dt;
      if(p.x<-W*.25) p.x += W*1.45; else if(p.x>W*1.25) p.x -= W*1.45;
      var f = landing(p.x,y0,p.y);
      if(f){
        if(f.h[at(f,p.x)]<f.cap) deposit(f,p.x,storm?9:7,COL*3);
        flakes[k] = newFlake(false);
      } else if(p.y>H+5) flakes[k] = newFlake(false);
    }
  }
  function moveBits(dt){
    for(var k=bits.length-1;k>=0;k--){
      var p = bits[k], y0 = p.y;
      p.vy += G*.75*dt; p.x += p.vx*dt; p.y += p.vy*dt;
      if(p.x<0||p.x>W){ p.vx*=-.3; p.x = clamp(p.x,0,W-1); }
      var f = p.vy>0 ? landing(p.x,y0,p.y) : null;
      if(f){ deposit(f,p.x,p.a,p.r*2.5); bits.splice(k,1); }
      else if(p.y>H+20) bits.splice(k,1);
    }
  }

  /* ---------------- balls ----------------------------------- */
  function newBall(x,y,r){
    var o = [], i, dots = [];
    for(i=0;i<18;i++) o.push(rnd(-1,1));
    for(i=0;i<7;i++) dots.push([rnd(0,6.28),rnd(.15,.8),rnd(.02,.05)]);
    var b = {id:++uid,x:x,y:y,vx:0,vy:0,r:r,a:0,o:o,dots:dots,on:null,up:null,ox:0,oy:0,ground:false,born:clock};
    balls.push(b);
    if(balls.length>MAX_BALLS){
      for(i=0;i<balls.length;i++) if(balls[i]!==held && !balls[i].on && !balls[i].up){ crumble(balls[i]); break; }
    }
    return b;
  }
  function root(b){ while(b.on) b = b.on; return b; }
  function tip(b){ while(b.up) b = b.up; return b; }
  function size(b){ var n = 1; b = root(b); while(b.up){ b = b.up; n++; } return n; }
  function weight(b){ var m = 0; b = root(b); while(b){ m += mass(b); b = b.up; } return m; }
  function detach(b){ if(b.on){ b.on.up = null; b.on = null; } }
  function crumble(b,soft){
    var push = soft ? .35 : 1;
    var i = balls.indexOf(b);
    if(i<0) return;
    detach(b);
    if(b.up) detach(b.up);
    balls.splice(i,1);
    var area = Math.PI*b.r*b.r/GROW, n = Math.round(clamp(b.r*1.1,10,46));
    for(i=0;i<n;i++){
      var a = rnd(0,6.28), d = Math.sqrt(Math.random())*b.r, big = Math.random()<.25;
      bits.push({x:b.x+Math.cos(a)*d, y:b.y+Math.sin(a)*d,
        vx:b.vx*.3+Math.cos(a)*rnd(20,190)*push, vy:b.vy*.15+(Math.sin(a)*rnd(20,170)-90)*push,
        r:big?rnd(b.r*.12,b.r*.24):rnd(1.2,3), a:area/n});
    }
    if(b===held) letGo();
  }

  /* a stack with a bigger ball on a smaller one: all of it goes */
  function collapse(b){
    var all = [];
    for(b=root(b);b;b=b.up) all.push(b);
    all.reverse().forEach(function(c){ crumble(c,true); });
  }

  /* pushes snow out from under something round */
  function tamp(f,b,depth){
    var i0 = at(f,b.x-b.r*.8), i1 = at(f,b.x+b.r*.8), out = 0;
    for(var i=i0;i<=i1;i++){
      if(f.base[i]!==f.base[i]) continue;
      var dx = (i+.5)*COL-b.x, lens = 1-(dx*dx)/(b.r*b.r);
      var m = Math.min(f.h[i]*.7, depth*Math.max(0,lens));
      f.h[i] -= m; out += m*COL;
    }
    deposit(f,b.x-b.r*1.05,out*.4,6);
    deposit(f,b.x+b.r*1.05,out*.4,6);
  }

  function hitGround(b,dt){
    b.ground = false;
    for(var k=0;k<fields.length;k++){
      var f = fields[k], best = 1e9, nx = 0, ny = -1, under = 0;
      for(var i=at(f,b.x-b.r); i<=at(f,b.x+b.r); i++){
        if(f.base[i]!==f.base[i] || b.y>f.base[i]) continue;
        var dx = b.x-clamp(b.x,i*COL,(i+1)*COL), t = topOf(f,i)+Math.min(2,f.h[i]*.3), dy = b.y-t, d;
        if(dy>=0){ /* centre is under the snow line: straight up */
          if(Math.abs(dx)<b.r*.5){ d = -dy; if(d<best){ best=d; nx=0; ny=-1; under=f.h[i]; } }
          continue;
        }
        d = Math.sqrt(dx*dx+dy*dy);
        if(d<best){ best=d; nx=dx/(d||1); ny=dy/(d||1); under=f.h[i]; }
      }
      if(best>=b.r) continue;
      var push = b.r-best;
      b.x += nx*Math.min(push,6); b.y += ny*Math.min(push,14);
      var vn = b.vx*nx+b.vy*ny;
      if(vn<0){
        if(-vn > BREAK_GROUND+under*8){ crumble(tip(b)); if(balls.indexOf(b)>=0) crumble(b); return; }
        if(-vn>90) tamp(f,b,Math.min(b.r*.5,-vn*.012));
        var e = -vn>260 ? .12 : 0;
        b.vx -= (1+e)*vn*nx; b.vy -= (1+e)*vn*ny;
      }
      b.ground = true;
      /* rolling resistance; a ball carrying others hardly rolls */
      var drag = b.up ? 9 : 1.5;
      b.vx -= b.vx*Math.min(1,drag*dt);
      var hold = b.up ? .55 : .22;
      if(Math.abs(nx)<hold && Math.abs(b.vx)<16){ b.vx = 0; b.vy = Math.min(b.vy,0); }
    }
  }

  function hitBalls(){
    for(var i=0;i<balls.length;i++) for(var j=i+1;j<balls.length;j++){
      var a = balls[i], b = balls[j];
      if(root(a)===root(b)) continue;
      var dx = b.x-a.x, dy = b.y-a.y, d = Math.sqrt(dx*dx+dy*dy)||1, over = a.r+b.r-d;
      if(over<=0) continue;
      var nx = dx/d, ny = dy/d;
      var vn = (a.vx-b.vx)*nx+(a.vy-b.vy)*ny;
      var ha = held && root(a)===held, hb = held && root(b)===held;
      /* in the hand: shoves sideways, never smashes, and does not
         disturb what it is being set down on */
      if(ha||hb){
        if(vn<THROW && (ha ? dy : -dy) > (a.r+b.r)*.3) continue;
        vn = Math.min(vn,THROW);
      }
      var ma = mass(a), mb = mass(b);
      if(vn>BREAK){
        /* the lighter one goes; the heavier only if it is close */
        var la = ma<=mb*3, lb = mb<=ma*3;
        var vx = (a.vx*ma+b.vx*mb)/(ma+mb), vy = (a.vy*ma+b.vy*mb)/(ma+mb);
        if(!ha) detach(a);
        if(!hb) detach(b);
        a.vx = b.vx = vx; a.vy = b.vy = vy;
        if(la && !ha) crumble(a);
        if(lb && !hb) crumble(b);
        return;
      }
      var dva = vn>0 ? 1.15*mb/(ma+mb)*vn : 0, dvb = vn>0 ? 1.15*ma/(ma+mb)*vn : 0;
      if(!ha && a.on && dva>KNOCK) detach(a);
      if(!hb && b.on && dvb>KNOCK) detach(b);
      var ra = root(a), rb = root(b);
      if(vn>0){
        /* what is still stacked moves with everything it is stacked on */
        if(ra!==held){ var ka = ma/weight(a); ra.vx -= nx*dva*ka; ra.vy -= ny*dva*ka; }
        if(rb!==held){ var kb = mb/weight(b); rb.vx += nx*dvb*kb; rb.vy += ny*dvb*kb; }
      }
      var wa = ra===held?0:1/weight(a), wb = rb===held?0:1/weight(b), w = wa+wb;
      if(!w) continue;
      over = Math.min(over,8)*.6;
      ra.x -= nx*over*wa/w; ra.y -= ny*over*wa/w;
      rb.x += nx*over*wb/w; rb.y += ny*over*wb/w;
    }
  }

  function moveBalls(dt){
    var list = balls.slice(), k, b;
    for(k=0;k<list.length;k++){
      b = list[k];
      if(b.on || b===held || balls.indexOf(b)<0) continue;
      b.vy += G*dt;
      b.x += b.vx*dt; b.y += b.vy*dt;
      if(b.x<b.r){ b.x=b.r; b.vx=Math.abs(b.vx)*.3; }
      if(b.x>W-b.r){ b.x=W-b.r; b.vx=-Math.abs(b.vx)*.3; }
      hitGround(b,dt);
      if(!b.up) b.a += b.vx/b.r*dt;
    }
    hitBalls();
    balls.slice().forEach(function(c){
      if(!c.doom) return;
      if(!c.on) c.doom = 0;
      else if(clock>=c.doom) collapse(c);
      else c.ox += Math.sin((c.doom-clock)*38)*c.r*.012;
    });
    /* stacked balls follow, easing into place above the one below */
    balls.forEach(function(r){
      if(r.on) return;
      if(r.up) r.a -= r.a*Math.min(1,10*dt);
      for(var c=r.up;c;c=c.up){
        var e = Math.min(1,14*dt), p = c.on;
        c.ox -= c.ox*e; c.oy += (-(p.r+c.r)*.82-c.oy)*e;
        c.x = p.x+c.ox; c.y = p.y+c.oy; c.vx = r.vx; c.vy = r.vy;
        c.a -= c.a*Math.min(1,10*dt);
      }
    });
  }

  /* ---------------- the hand -------------------------------- */
  var ptr = {x:0,y:0,id:null,trail:[]};

  function moveHeld(dt){
    var b = held, x0 = b.x, y0 = b.y, tx = clamp(ptr.x,b.r,W-b.r), ty = clamp(ptr.y,-40,H-b.r*.5);
    /* rest on the letters while the hand is close to them; pull
       further down and the ball goes through to the floor */
    var over = under(b,ptr.x,ptr.y);   // about to be stacked: do not catch on the letters
    fields.forEach(function(f){
      if(over && f!==floor) return;
      var lift = 1e9;
      for(var i=at(f,tx-b.r*.8); i<=at(f,tx+b.r*.8); i++){
        var q = f.base[i], dx = (i+.5)*COL-tx;
        if(q!==q || (f!==floor && ptr.y>q+b.r+26)) continue;
        lift = Math.min(lift, q-Math.sqrt(Math.max(0,b.r*b.r-dx*dx)));
      }
      if(ty>lift) ty = lift;
    });
    var e = 1-Math.exp(-32*dt);
    b.x += (tx-b.x)*e; b.y += (ty-b.y)*e;
    var mx = b.x-x0, my = b.y-y0, dist = Math.sqrt(mx*mx+my*my);
    b.vx = clamp(mx/dt,-VMAX,VMAX); b.vy = clamp(my/dt,-VMAX,VMAX);
    if(b.up) return;
    b.a += mx/b.r;
    if(dist<.02 || b.r>=RMAX) return;
    /* gather: snow above the ball's lower outline goes into it */
    var got = 0, part = Math.min(1,dist/(b.r*.35));
    fields.forEach(function(f){
      for(var i=at(f,b.x-b.r); i<=at(f,b.x+b.r); i++){
        if(f.base[i]!==f.base[i] || f.h[i]<=0) continue;
        var dx = (i+.5)*COL-b.x, s = Math.sqrt(Math.max(0,b.r*b.r-dx*dx));
        if(b.y-s>f.base[i]) continue;
        var m = Math.min(f.h[i], b.y+s-topOf(f,i)+1.5);
        if(m>0){ m *= part*GATHER; f.h[i]-=m; got += m*COL; }
      }
    });
    if(got) b.r = Math.min(RMAX, Math.sqrt(b.r*b.r+got*GROW/Math.PI));
  }

  function ballAt(x,y,slop){
    var hit = null, best = 1e9;
    balls.forEach(function(b){
      var d = Math.hypot(b.x-x,b.y-y);
      if(d<b.r+slop && d<best){ best=d; hit=b; }
    });
    return hit;
  }
  function snowAt(x,y,slop){
    for(var k=0;k<fields.length;k++){
      var f = fields[k], i = at(f,x), q = f.base[i];
      if(q!==q || f.h[i]<1.5) continue;
      if(y>topOf(f,i)-slop && y<q+(f===floor?0:slop)) return true;
    }
    return false;
  }
  function local(e){
    var r = cv.getBoundingClientRect();
    return {x:e.clientX-r.left, y:e.clientY-r.top};
  }
  function busy(e){
    return document.body.classList.contains("editing") || (e.target.closest && e.target.closest("button,a,input,.phedit"));
  }

  function down(e){
    if(held || e.button || busy(e)) return;
    var p = local(e), slop = e.pointerType==="touch" ? 10 : 7;
    var b = ballAt(p.x,p.y,4);
    if(!b){
      if(!snowAt(p.x,p.y,slop)) return;
      b = newBall(p.x,p.y-4,R0);
    }
    e.preventDefault();
    detach(b);
    held = b;
    var sel = window.getSelection();
    if(sel && !sel.isCollapsed) sel.removeAllRanges();
    ptr.id = e.pointerId; ptr.x = p.x; ptr.y = p.y;
    ptr.trail = [{x:p.x,y:p.y,t:performance.now()}];
    try{ hero.setPointerCapture(e.pointerId); }catch(_){}
    hero.classList.add("snow-hold");
    wake();
  }
  function move(e){
    var p = local(e);
    if(!held){
      if(e.pointerType==="mouse") hero.classList.toggle("snow-grab", !busy(e) && !!(ballAt(p.x,p.y,4)||snowAt(p.x,p.y,7)));
      return;
    }
    if(e.pointerId!==ptr.id) return;
    ptr.x = p.x; ptr.y = p.y;
    ptr.trail.push({x:p.x,y:p.y,t:performance.now()});
    if(ptr.trail.length>12) ptr.trail.shift();
  }
  function letGo(){
    held = null; ptr.id = null;
    hero.classList.remove("snow-hold");
  }
  function up(e){
    if(!held || e.pointerId!==ptr.id) return;
    var b = held, now = performance.now(), last = {x:ptr.x,y:ptr.y}, t = null;
    ptr.trail.some(function(q){ if(now-q.t<90){ t = q; return true; } return false; });
    var vx = 0, vy = 0;
    if(t && now-t.t>8){ vx = (last.x-t.x)/(now-t.t)*1000; vy = (last.y-t.y)/(now-t.t)*1000; }
    var v = Math.hypot(vx,vy);
    letGo();
    if(e.type==="pointercancel") v = 0;
    if(v>THROW){
      var k = Math.min(1,VMAX/v);
      b.vx = vx*k; b.vy = vy*k;
      return;
    }
    b.vx = v?vx*.5:0; b.vy = 0;
    stack(b);
  }

  /* the ball that b would land on if it were let go at x, y */
  function under(b,x,y){
    var to = null, best = 1e9;
    balls.forEach(function(o){
      if(o.up || root(o)===root(b) || size(o)+size(b)>MAX_STACK) return;
      var dx = x-o.x, dy = y-o.y, reach = o.r+b.r, d = Math.hypot(dx,dy);
      if(dy<-reach*.2 && Math.abs(dx)<reach*.8 && d<reach*1.45 && d<best){ best=d; to=o; }
    });
    return to;
  }
  /* let go gently above another ball and it snaps on top */
  function stack(b){
    var to = under(b,b.x,b.y);
    if(!to) return;
    to.up = b; b.on = to;
    b.doom = b.r>to.r*EVEN ? clock+TOTTER : 0;
    b.ox = b.x-to.x; b.oy = b.y-to.y;
    root(b).vx = 0;
  }

  /* the cover's own text cannot be selected (css/snow.css); this keeps a
     drag that starts here from selecting the text further down the page */
  hero.addEventListener("mousedown",function(e){ if(!e.button && !busy(e)) e.preventDefault(); });
  document.addEventListener("selectstart",function(e){ if(held) e.preventDefault(); });

  hero.addEventListener("pointerdown",down);
  hero.addEventListener("pointermove",move);
  hero.addEventListener("pointerup",up);
  hero.addEventListener("pointercancel",up);
  /* a finger that lands on snow plays; anywhere else it scrolls */
  hero.addEventListener("touchstart",function(e){
    if(busy(e) || e.touches.length>1) return;
    var p = local(e.touches[0]);
    if(held || ballAt(p.x,p.y,4) || snowAt(p.x,p.y,10)) e.preventDefault();
  },{passive:false});

  /* ---------------- drawing --------------------------------- */
  var SNOW = "#FAFCFE", SHADE = "rgba(120,146,166,.34)";

  /* where a run of snow ends at column i (side -1 left, 1 right):
     against a wall it carries on behind the letter, on a ledge it
     stops with the ink */
  function endOf(f,i,side){
    var j = i+side, x = side<0 ? i*COL : (i+1)*COL, y = f.base[i];
    if(f===floor || j<0 || j>=f.h.length) return {x:x, y:y, flush:true};
    if(f.base[j]<=y-COL*6) return {x:x+side*COL, y:y+f.under, flush:true};
    if(f.base[j]===f.base[j] && !wall(f,i,j)) return {x:x, y:y+f.under, flush:false};
    var k = Math.floor((i+.5)*COL), t;
    for(t=0;t<COL*2;t++){
      var next = f.fine[k+side];
      if(!(Math.abs(next-f.fine[k])<=3)) break;
      k += side;
    }
    return {x:side<0 ? k+.7 : k+.3, y:f.fine[k]+1, flush:false};
  }
  function drawField(f){
    var n = f.h.length, i = 0, low = f===floor ? 0 : f.under;
    while(i<n){
      if(!(f.h[i]>.35)){ i++; continue; }
      var a = i;
      while(i<n && f.h[i]>.35 && (i===a || !wall(f,i,i-1))) i++;
      var z = i-1, L = endOf(f,a,-1), R = endOf(f,z,1);
      for(var pass=0;pass<2;pass++){
        var part = pass ? .42 : 1, k;
        var yl = f.base[a]-f.h[a]*part*(L.flush?1:.55), yr = f.base[z]-f.h[z]*part*(R.flush?1:.55);
        bk.beginPath();
        bk.moveTo(L.x, L.y);
        bk.lineTo(L.x, yl);
        for(k=a;k<=z;k++){
          var x = (k+.5)*COL;
          if(x>L.x && x<R.x) bk.lineTo(x, f.base[k]-f.h[k]*part);
        }
        bk.lineTo(R.x, yr);
        bk.lineTo(R.x, R.y);
        for(k=z;k>=a;k--){ x = (k+.5)*COL; if(x>L.x && x<R.x) bk.lineTo(x, f.base[k]+low); }
        bk.closePath();
        bk.fillStyle = pass ? "rgba(147,169,184,.24)" : SNOW;
        bk.fill();
      }
    }
  }

  function outline(b){
    var n = b.o.length, amp = Math.min(1.6, b.r*.014), p = [], i;
    for(i=0;i<n;i++){
      var a = b.a+i/n*Math.PI*2, r = b.r+b.o[i]*amp;
      p.push([b.x+Math.cos(a)*r, b.y+Math.sin(a)*r]);
    }
    cx.beginPath();
    cx.moveTo((p[n-1][0]+p[0][0])/2,(p[n-1][1]+p[0][1])/2);
    for(i=0;i<n;i++){ var q = p[(i+1)%n]; cx.quadraticCurveTo(p[i][0],p[i][1],(p[i][0]+q[0])/2,(p[i][1]+q[1])/2); }
    cx.closePath();
  }
  function drawBall(b){
    var g = cx.createRadialGradient(b.x-b.r*.32,b.y-b.r*.42,b.r*.1,b.x-b.r*.08,b.y-b.r*.1,b.r*1.12);
    g.addColorStop(0,"#FFFFFF"); g.addColorStop(.55,"#F8FBFD"); g.addColorStop(.82,"#E3ECF3"); g.addColorStop(1,"#C2D2DF");
    outline(b);
    cx.fillStyle = g; cx.fill();
    /* the soft shadow of the ball standing on this one */
    if(b.up){
      var u = b.up, d = Math.hypot(u.x-b.x,u.y-b.y)||1;
      cx.save(); cx.clip();
      var sx = u.x+(b.x-u.x)/d*u.r*.12, sy = u.y+(b.y-u.y)/d*u.r*.12;
      var sh = cx.createRadialGradient(sx,sy,u.r*.8,sx,sy,u.r*1.16);
      sh.addColorStop(0,"rgba(92,122,148,.42)"); sh.addColorStop(1,"rgba(92,122,148,0)");
      cx.fillStyle = sh; cx.fillRect(b.x-b.r-2,b.y-b.r-2,b.r*2+4,b.r*2+4);
      cx.restore();
    }
    /* specks show a loose ball rolling; a snowman is smooth */
    if(b.r>12 && !b.on && !b.up) b.dots.forEach(function(d){
      cx.beginPath();
      cx.arc(b.x+Math.cos(d[0]+b.a)*d[1]*b.r, b.y+Math.sin(d[0]+b.a)*d[1]*b.r, d[2]*b.r, 0, 6.3);
      cx.fillStyle = SHADE; cx.globalAlpha = .28; cx.fill(); cx.globalAlpha = 1;
    });
  }

  /* ---------------- the snowman ----------------------------- */
  var INK = "#181B1F", WOOD = "#7A5638";
  /* scarf and mittens: berry in the Christmas version, else black */
  var KNIT = getComputedStyle(document.documentElement).getPropertyValue("--berry").trim() || "#23282D";

  function dot(x,y,r){ cx.beginPath(); cx.arc(x,y,r,0,6.3); cx.fill(); }

  function mitten(x,y,k,rot,s){
    cx.save(); cx.translate(x,y); cx.rotate(rot); cx.scale(s,1);
    cx.fillStyle = KNIT;
    cx.beginPath(); cx.ellipse(-k*.62,k*.02,k*.3,k*.5,.5,0,6.3); cx.fill();
    cx.beginPath();
    cx.moveTo(-k*.52,k*.75); cx.bezierCurveTo(-k*.78,-k*.35,-k*.5,-k,0,-k);
    cx.bezierCurveTo(k*.5,-k,k*.78,-k*.35,k*.52,k*.75); cx.closePath(); cx.fill();
    cx.fillStyle = "#F7C325";
    cx.beginPath(); cx.roundRect(-k*.62,k*.6,k*1.24,k*.42,k*.18); cx.fill();
    cx.restore();
  }

  function twig(x0,y0,qx,qy,x1,y1,w){
    cx.strokeStyle = WOOD; cx.lineCap = "round"; cx.lineWidth = w;
    cx.beginPath(); cx.moveTo(x0,y0); cx.quadraticCurveTo(qx,qy,x1,y1); cx.stroke();
  }

  /* the stick stands on the ground beside him, past the bottom ball
     if that is the wider one */
  function drawStick(mid,low,s){
    var m = mid.r, gy = low.y+low.r, w = Math.max(1.8,m*.095), L = m*.72;
    var hx = mid.x+s*Math.max(m*1.5,low.r*1.08+m*.2), hy = mid.y+m*.02;
    var ty = hy-m*.95, bx = hx+s*m*.1, tx = hx-s*m*.1*(hy-ty)/Math.max(m,gy-hy);
    twig(mid.x+s*m*.86,mid.y-m*.12, mid.x+s*m*1.2,mid.y+m*.16, hx,hy, Math.max(1.6,m*.085));
    cx.lineCap = "round"; cx.lineJoin = "round";
    cx.strokeStyle = "#E2BC85"; cx.lineWidth = w;
    cx.beginPath(); cx.moveTo(tx,ty); cx.lineTo(bx,gy-w*2); cx.stroke();
    /* a taped blade, slightly curved up at the toe */
    cx.fillStyle = "#E2BC85";
    cx.beginPath(); cx.moveTo(bx-s*w*.5,gy-w*2.6); cx.lineTo(bx+s*w*.5,gy-w*2.6);
    cx.quadraticCurveTo(bx+s*w*.9,gy-w*1.9,bx+s*L*.4,gy-w*1.75);
    cx.quadraticCurveTo(bx+s*L*.8,gy-w*1.75,bx+s*L,gy-w*2.3);
    cx.quadraticCurveTo(bx+s*L*1.1,gy-w*.7,bx+s*L*.8,gy-w*.15);
    cx.lineTo(bx+s*w*.4,gy); cx.quadraticCurveTo(bx-s*w*.6,gy-w*.2,bx-s*w*.5,gy-w*2.6); cx.fill();
    cx.save(); cx.clip();
    cx.fillStyle = "#4A4F54"; cx.fillRect(Math.min(bx+s*L*.36,bx+s*L*.86),gy-w*3,L*.5,w*3.2);
    cx.restore();
    cx.strokeStyle = "#FFFFFF"; cx.lineWidth = w*1.25;
    cx.beginPath(); cx.moveTo(tx,ty); cx.lineTo(tx+(bx-tx)*.1,ty+(gy-ty)*.1); cx.stroke();
    mitten(hx,hy,m*.21,s*1.35,s);
  }

  function drawScarf(x,y,w,t,r,s){
    /* two tails first, the wrap over them */
    [[.12,.95],[-.2,.74]].forEach(function(q,i){
      cx.save(); cx.translate(x-s*w*.42,y+t*.45); cx.rotate(q[0]*s);
      var tw = t*.86, tl = r*q[1];
      cx.fillStyle = KNIT;
      cx.beginPath(); cx.roundRect(-tw/2,0,tw,tl,tw*.2); cx.fill();
      cx.fillStyle = "#F7C325"; cx.fillRect(-tw/2,tl*.66,tw,tl*.12);
      if(i===0){ cx.fillStyle = "rgba(0,0,0,.16)"; cx.fillRect(-tw/2,0,tw,tl*.3); }
      cx.restore();
    });
    cx.beginPath();
    cx.moveTo(x-w,y-t*.5);
    cx.quadraticCurveTo(x,y+t*.5,x+w,y-t*.5);
    cx.quadraticCurveTo(x+w*1.09,y+t*.05,x+w*.98,y+t*.52);
    cx.quadraticCurveTo(x,y+t*1.6,x-w*.98,y+t*.52);
    cx.quadraticCurveTo(x-w*1.09,y+t*.05,x-w,y-t*.5);
    cx.closePath();
    cx.fillStyle = KNIT; cx.fill();
    cx.save(); cx.clip();
    cx.strokeStyle = "rgba(255,255,255,.2)"; cx.lineWidth = t*.2;
    cx.beginPath(); cx.moveTo(x-w,y-t*.22); cx.quadraticCurveTo(x,y+t*.8,x+w,y-t*.22); cx.stroke();
    cx.restore();
  }

  function drawFace(x,y,r){
    cx.fillStyle = "rgba(232,120,110,.26)";
    cx.beginPath(); cx.ellipse(x-r*.56,y+r*.24,r*.15,r*.1,0,0,6.3); cx.fill();
    cx.beginPath(); cx.ellipse(x+r*.58,y+r*.24,r*.15,r*.1,0,0,6.3); cx.fill();
    [-.27,.27].forEach(function(k){
      cx.fillStyle = INK;
      cx.beginPath(); cx.ellipse(x+k*r,y-r*.07,Math.max(1,r*.07),Math.max(1.2,r*.1),0,0,6.3); cx.fill();
      if(r>13){ cx.fillStyle = "#fff"; dot(x+k*r-r*.02,y-r*.11,r*.026); }
    });
    cx.strokeStyle = INK; cx.lineCap = "round"; cx.lineWidth = Math.max(1,r*.05);
    cx.beginPath(); cx.moveTo(x-r*.2,y+r*.34); cx.quadraticCurveTo(x+r*.02,y+r*.53,x+r*.24,y+r*.33); cx.stroke();
    /* a round-ended carrot */
    var g = cx.createLinearGradient(x,y,x,y+r*.26);
    g.addColorStop(0,"#F79A45"); g.addColorStop(1,"#E0692A");
    cx.fillStyle = g;
    cx.beginPath(); cx.moveTo(x+r*.02,y+r*.03);
    cx.quadraticCurveTo(x+r*.24,y+r*.06,x+r*.4,y+r*.16);
    cx.quadraticCurveTo(x+r*.43,y+r*.2,x+r*.37,y+r*.21);
    cx.quadraticCurveTo(x+r*.18,y+r*.25,x+r*.02,y+r*.23);
    cx.bezierCurveTo(x-r*.12,y+r*.22,x-r*.12,y+r*.04,x+r*.02,y+r*.03);
    cx.fill();
  }

  /* a hockey helmet in club gold, with a clear half visor */
  function drawHelmet(x,y,r){
    cx.beginPath();
    cx.moveTo(x-r*.82,y-r*.34); cx.quadraticCurveTo(x,y-r*.52,x+r*.82,y-r*.34);
    cx.lineTo(x+r*.8,y-r*.06); cx.quadraticCurveTo(x+r*.45,y+r*.06,x,y+r*.05);
    cx.quadraticCurveTo(x-r*.45,y+r*.06,x-r*.8,y-r*.06); cx.closePath();
    cx.fillStyle = "rgba(150,190,214,.26)"; cx.fill();
    cx.strokeStyle = "rgba(120,160,186,.6)"; cx.lineWidth = Math.max(.7,r*.025); cx.stroke();

    cx.beginPath();
    cx.moveTo(x-r*1.05,y+r*.02);
    cx.bezierCurveTo(x-r*1.16,y-r*.74,x-r*.66,y-r*1.12,x,y-r*1.12);
    cx.bezierCurveTo(x+r*.66,y-r*1.12,x+r*1.16,y-r*.74,x+r*1.05,y+r*.02);
    cx.bezierCurveTo(x+r*1.02,y+r*.24,x+r*.8,y+r*.22,x+r*.8,y+r*.02);
    cx.bezierCurveTo(x+r*.8,y-r*.24,x+r*.74,y-r*.34,x+r*.6,y-r*.39);
    cx.quadraticCurveTo(x,y-r*.53,x-r*.6,y-r*.39);
    cx.bezierCurveTo(x-r*.74,y-r*.34,x-r*.8,y-r*.24,x-r*.8,y+r*.02);
    cx.bezierCurveTo(x-r*.8,y+r*.22,x-r*1.02,y+r*.24,x-r*1.05,y+r*.02);
    cx.closePath();
    var g = cx.createRadialGradient(x-r*.4,y-r*.85,r*.05,x-r*.1,y-r*.4,r*1.25);
    g.addColorStop(0,"#FFE484"); g.addColorStop(.45,"#F7C325"); g.addColorStop(1,"#C98F0C");
    cx.fillStyle = g; cx.fill();
    cx.save(); cx.clip();
    /* the seam between the two shells, and the air slots */
    cx.lineCap = "round";
    cx.strokeStyle = "rgba(120,80,0,.5)"; cx.lineWidth = Math.max(.8,r*.035);
    cx.beginPath(); cx.moveTo(x-r*1.1,y-r*.36); cx.quadraticCurveTo(x-r*.62,y-r*.74,x,y-r*.74);
    cx.quadraticCurveTo(x+r*.62,y-r*.74,x+r*1.1,y-r*.36); cx.stroke();
    cx.strokeStyle = INK; cx.lineWidth = Math.max(1,r*.075);
    [[-.42,-.86,-.25,-.93],[-.08,-.96,.08,-.96],[.25,-.93,.42,-.86]].forEach(function(v){
      cx.beginPath(); cx.moveTo(x+v[0]*r,y+v[1]*r); cx.lineTo(x+v[2]*r,y+v[3]*r); cx.stroke();
    });
    cx.restore();
    cx.fillStyle = INK; dot(x-r*.93,y-r*.02,Math.max(.7,r*.045)); dot(x+r*.93,y-r*.02,Math.max(.7,r*.045));
  }

  /* the top ball is the head, the one under it has the arms */
  function drawSnowman(top){
    var mid = top.on, r = top.r, m = mid.r, low = root(top);
    /* the stick goes on the right unless the edge is in the way */
    var s = mid.x+Math.max(m*1.5,low.r*1.08+m*.2)+m > W ? -1 : 1;
    /* a waving arm */
    var ax = mid.x-s*m*1.62, ay = mid.y-m*.62;
    twig(mid.x-s*m*.86,mid.y-m*.12, mid.x-s*m*1.34,mid.y-m*.06, ax,ay, Math.max(1.6,m*.085));
    mitten(ax-s*m*.03,ay-m*.1,m*.21,-s*.35,-s);
    drawStick(mid,low,s);
    [.12,.4,.68].forEach(function(k){
      cx.fillStyle = INK; dot(mid.x,mid.y+m*k,Math.max(1.1,m*.058));
      if(m>16){ cx.fillStyle = "rgba(255,255,255,.5)"; dot(mid.x-m*.018,mid.y+m*k-m*.02,m*.016); }
    });
    /* the scarf sits where the two balls really meet */
    var d = Math.max(1,mid.y-top.y), a = clamp((r*r-m*m+d*d)/(2*d),r*.55,r*.92);
    drawFace(top.x,top.y,r);
    drawScarf(top.x,top.y+a,Math.sqrt(r*r-a*a)*1.06+r*.04,r*.27,r,s);
    drawHelmet(top.x,top.y,r);
  }

  function draw(){
    cx.clearRect(0,0,W,H); bk.clearRect(0,0,W,H);
    var k, p;
    cx.fillStyle = "#FFFFFF";
    for(k=0;k<flakes.length;k++){
      p = flakes[k];
      cx.globalAlpha = .4+p.z*.5;
      cx.beginPath(); cx.arc(p.x,p.y,p.r,0,6.3); cx.fill();
    }
    cx.globalAlpha = 1;
    fields.forEach(drawField);
    balls.forEach(function(b){ if(!b.on && b!==held) drawStack(b); });
    if(held) drawStack(held);
    cx.fillStyle = "#F1F5F8";
    for(k=0;k<bits.length;k++){ p = bits[k]; cx.beginPath(); cx.arc(p.x,p.y,p.r,0,6.3); cx.fill(); }
  }
  function drawStack(b){
    for(var c=b;c;c=c.up) drawBall(c);
    if(b.up) drawSnowman(tip(b));
  }

  /* ---------------- the clock ------------------------------- */
  var seen = true, raf = 0, last = 0, rest = 0;

  function tick(dt){
    clock += dt;
    moveBits(dt);
    if(held) moveHeld(dt);
    moveBalls(dt);
  }
  function advance(dt){
    rest += dt;
    while(rest>=STEP){ tick(STEP); rest -= STEP; }
    moveFlakes(dt);
    settle(); settle();
  }
  function frame(now){
    raf = 0;
    if(!seen || document.hidden || !fields.length) return;
    if(now-last<10.5){ raf = requestAnimationFrame(frame); return; }   // 144 and 180 Hz screens: every second frame
    var dt = Math.min(.05,(now-last)/1000||0);
    last = now;
    advance(dt);
    draw();
    raf = requestAnimationFrame(frame);
  }
  function wake(){
    if(raf || !seen || document.hidden) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
  document.addEventListener("visibilitychange",wake);
  new IntersectionObserver(function(e){ seen = e[e.length-1].isIntersecting; wake(); }).observe(hero);

  /* ---------------- controls -------------------------------- */
  var ctl = document.createElement("div");
  ctl.className = "snowctl";
  ctl.innerHTML = (still ? "" : '<button type="button" data-snow="storm" aria-pressed="false">Blizzard</button>')+
    '<button type="button" data-snow="melt">Melt</button>';
  ctl.addEventListener("click",function(e){
    var b = e.target.closest("button");
    if(!b) return;
    if(b.dataset.snow==="melt"){ melt(); return; }
    storm = !storm;
    b.textContent = storm ? "Calm" : "Blizzard";
    b.setAttribute("aria-pressed",storm);
  });
  inner.appendChild(ctl);

  /* ---------------- start, and again on every new size ------ */
  var sig = "";
  function check(){
    var a = inner.getBoundingClientRect(), b = h1.getBoundingClientRect();
    var s = [a.width,a.height,b.top-a.top,b.height].map(Math.round).join();
    if(s===sig) return;
    sig = s; build(); wake();
  }
  var st = getComputedStyle(h1);
  document.fonts.load(st.fontSize+" "+st.fontFamily,"SLAPING TUD").catch(function(){}).then(function(){ return document.fonts.ready; }).then(function(){
    var ro = new ResizeObserver(check);
    ro.observe(inner); ro.observe(h1);
    var about = hero.querySelector(".heroabout");
    if(about) ro.observe(about);
    check();
  });

  /* for the console and for tests; run(2) plays two seconds at once */
  window.StudsSnow = {
    refresh:function(){ if(sig){ sig = ""; check(); } },        // the wordmark was changed
    run:function(sec){ for(var t=0;t<sec;t+=1/60) advance(1/60); draw(); },
    get balls(){ return balls; }, get bits(){ return bits; }, get fields(){ return fields; },
    get held(){ return held; }, get flakes(){ return flakes; }
  };
})();
