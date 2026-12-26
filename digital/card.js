/* Draws one Encounter Card on a canvas. All sizes are in mm on a 63 x 88 card. */
const IMG={};
function loadImg(src){return IMG[src]=IMG[src]||new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src})}
const cardImg=i=>'img/c'+String(i).padStart(2,'0')+'.jpg';
const cjk=c=>/[\u3000-\u9fff\uff00-\uffef]/.test(c);
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
/* fit text in a box: keep the typed line breaks if they fit, otherwise wrap */
function fitText(g,text,font,max,min,W,H,lh){
  const raw=text.split('\n');const set=s=>{g.font=font.replace('$',s)};
  for(let s=max;s>=max*.76;s-=.08){set(s);if(raw.length*s*lh<=H&&raw.every(l=>g.measureText(l).width<=W))return{s,lines:raw}}
  let last;
  for(let s=max;s>=min;s-=.08){set(s);const out=[];let bad=false;
    for(const l of raw){const parts=[];let w='';for(const c of l){if(cjk(c)){if(w)parts.push(w);parts.push(c);w=''}else if(c===' '){parts.push(w+' ');w=''}else w+=c}if(w)parts.push(w);
      let cur='';for(const p of parts){if(g.measureText((cur+p).trimEnd()).width>W&&cur){out.push(cur.trimEnd());cur=p}else cur+=p;if(g.measureText(p.trimEnd()).width>W)bad=true}out.push(cur.trimEnd())}
    last={s,lines:out};if(!bad&&out.length*s*lh<=H)return last}
  return last}
