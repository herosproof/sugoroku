/* ── small helpers shared by every screen ── */
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ruby=s=>esc(s).replace(/([\u4e00-\u9fff々]+)\(([ぁ-ゖァ-ヺー]+)\)/g,'<ruby>$1<rt>$2</rt></ruby>').replace(/\n/g,'<br>');
const store={get(k){try{return JSON.parse(localStorage.getItem('hp-sg-'+k))}catch(e){return null}},set(k,v){try{localStorage.setItem('hp-sg-'+k,JSON.stringify(v))}catch(e){}}};
let toastT;function toast(t){$('toast').innerHTML=ruby(t);$('toast').classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>$('toast').classList.remove('on'),2200)}
let screen='home';
function go(s){screen=s;document.body.classList.toggle('playing',s==='game');$('toast').classList.remove('on');for(const x of ['home','setup','game','maker'])$(x).hidden=x!==s;closeModal();scrollTo(0,0);if(s==='maker')drawMaker();if(s==='home')$('b-cont').hidden=!hasGame()}
function modal(html,{wide,color}={}){const b=$('box');b.className=wide?'wide':'';b.style.setProperty('--b',color||'');b.innerHTML=html;$('modal').hidden=false;b.scrollTop=0;return b}
function closeModal(){$('modal').hidden=true;$('box').innerHTML=''}

/* ── card sets: {id,name,ov:{cardNumber:{q,j,h}},off:[cards left out]} ── */
let sets=store.get('sets')||[],curSet=store.get('curSet')||null,filter='all';
const saveSets=()=>{store.set('sets',sets);store.set('curSet',curSet)};
const theSet=()=>sets.find(s=>s.id===curSet);
const setIds=s=>CARDS.map((_,i)=>i).filter(i=>!s||!s.off.includes(i));
function newSet(name){const s={id:'s'+Date.now().toString(36)+Math.floor(Math.random()*999),name:name||'My cards '+(sets.length+1),ov:{},off:[]};sets.push(s);curSet=s.id;saveSets();return s}
function ensureSet(){return theSet()||(sets[0]?(curSet=sets[0].id,sets[0]):newSet())}
function drawMaker(){const s=ensureSet();
  $('mk-set').innerHTML=sets.map(x=>`<option value="${esc(x.id)}">${esc(x.name)}</option>`).join('');$('mk-set').value=s.id;$('mk-name').value=s.name;
  $('mk-count').textContent=`${setIds(s).length} cards, ${Object.keys(s.ov).length} changed / ${setIds(s).length}枚・変えたカード ${Object.keys(s.ov).length}枚`;
  for(const b of $('mk-filter').children)b.classList.toggle('on',b.dataset.v===filter);
  const show=CARDS.map((_,i)=>i).filter(i=>filter==='all'||(filter==='on'?!s.off.includes(i):s.ov[i]));
  const g=$('mk-grid');g.innerHTML=show.length?'':'<p class="tip">No cards here yet. まだカードがないよ。</p>';
  for(const i of show){const b=document.createElement('button');b.className='cb'+(s.off.includes(i)?' off':'');b.append(cardEl(i,s.ov[i],320));
    const t=s.off.includes(i)?'Not in set 使わない':s.ov[i]?'Changed 変えたよ':'';if(t)b.insertAdjacentHTML('beforeend',`<span class="badge">${t}</span>`);b.onclick=()=>editCard(i);g.append(b)}}
const HINTS=['I like...','Yes, I do! / No, I don\'t!','Yes, I can! / No, I can\'t!','It\'s...','I\'m...','My ○○ is...','I want to ○○.','I like ○○ because ○○.'];
function editCard(i){const s=ensureSet(),d=CARDS[i],v=Object.assign({q:d.q,j:d.j,h:d.h},s.ov[i]);
  const b=modal(`<h2>${esc(d.n)} <small>${esc(d.jn)}</small></h2><div class="edit"><canvas class="card" width="630" height="880"></canvas><div>
   <label>Question (English) <small>英語の質問</small><textarea id="e-q" rows="3" maxlength="90"></textarea></label>
   <label>Japanese <small>日本語</small><textarea id="e-j" rows="2" maxlength="60"></textarea></label>
   <label>Answer hint <small>答えのヒント</small><textarea id="e-h" rows="2" maxlength="80"></textarea></label>
   <div class="chips">${HINTS.map(h=>`<button type="button">${esc(h)}</button>`).join('')}</div>
   <label class="ck" style="display:flex;gap:10px;align-items:center"><input type="checkbox" id="e-on"> Use this card in my set <small>このカードを使う</small></label></div></div>
   <div class="btns"><button id="e-prev" aria-label="Previous card">←</button><button id="e-reset">Original text <small>もとにもどす</small></button><button class="gold" id="e-ok">Done <small>できた！</small></button><button id="e-next" aria-label="Next card">→</button></div>`,{wide:true});
  const c=b.querySelector('canvas'),f={q:$('e-q'),j:$('e-j'),h:$('e-h')};let job=0;
  const paint=async()=>{const my=++job,o=document.createElement('canvas');o.width=630;o.height=880;await ready;await drawCard(o.getContext('2d'),i,0,0,630,v);if(my===job)c.getContext('2d').drawImage(o,0,0)};
  const keep=()=>{for(const k in f)v[k]=f[k].value;if(v.q===d.q&&v.j===d.j&&v.h===d.h)delete s.ov[i];else s.ov[i]={...v};saveSets();paint()};
  for(const k in f){f[k].value=v[k];f[k].oninput=keep}
  b.querySelectorAll('.chips button').forEach(x=>x.onclick=()=>{f.h.value=x.textContent;keep()});
  $('e-on').checked=!s.off.includes(i);$('e-on').onchange=e=>{s.off=s.off.filter(x=>x!==i);if(!e.target.checked)s.off.push(i);saveSets()};
  $('e-reset').onclick=()=>{for(const k in f)f[k].value=d[k];keep()};
  $('e-ok').onclick=()=>{closeModal();drawMaker()};$('e-prev').onclick=()=>editCard((i+55)%56);$('e-next').onclick=()=>editCard((i+1)%56);paint()}
