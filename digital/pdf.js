/* Makes an A4 PDF: nine cards per page, with optional backs. No library needed. */
async function sheetPage(ids,ovs,back,label){
  const S=2067/210,c=document.createElement('canvas');c.width=2067;c.height=2923;const g=c.getContext('2d');
  g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.scale(S,S);
  const pos=k=>[10.5+63*(k%3),16.5+88*Math.floor(k/3)],n=ids.length;
  if(back){const im=await loadImg('img/back.jpg');
    for(let k=0;k<n;k++){const [x0,y]=pos(k),x=136.5+10.5-x0;/* mirrored, for flipping on the long edge */
      g.fillStyle='#f6bc30';g.fillRect(x-2,y-2,67,92)}
    for(let k=0;k<n;k++){const [x0,y]=pos(k),x=147-x0;g.save();rr(g,x+3.5,y+6,56,76,6);g.clip();g.drawImage(im,x+3.5,y+6,56,76);g.restore()}}
  else{ids.forEach((i,k)=>{const [x,y]=pos(k);g.fillStyle=CARDS[i].p>1?'#8a5cc4':'#b88a1c';g.fillRect(x-2,y-2,67,92)});
    for(let k=0;k<n;k++){const [x,y]=pos(k);await drawCard(g,ids[k],x,y,63,ovs[ids[k]])}
    g.fillStyle='#888';g.textAlign='center';g.font='500 2.5px Fredoka,sans-serif';g.fillText(label,105,292)}
  g.fillStyle='#999';for(let i=0;i<4;i++){const x=10.5+63*i,y=16.5+88*i;g.fillRect(x-.06,8,.12,5.5);g.fillRect(x-.06,283.5,.12,5.5);g.fillRect(3,y-.06,4.5,.12);g.fillRect(202.5,y-.06,4.5,.12)}
  return new Promise(ok=>c.toBlob(async b=>ok({w:c.width,h:c.height,data:new Uint8Array(await b.arrayBuffer())}),'image/jpeg',.9))}
function buildPdf(pages){
  const enc=new TextEncoder(),out=[];let len=0;const off=[];const put=x=>{const b=typeof x==='string'?enc.encode(x):x;out.push(b);len+=b.length};
  const obj=(n,f)=>{off[n]=len;put(n+' 0 obj\n');f();put('\nendobj\n')};
  put('%PDF-1.4\n');obj(1,()=>put('<</Type/Catalog/Pages 2 0 R>>'));
  obj(2,()=>put(`<</Type/Pages/Count ${pages.length}/Kids[${pages.map((_,i)=>3+i*3+' 0 R').join(' ')}]>>`));
  pages.forEach((p,i)=>{const n=3+i*3,s='q 595.28 0 0 841.89 0 0 cm /I Do Q';
    obj(n,()=>put(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</I ${n+1} 0 R>>>>/Contents ${n+2} 0 R>>`));
    obj(n+1,()=>{put(`<</Type/XObject/Subtype/Image/Width ${p.w}/Height ${p.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${p.data.length}>>\nstream\n`);put(p.data);put('\nendstream')});
    obj(n+2,()=>put(`<</Length ${s.length}>>\nstream\n${s}\nendstream`))});
  const x=len,N=3+pages.length*3;put(`xref\n0 ${N}\n0000000000 65535 f \n`);for(let i=1;i<N;i++)put(String(off[i]).padStart(10,'0')+' 00000 n \n');
  put(`trailer\n<</Size ${N}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);return new Blob(out,{type:'application/pdf'})}
async function cardsPdf(ids,ovs,backs,name,tick){await ready;const pages=[],T=Math.ceil(ids.length/9);
  for(let s=0;s<T;s++){const part=ids.slice(s*9,s*9+9);tick(`${s+1} / ${T}`);pages.push(await sheetPage(part,ovs,false,`${name}  ${s+1} / ${T}`));if(backs)pages.push(await sheetPage(part,ovs,true));await new Promise(r=>setTimeout(r))}
  return buildPdf(pages)}
/* save a file: through claude.ai in the preview, as a normal download on the website */
async function saveFile(blob,filename){
  if(window.claude&&claude.use){const d=await claude.use('downloads');if(d){await d.save({filename,data:blob});return}}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}