function lines(g,f,font,x,y,lh,color){g.font=font.replace('$',f.s);g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';f.lines.forEach((l,i)=>g.fillText(l,x,y+(i+.5)*f.s*lh))}
const EN="600 $px Fredoka,'Zen Maru Gothic',sans-serif",JP="500 $px 'Zen Maru Gothic',sans-serif";
function gem(g,x,y,h){g.save();g.translate(x,y);g.scale(h/26,h/26);g.lineJoin='round';let p=new Path2D('M10 1L18 8 15.5 20 9 25 3 19 2 8Z');g.fillStyle='#8a55d6';g.strokeStyle='#4d2a86';g.lineWidth=1.4;g.fill(p);g.stroke(p);g.strokeStyle='#e5d3ff';g.lineWidth=1.1;g.stroke(new Path2D('M10 1L7 9 9 25M7 9L2 8M7 9L18 8'));g.restore()}
function cup(g,x,y,h){g.save();g.translate(x,y);g.scale(h/24,h/24);g.strokeStyle='#8a5a00';g.lineWidth=1.5;g.stroke(new Path2D('M6 4H2.5c0 4 1.5 6 4 6.3M18 4h3.5c0 4-1.5 6-4 6.3'));g.lineWidth=1.3;let p=new Path2D('M6 2h12v7a6 6 0 0 1-12 0Z');g.fillStyle='#f2b51d';g.fill(p);g.stroke(p);p=new Path2D('M10.5 15h3v4h-3zM7 19h10v3H7z');g.fillStyle='#c98a0c';g.fill(p);g.stroke(p);g.restore()}
function bulb(g,x,y,h){g.save();g.translate(x,y);g.scale(h/26,h/26);g.beginPath();g.arc(10,9,8,0,7);g.fillStyle='#ffd23c';g.strokeStyle='#8a6a00';g.lineWidth=1.4;g.fill();g.stroke();const p=new Path2D('M6.5 17h7v5a3 3 0 0 1-7 0Z');g.fillStyle='#b9b3c4';g.strokeStyle='#6b6480';g.lineWidth=1.2;g.fill(p);g.stroke(p);g.restore()}
/* two characters have their own bubble, so that it points to their mouth: Messenger and Princess */
const BUB={4:'M5.5 13H25.8Q29.4 13 29.4 16.6V33.4L35.6 32.8L29.4 39.2V48.5Q29.4 52.1 25.8 52.1H5.5Q1.9 52.1 1.9 48.5V16.6Q1.9 13 5.5 13Z',
36:'M5.5 13H25.8Q29.4 13 29.4 16.6V45.56L38.80 44.96L29.4 48.3V48.5Q29.4 52.1 25.8 52.1H5.5Q1.9 52.1 1.9 48.5V16.6Q1.9 13 5.5 13Z'};
async function drawCard(g,i,x,y,W,ov){
  const c=Object.assign({},CARDS[i],ov||{}),[art,bub]=await Promise.all([loadImg(cardImg(i)),loadImg('img/bubble.png')]);
  const a=c.p>1?'#8a5cc4':'#b88a1c';
  g.save();g.translate(x,y);g.scale(W/63,W/63);
  g.fillStyle=a;g.fillRect(0,0,63,88);g.translate(2.1,2.1);
  g.save();rr(g,0,0,58.8,83.8,3.2);g.clip();g.fillStyle='#fff';g.fillRect(0,0,58.8,83.8);
  g.drawImage(art,25.8,8.4,33,52.8);g.fillStyle='#fff';g.fillRect(0,58.2,58.8,26);
  g.fillStyle=a;g.fillRect(0,0,58.8,8.4);g.restore();
  g.fillStyle='#fff';g.font=JP.replace('$',2.85).replace('500','700');g.textAlign='left';g.textBaseline='middle';g.fillText('であいカード',1.8,4.1);
  const pill=(r,w,t,ic)=>{rr(g,r-w,1.2,w,5.6,2.8);g.fillStyle='#fff';g.fill();ic(g,r-w+1.5,2.05,3.9);g.fillStyle='#3b2a55';g.font=EN.replace('$',3.4);g.textAlign='right';g.fillText(t,r-1.5,4.15)};
  const w2=c.p>1?11:9.4;pill(57.8,w2,String(c.p*5),cup);pill(57.8-w2-1.2,8.2,String(c.p),gem);
  if(BUB[i]){const p=new Path2D(BUB[i]);g.lineJoin='round';for(const [col,w] of [['#b9803a',2.5],['#fffaf0',2],['#b28ada',.75]]){g.fillStyle=w>1?col:'#f1e9fb';g.strokeStyle=col;g.lineWidth=w;g.fill(p);g.stroke(p)}
    g.fillStyle='#edb32c';for(const [sx,sy,s] of [[3.6,15.4,1],[27.5,15.3,.75],[3.5,49.1,.75],[27.2,49.7,1.15]]){g.save();g.translate(sx,sy);g.scale(s,s);g.fill(new Path2D('M0-1Q.12-.12 1 0Q.12.12 0 1Q-.12.12-1 0Q-.12-.12 0-1Z'));g.restore()}}
  else g.drawImage(bub,.4,11.5,i===47?28.5:36.5,42);
  const bw=i===47?21:27.4,bx=i===47?12.4:16;
  const q=fitText(g,c.q||' ',EN,3.46,2,bw,25,1.18),j=fitText(g,c.j||' ',JP,2.43,1.6,bw,12.5,1.4);
  const h=q.lines.length*q.s*1.18+1.8+j.lines.length*j.s*1.4,t=32.4-h/2;
  lines(g,q,EN,bx,t,1.18,'#1c1330');lines(g,j,JP,bx,t+q.lines.length*q.s*1.18+1.8,1.4,'#6d4a9c');
  rr(g,1.4,58.2,56,11.4,2);g.fillStyle='#fbeed3';g.fill();g.strokeStyle='#c9973a';g.lineWidth=.35;g.stroke();
  g.fillStyle='#241636';g.textAlign='center';g.font=EN.replace('$',c.n.length>16?3.5:3.88);g.fillText(c.n,29.4,62.1);g.fillStyle='#7a5320';g.font=JP.replace('$',2.47);g.fillText(c.jn,29.4,66.7);
  rr(g,1.4,71.1,56,11.2,2);g.fillStyle='#fff6cf';g.fill();
  const f=fitText(g,c.h||' ',EN.replace('600','500'),3.03,1.9,46,9.6,1.15);g.font=EN.replace('600','500').replace('$',f.s);
  const tw=Math.max(...f.lines.map(l=>g.measureText(l).width)),lx=29.4-(tw+4.8)/2;bulb(g,lx,74.4,4.6);
  lines(g,f,EN.replace('600','500'),lx+4.8+tw/2,76.75-f.lines.length*f.s*1.15/2,1.15,'#4a3c17');
  g.restore()}
/* a ready-made <canvas> card */
function cardEl(i,ov,w=300){const c=document.createElement('canvas');c.width=w;c.height=Math.round(w*88/63);c.className='card';c.setAttribute('role','img');c.setAttribute('aria-label',CARDS[i].n+': '+((ov&&ov.q)||CARDS[i].q).replace(/\n/g,' '));
  ready.then(()=>drawCard(c.getContext('2d'),i,0,0,w,ov));return c}
const ready=Promise.all([document.fonts.load("600 20px Fredoka"),document.fonts.load("500 20px 'Zen Maru Gothic'",'あ漢')]).catch(()=>{});
