const fs=require("fs");
const files=fs.readdirSync(".").filter(f=>f.endsWith(".html"));
const pub=files.filter(f=>!["account.html","admin.html","sign-in.html"].includes(f));
let log=[];
for(const f of pub){
  let s=fs.readFileSync(f,"utf8"), o=s;
  // 1. stylesheet
  if(!s.includes("css/grid.css")) s=s.replace('<link rel="stylesheet" href="css/base.css">','<link rel="stylesheet" href="css/base.css">\n<link rel="stylesheet" href="css/grid.css">');
  // 2. footer: four columns -> brand + three
  s=s.replace(/<div class="fgrid">/,'<div class="fgrid row g-4">');
  s=s.replace(/<div class="fcol">\s*<div class="wordmark">/,m=>m.replace('class="fcol"','class="fcol col-12 col-lg-3"'));
  s=s.replace(/<div class="fcol"><h5>/g,'<div class="fcol col-6 col-md-4 col-lg-3"><h5>');
  // 3. sign-up (index, join)
  s=s.replace(/<div class="joingrid2 even">\s*<div>/,m=>m.replace('class="joingrid2 even"','class="joingrid2 even row gx-4 gx-lg-5 gy-4"').replace('<div>','<div class="col-lg-7">'));
  s=s.replace(/<aside class="visitcard">([\s\S]*?)<\/aside>/,'<div class="col-lg-5"><aside class="visitcard">$1</aside></div>');
  // 4. paired form fields
  s=s.replace(/<div class="fpair">/g,'<div class="row g-3">');
  s=s.replace(/(<div class="row g-3">)([\s\S]*?)(\n\s*<\/div>\n)/g,(m,a,b,c)=>a+b.replace(/<div>(<label)/g,'<div class="col-sm-6">$1').replace(/(\n\s*)<div>(\s*<label)/g,'$1<div class="col-sm-6">$2')+c);
  // 5. training
  s=s.replace('<div class="trgrid">\n        <div>','<div class="trgrid row gx-4 gx-lg-5 gy-4">\n        <div class="col-md-6">');
  s=s.replace('<div class="kitpanel">','<div class="col-md-6"><div class="kitpanel">');
  if(f==="training.html"){ // close the extra wrapper after the kitpanel's last button
    s=s.replace(/(<button class="addtile" data-add="kit">\+ Add an item<\/button>\n\s*<\/div>)/,'$1</div>');
  }
  s=s.replace(/<div class="trwhere( ct-find)?"( id="where")?>/,m=>m.replace('class="trwhere','class="row g-0 trwhere'));
  s=s.replace(/(<div class="ph trwhere__photo")/,'$1'.replace('class="ph','class="col-md-8 ph'));
  s=s.replace(/class="ph trwhere__photo"/,'class="col-md-8 ph trwhere__photo"').replace(/class="trwhere__card"/,'class="col-md-4 trwhere__card"');
  // 6. stats / competitions card rows
  s=s.replace('class="pgrid pgrid--3 leaders"','class="leaders row row-cols-1 row-cols-md-3 gx-4 gx-lg-5 gy-5"');
  s=s.replace('class="pgrid pgrid--4"','class="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-3"');
  if(s!==o){fs.writeFileSync(f,s);log.push(f)}
}
console.log(log.join(" "));