$('mk-set').onchange=e=>{curSet=e.target.value;saveSets();drawMaker()};
$('mk-new').onclick=()=>{newSet();filter='all';drawMaker();$('mk-name').focus();$('mk-name').select()};
$('mk-name').oninput=e=>{theSet().name=e.target.value||'My cards';saveSets();$('mk-set').selectedOptions[0].textContent=theSet().name};
$('mk-del').onclick=()=>{const s=theSet();modal(`<h2>Delete "${esc(s.name)}"?</h2><p>This can't be undone. ${ruby('けすと、元(もと)にもどせないよ。')}</p><div class="btns"><button id="d-no">Keep it <small>けさない</small></button><button class="gold" id="d-yes">Delete <small>けす</small></button></div>`);$('d-no').onclick=closeModal;$('d-yes').onclick=()=>{sets=sets.filter(x=>x!==s);curSet=sets[0]?sets[0].id:null;ensureSet();saveSets();closeModal();drawMaker()}};
$('mk-filter').onclick=e=>{const b=e.target.closest('button');if(b){filter=b.dataset.v;drawMaker()}};
$('mk-pdf').onclick=()=>{const s=theSet(),n=setIds(s).length;if(!n)return toast('This set has no cards. このセットにはカードがないよ。');
  modal(`<h2>Print your cards <small>${ruby('カードを印刷(いんさつ)しよう')}</small></h2><div class="en">"${esc(s.name)}": ${n} cards</div>
   <label class="ck pbk"><input type="checkbox" id="p-backs" checked><span>Print the card backs, too <small>${ruby('カードのうらも印刷(いんさつ)する')}</small></span></label><p class="word pg" id="p-n"></p>
   <ul class="plist"><li>Print at 100% on A4 paper. <span>${ruby('A4・100%で印刷(いんさつ)してね。')}</span></li><li id="p-flip">Print on both sides. Flip on the long edge. <span>${ruby('両面(りょうめん)印刷(いんさつ)で「長辺(ちょうへん)とじ」をえらんでね。')}</span></li><li>Cut along the lines. <span>${ruby('線(せん)にそって切(き)ってね。')}</span></li></ul>
   <div class="btns"><button id="p-x">Back <small>もどる</small></button><button class="gold" id="p-go">Make the PDF <small>${ruby('PDFを作(つく)る')}</small></button></div>`);
  const pg=()=>{const k=Math.ceil(n/9)*($('p-backs').checked?2:1);$('p-n').textContent=`A4 × ${k} page${k>1?'s':''} ・ ${k}ページ`;$('p-flip').hidden=!$('p-backs').checked};pg();$('p-backs').onchange=pg;$('p-x').onclick=closeModal;
  $('p-go').onclick=async e=>{const b=e.currentTarget;b.disabled=$('p-x').disabled=true;
    try{const pdf=await cardsPdf(setIds(s),s.ov,$('p-backs').checked,s.name,t=>b.textContent='Page '+t);window.lastPdf=pdf;await saveFile(pdf,(s.name.replace(/[^\w\u3040-\u9fff -]/g,'').trim()||'cards')+'.pdf');closeModal();toast('Your PDF is ready! PDFができたよ！')}
    catch(x){toast('The PDF was not saved. Please try again. もう一度(いちど)ためしてね。');b.disabled=$('p-x').disabled=false;b.textContent='Make the PDF'}}};
$('mk-save').onclick=async()=>{const s=theSet();try{await saveFile(new Blob([JSON.stringify({heroCards:1,name:s.name,ov:s.ov,off:s.off})],{type:'application/json'}),(s.name.replace(/[^\w\u3040-\u9fff -]/g,'').trim()||'cards')+'.json')}catch(x){toast('The file was not saved. 保存(ほぞん)できなかったよ。')}};
$('mk-load').onclick=()=>$('mk-file').click();
$('mk-file').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const d=JSON.parse(await f.text());if(!d.heroCards)throw 0;const s=newSet(String(d.name).slice(0,30));
  for(const k in d.ov)if(CARDS[+k]){const o=d.ov[k];s.ov[+k]={q:String(o.q||'').slice(0,90),j:String(o.j||'').slice(0,60),h:String(o.h||'').slice(0,80)}}
  s.off=(Array.isArray(d.off)?d.off:[]).map(Number).filter(x=>CARDS[x]);saveSets();drawMaker();toast('Card set added! セットをついかしたよ！')}catch(x){toast("That isn't a card set file. カードセットのファイルではないよ。")}};
$('mk-play').onclick=()=>{opt.set=curSet;openSetup()};
