// Generates css/grid.css: Bootstrap 5.3 grid classes only (container, row, col, row-cols, g-*, a few flex helpers).
const bps=[["",0],["sm",576],["md",768],["lg",992],["xl",1200],["xxl",1400]];
const maxw={sm:540,md:720,lg:960,xl:1140,xxl:1320};
const gut={0:0,1:".25rem",2:".5rem",3:"1rem",4:"1.5rem",5:"3rem"};
let o=`/* ============================================================
   grid.css - the Bootstrap 5.3 grid, and only the grid.
   Same class names and breakpoints as
   https://getbootstrap.com/docs/5.3/examples/grid/
   (sm 576 / md 768 / lg 992 / xl 1200 / xxl 1400), without
   Bootstrap's reboot, buttons, forms or colours, so fonts and
   tones stay the site's own. Generated; edit the generator,
   not this file.
   ============================================================ */
.row{--bs-gutter-x:1.5rem;--bs-gutter-y:0;display:flex;flex-wrap:wrap;margin-top:calc(-1*var(--bs-gutter-y));margin-right:calc(-.5*var(--bs-gutter-x));margin-left:calc(-.5*var(--bs-gutter-x))}
.row>*{box-sizing:border-box;flex-shrink:0;width:100%;max-width:100%;padding-right:calc(var(--bs-gutter-x)*.5);padding-left:calc(var(--bs-gutter-x)*.5);margin-top:var(--bs-gutter-y)}
.container,.container-fluid{width:100%;padding-right:calc(var(--bs-gutter-x,1.5rem)*.5);padding-left:calc(var(--bs-gutter-x,1.5rem)*.5);margin-right:auto;margin-left:auto}
`;
for(const [b,w] of bps){
  const s=b?"-"+b:"";
  let r="";
  if(b) r+=`.container-${b}{width:100%;padding-right:calc(var(--bs-gutter-x,1.5rem)*.5);padding-left:calc(var(--bs-gutter-x,1.5rem)*.5);margin-right:auto;margin-left:auto}\n`;
  r+=`.col${s}{flex:1 0 0%}\n.row-cols${s}-auto>*{flex:0 0 auto;width:auto}\n`;
  for(let i=1;i<=6;i++) r+=`.row-cols${s}-${i}>*{flex:0 0 auto;width:${+(100/i).toFixed(6)}%}\n`;
  r+=`.col${s}-auto{flex:0 0 auto;width:auto}\n`;
  for(let i=1;i<=12;i++) r+=`.col${s}-${i}{flex:0 0 auto;width:${+(i/12*100).toFixed(6)}%}\n`;
  for(let i=0;i<=11;i++) r+=`.offset${s}-${i}{margin-left:${i?+(i/12*100).toFixed(6)+"%":0}}\n`;
  for(const k in gut){
    r+=`.g${s}-${k},.gx${s}-${k}{--bs-gutter-x:${gut[k]}}\n.g${s}-${k},.gy${s}-${k}{--bs-gutter-y:${gut[k]}}\n`;
  }
  for(const [n,v] of [["start","flex-start"],["center","center"],["end","flex-end"],["stretch","stretch"]]) r+=`.align-items${s}-${n}{align-items:${v}!important}\n`;
  for(const [n,v] of [["start","flex-start"],["center","center"],["end","flex-end"],["between","space-between"]]) r+=`.justify-content${s}-${n}{justify-content:${v}!important}\n`;
  r+=`.order${s}-first{order:-1!important}\n.order${s}-last{order:13!important}\n`;
  for(let i=0;i<=5;i++) r+=`.order${s}-${i}{order:${i}!important}\n`;
  o+= w? `@media (min-width:${w}px){\n${(maxw[b]?`.container{max-width:${maxw[b]}px}\n`:"")}${r}}\n` : r;
}
require("fs").writeFileSync(process.argv[2],o);
