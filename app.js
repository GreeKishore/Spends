
(function(){
'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CURS={INR:['₹','en-IN'],USD:['$','en-US'],EUR:['€','de-DE'],GBP:['£','en-GB'],AED:['AED ','en-AE'],SGD:['S$','en-SG']};
const nfc={};const fmtN=(loc,d)=>{const k=loc+d;return nfc[k]||(nfc[k]=new Intl.NumberFormat(loc,d?{minimumFractionDigits:2,maximumFractionDigits:2}:{maximumFractionDigits:0}))};
const cur=()=>CURS[(typeof settings==='object'&&settings&&settings.cur)||'INR']||CURS.INR;
const money=n=>{const c=cur(),a=Math.abs(n),whole=Math.abs(a-Math.round(a))<0.005;return (n<0?'-':'')+c[0]+fmtN(c[1],!whole).format(whole?Math.round(a):a)};
const pad=n=>String(n).padStart(2,'0');
const dstr=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>dstr(new Date());
const parseD=s=>{const p=s.split('-').map(Number);return new Date(p[0],p[1]-1,p[2])};

/* ---------- icons ---------- */
const P={home:'<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',list:'<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',wallet:'<path d="M3 7a2 2 0 0 1 2-2h13v4"/><path d="M3 7v11a2 2 0 0 0 2 2h14a1 1 0 0 0 1-1V9a1 1 0 0 0-1-1H5a2 2 0 0 1-2-1z"/><path d="M16 14h.01"/>',chart:'<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',plus:'<path d="M12 5v14M5 12h14"/>',mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'};
function icons(root){(root||document).querySelectorAll('[data-ic]').forEach(e=>{if(e.dataset.done)return;const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('fill','none');s.setAttribute('stroke','currentColor');s.setAttribute('stroke-width','2');s.setAttribute('stroke-linecap','round');s.setAttribute('stroke-linejoin','round');s.setAttribute('aria-hidden','true');s.innerHTML=P[e.dataset.ic]||'';e.replaceWith(s)})}

/* ---------- defaults ---------- */
const DEF_CATS=[['Food & dining','🍜','#e4572e','expense'],['Groceries','🛒','#1f9d8b','expense'],['Transport','🚇','#3f5fb0','expense'],['Fuel','⛽','#8453c4','expense'],['Rent & bills','🏠','#b88a1c','expense'],['Shopping','🛍️','#cc3d7c','expense'],['Health','💊','#3f9a45','expense'],['Entertainment','🎬','#1a93b8','expense'],['Travel','✈️','#7d6b55','expense'],['Education','📚','#a5472f','expense'],['Other','🧾','#6e7d89','expense'],['Salary','💼','#16845a','income'],['Freelance','💻','#2d8f6f','income'],['Interest & returns','📈','#3a9a5a','income'],['Other income','💰','#5a9f3c','income']].map(c=>({n:c[0],e:c[1],c:c[2],t:c[3],lim:0}));
const DEF_ACCS=[];
const KINDS={bank:['Bank account','🏦'],card:['Credit card','💳'],cash:['Cash','💵'],wallet:['Wallet','👛'],upi:['UPI','📱'],savings:['Savings','🐷'],other:['Other','🪙']};
const PICK_KINDS=['bank','card','cash','wallet'];
const BANKS=[['HDFC Bank','#004c8f'],['ICICI Bank','#e8731a'],['Axis Bank','#97144d'],['SBI','#2a4d9b'],['Kotak Mahindra','#d6252c'],['Yes Bank','#0a5aa8'],['IDFC First','#9c1d2f'],['IndusInd','#7a1f3d'],['Bank of Baroda','#e05a1b'],['PNB','#a0201f'],['Canara Bank','#1f7ab5'],['Federal Bank','#1a4e8a'],['AU Small Finance','#6b2a8c'],['RBL Bank','#1f3f8f']];
const METHODS=[['UPI','📱','bank'],['Debit card','💳','bank'],['Credit card','💳','card'],['Cash','💵','cash'],['Net banking','🏦','bank'],['Wallet','👛','wallet']];
const methodsFor=ty=>ty==='income'?METHODS.filter(m=>['UPI','Net banking','Cash','Wallet'].includes(m[0])):METHODS;
const COLORS=['#e4572e','#d9822b','#b88a1c','#3f9a45','#1f9d8b','#1a93b8','#3f5fb0','#8453c4','#cc3d7c','#7d6b55','#6e7d89','#16845a'];
const ACCENTS=[['Emerald','#0f9d76'],['Indigo','#4f5bd5'],['Coral','#e2553f'],['Amber','#c98a0b'],['Rose','#d6336c'],['Ocean','#0b7fab'],['Slate','#475467']];
const EMOJI=['🍜','🛒','🚇','⛽','🏠','🛍️','💊','🎬','✈️','📚','🧾','💼','💻','📈','💰','☕','🍕','🎁','🐶','👶','🎮','🏋️','💇','📱','🔧','🚗','🎓','❤️','🧴','🍺','📦','🌴'];

/* ---------- state ---------- */
let tx=[],settings={budget:0,theme:'dark',accent:'#0f9d76'};
let methF='',allT=false,profName='',view='home',ym=today().slice(0,7),q='',typeF='',accF='',catF='',col=null,dl=null,sync=false;
const LS='spends.v1';
const cats=()=>settings.cats||DEF_CATS;
const accs=()=>settings.accs||DEF_ACCS;
const catInfo=(n)=>cats().find(c=>c.n===n)||DEF_CATS.find(c=>c.n===n)||{n:n,e:'•',c:'#6e7d89',t:'expense',lim:0};
const accById=id=>accs().find(a=>a.id===id);
const accName=id=>{const a=accById(id);return a?a.n:'Removed account'};
const initials=n=>String(n||'').replace(/[^A-Za-z ]/g,'').split(' ').filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase()||'•';
const aic=a=>(a.k==='bank'||a.k==='card')?'<span class="ic ini" style="--c:'+esc(a.c)+'">'+esc(initials(a.bank||a.n))+'</span>':'<span class="ic" style="--c:'+esc(a.c)+'">'+(KINDS[a.k]||KINDS.other)[1]+'</span>';
const acctSub=a=>(KINDS[a.k]||KINDS.other)[0]+(a.last4?' · ••'+a.last4:'');
const methodOf=t=>t.method||({'Card':'Debit card','Bank transfer':'Net banking'}[t.mode]||t.mode||'');

/* ---------- crypto, validation, storage ---------- */
const hasCrypto=!!(window.crypto&&crypto.subtle);
const te=new TextEncoder(),tdec=new TextDecoder();
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)};
const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const rnd=n=>crypto.getRandomValues(new Uint8Array(n));
const ITER=210000;
async function deriveKey(pw,salt,iter){const m=await crypto.subtle.importKey('raw',te.encode(pw),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt:salt,iterations:iter||ITER,hash:'SHA-256'},m,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function aesEnc(k,text){const iv=rnd(12);const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv:iv},k,te.encode(text));return {iv:b64(iv),ct:b64(new Uint8Array(ct))}}
async function aesDec(k,o){return tdec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(o.iv)},k,unb64(o.ct)))}

const isDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s);
const hex6=(s,d)=>typeof s==='string'&&/^#[0-9a-fA-F]{6}$/.test(s)?s:d;
const STR=(v,n)=>typeof v==='string'?v.slice(0,n):'';
const NUM=(v,lo,hi)=>typeof v==='number'&&isFinite(v)&&v>=lo&&v<=hi?v:null;
const IDOK=s=>typeof s==='string'&&/^[\w-]{1,48}$/.test(s);
function cleanTx(t){
  if(!t||typeof t!=='object'||!IDOK(t.id)||!isDate(t.date))return null;
  const type=['expense','income','transfer'].indexOf(t.type)>=0?t.type:'expense';
  const amount=NUM(t.amount,0.01,1e10);if(amount==null)return null;
  const o={id:t.id,type:type,amount:amount,total:NUM(t.total,0.01,1e10)||amount,split:Math.round(NUM(t.split,1,50)||1),date:t.date,note:STR(t.note,80),created:NUM(t.created,0,1e14)||0};
  if(type==='transfer'){o.from=STR(t.from,48);o.to=STR(t.to,48)}else{o.cat=STR(t.cat,24);o.method=STR(t.method,20);o.acc=STR(t.acc,48)}
  if(t.mode)o.mode=STR(t.mode,20);if(t.sample)o.sample=true;if(t.rec&&IDOK(t.rec))o.rec=t.rec;
  return o;
}
function cleanSettings(s){
  s=s&&typeof s==='object'?s:{};
  const o={cur:CURS[s.cur]?s.cur:'INR',pal:PALS[s.pal]?s.pal:'camel',email:/^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/.test(s.email||'')&&String(s.email).length<=80?s.email:'',mobile:/^\+?[0-9 ]{7,16}$/.test(s.mobile||'')?s.mobile:'',budget:NUM(s.budget,0,1e10)||0,theme:['system','light','dark'].indexOf(s.theme)>=0?(s.theme==='system'&&!s.themeSet?'dark':s.theme):'dark',themeSet:!!s.themeSet,accent:hex6(s.accent,'#0f9d76'),name:STR(s.name,24)};
  if(Array.isArray(s.cats))o.cats=s.cats.slice(0,80).map(c=>c&&typeof c==='object'&&STR(c.n,24)?{n:STR(c.n,24),e:STR(c.e,8)||'•',c:hex6(c.c,'#6e7d89'),t:c.t==='income'?'income':'expense',lim:NUM(c.lim,0,1e10)||0}:null).filter(Boolean);
  if(Array.isArray(s.accs))o.accs=s.accs.slice(0,40).map(a=>a&&typeof a==='object'&&IDOK(a.id)&&STR(a.n,40)?{id:a.id,n:STR(a.n,40),k:KINDS[a.k]?a.k:'other',c:hex6(a.c,'#6e7d89'),ob:NUM(a.ob,-1e10,1e10)||0,bank:STR(a.bank,28),card:STR(a.card,28),last4:/^\d{4}$/.test(a.last4||'')?a.last4:'',sd:Math.round(NUM(a.sd,1,31)||0),dd:Math.round(NUM(a.dd,1,31)||0),lim:NUM(a.lim,0,1e10)||0,sample:a.sample?true:undefined}:null).filter(Boolean);
  if(Array.isArray(s.handles))o.handles=s.handles.slice(0,10).map(h=>h&&typeof h==='object'&&IDOK(h.id)&&STR(h.l,20)&&STR(h.v,60)?{id:h.id,l:STR(h.l,20),v:STR(h.v,60)}:null).filter(Boolean);
  if(Array.isArray(s.rem))o.rem=s.rem.slice(0,8).map(r=>{
    if(!r||typeof r!=='object'||!IDOK(r.id))return null;
    const days=Array.from(new Set((Array.isArray(r.days)?r.days:[]).map(Number).filter(n=>Number.isInteger(n)&&n>=0&&n<=6))).sort((a,b)=>a-b);if(!days.length)return null;
    const h=NUM(r.h,0,23),m=NUM(r.m,0,59);
    return {id:r.id,on:r.on!==false,h:h==null?21:Math.round(h),m:m==null?0:Math.round(m),days:days,label:STR(r.label,40)};
  }).filter(Boolean);
  else if(s.nudge&&typeof s.nudge==='object'&&s.nudge.on)o.rem=[{id:'r1',on:true,h:Math.round(NUM(s.nudge.h,0,23)||21),m:0,days:[0,1,2,3,4,5,6],label:''}];
  o.alerts=s.alerts!==false;
  if(Array.isArray(s.bills))o.bills=s.bills.slice(0,60).map(b=>{
    if(!b||typeof b!=='object'||!IDOK(b.id)||!STR(b.n,30))return null;
    const amt=NUM(b.amt,0.01,1e10),day=Math.round(NUM(b.day,1,31)||0);if(amt==null||!day)return null;
    const pd={};if(b.paid&&typeof b.paid==='object')Object.keys(b.paid).filter(k=>/^\d{4}-\d{2}$/.test(k)&&b.paid[k]).sort().slice(-14).forEach(k=>{pd[k]=true});
    return {id:b.id,n:STR(b.n,30),amt:amt,day:day,kind:BILLKIND[b.kind]?b.kind:'bill',cat:STR(b.cat,24),acc:STR(b.acc,48),last:/^\d{4}-\d{2}$/.test(b.last||'')?b.last:'',from:/^\d{4}-\d{2}$/.test(b.from||'')?b.from:'0000-00',paid:pd}
  }).filter(Boolean);
  if(Array.isArray(s.rec))o.rec=s.rec.slice(0,60).map(r=>{
    if(!r||typeof r!=='object'||!IDOK(r.id)||!isDate(r.next)||['weekly','monthly','yearly'].indexOf(r.freq)<0)return null;
    const amount=NUM(r.amount,0.01,1e10);if(amount==null)return null;
    const type=['expense','income','transfer'].indexOf(r.type)>=0?r.type:'expense';
    const x={id:r.id,type:type,amount:amount,total:NUM(r.total,0.01,1e10)||amount,split:Math.round(NUM(r.split,1,50)||1),note:STR(r.note,80),freq:r.freq,anchor:Math.round(NUM(r.anchor,1,31)||1),next:r.next,active:r.active!==false};
    if(type==='transfer'){x.from=STR(r.from,48);x.to=STR(r.to,48)}else{x.cat=STR(r.cat,24);x.method=STR(r.method,20);x.acc=STR(r.acc,48)}
    return x}).filter(Boolean);
  return o;
}
function cleanAll(d){
  d=d&&typeof d==='object'?d:{};
  const seen={};const txs=(Array.isArray(d.tx)?d.tx:[]).slice(0,100000).map(cleanTx).filter(t=>t&&!seen[t.id]&&(seen[t.id]=1));
  return {tx:txs,settings:cleanSettings(d.settings)};
}
let ready=false,key=null,wq=Promise.resolve();
async function loadData(){
  let raw=null;try{raw=JSON.parse(localStorage.getItem(LS)||'null')}catch(e){}
  if(raw&&raw.enc){if(!key)throw new Error('locked');raw=JSON.parse(await aesDec(key,raw))}
  if(raw){const c=cleanAll(raw);tx=c.tx;settings=Object.assign({budget:0,theme:'dark',accent:'#0f9d76'},c.settings)}
}
function saveLocal(){
  if(!ready)return;
  const json=JSON.stringify({tx:tx,settings:settings});
  if(key){const k=key;wq=wq.then(async()=>{const o=await aesEnc(k,json);try{localStorage.setItem(LS,JSON.stringify({enc:1,iv:o.iv,ct:o.ct}))}catch(e){}}).catch(()=>{})}
  else{try{localStorage.setItem(LS,json)}catch(e){}}
}
const safe=p=>{try{Promise.resolve(p).catch(()=>{})}catch(e){}};
function put(t){const i=tx.findIndex(x=>x.id===t.id);if(i<0)tx.push(t);else tx[i]=t;saveLocal();if(col)safe(col.doc(t.id).set(t))}
function del(id){tx=tx.filter(x=>x.id!==id);saveLocal();if(col)safe(col.doc(id).delete())}
function saveSettings(){saveLocal();if(col)safe(col.doc('settings').set(settings));applyLook()}
function downloadFile(name,text,type){const bl=new Blob([text],{type:type||'text/plain'});const u=URL.createObjectURL(bl);const a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000)}
dl={save:async o=>{downloadFile(o.filename,o.data,/\.json$/.test(o.filename)?'application/json':'text/csv;charset=utf-8')}};
const standalone=()=>{try{return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true}catch(e){return false}};
let deferred=null;
function installCard(){
  if(standalone())return '';
  return '<div class="card setgrp"><h2>Install on this phone</h2>'+(deferred?'<button class="btn" data-act="install">Install Spends</button>':'<p class="muted small">Open your browser menu and tap <b>Install app</b> or <b>Add to Home screen</b>. Spends then opens like any other app, even without internet.</p>')+'</div>';
}
/* ---------- backup and restore ---------- */
function openBackup(){
  showSheet('<form id="bkform" novalidate><div style="display:grid;gap:16px">'+head('Back up your data')+'<p class="muted small">Saves all entries, accounts and categories to a file. Add a password to encrypt it. Without a password, anyone who gets the file can read it.</p><label class="fld"><span>Password (recommended, 8 or more characters)</span><input id="bk1" type="password" autocomplete="new-password"></label><label class="fld"><span>Repeat password</span><input id="bk2" type="password" autocomplete="new-password"></label><p id="bk-err" class="err" role="alert" hidden></p><div class="acts"><button type="submit" class="btn">Create backup</button></div></div></form>');
}
async function makeBackup(e){
  e.preventDefault();const p1=$('bk1').value,p2=$('bk2').value;const fail=m=>{$('bk-err').textContent=m;$('bk-err').hidden=false};
  if(p1||p2){if(!hasCrypto)return fail('Encryption is not available in this browser. Leave the password empty.');if(p1.length<8)return fail('Use at least 8 characters.');if(p1!==p2)return fail('The two passwords do not match.')}
  const payload=JSON.stringify({tx:tx,settings:settings});let out;
  if(p1){const salt=rnd(16);const k=await deriveKey(p1,salt,ITER);const o=await aesEnc(k,payload);out={app:'spends',v:2,enc:1,kdf:'PBKDF2-SHA256',iter:ITER,salt:b64(salt),iv:o.iv,ct:o.ct}}
  else out={app:'spends',v:2,saved:new Date().toISOString(),tx:tx,settings:settings};
  await dl.save({filename:'spends-backup-'+today()+(p1?'-encrypted':'')+'.json',data:JSON.stringify(out)});
  closeSheet();toast(p1?'Encrypted backup created':'Backup created');
}
let pendingBackup=null;
function restoreFrom(file){
  if(file.size>25e6)return toast('That file is too large to be a Spends backup');
  file.text().then(txt=>{
    let d;try{d=JSON.parse(txt)}catch(e){return toast('That file is not a Spends backup')}
    if(!d||typeof d!=='object'||d.app!=='spends')return toast('That file is not a Spends backup');
    if(d.enc){if(!hasCrypto||!d.salt||!d.iv||!d.ct)return toast('This backup cannot be opened here');pendingBackup=d;drawRestorePw();return}
    finishRestore(d);
  }).catch(()=>toast('Could not read that file'));
}
function drawRestorePw(){
  showSheet('<form id="rsform" novalidate><div style="display:grid;gap:16px">'+head('Encrypted backup')+'<label class="fld"><span>Backup password</span><input id="rs1" type="password" autocomplete="off"></label><p id="rs-err" class="err" role="alert" hidden></p><div class="acts"><button type="submit" class="btn">Open backup</button></div></div></form>');
  setTimeout(()=>{const x=$('rs1');if(x)x.focus()},30);
}
async function submitRestorePw(e){
  e.preventDefault();const d=pendingBackup;if(!d)return;
  try{const k=await deriveKey($('rs1').value,unb64(d.salt),Math.min(Math.max(+d.iter||ITER,100000),1000000));const data=JSON.parse(await aesDec(k,d));pendingBackup=null;closeSheet();finishRestore(data)}
  catch(x){const el=$('rs-err');el.textContent='Wrong password, or the file is damaged.';el.hidden=false}
}
function finishRestore(d){
  if(!d||!Array.isArray(d.tx))return toast('That file is not a Spends backup');
  const c=cleanAll(d);
  if(d.tx.length&&!c.tx.length)return toast('No valid entries found in that file');
  if(!confirm('Replace the '+tx.length+' entries on this phone with the '+c.tx.length+' entries in this backup?'))return;
  tx=c.tx;settings=Object.assign({budget:0,theme:'dark',accent:'#0f9d76'},c.settings);
  saveLocal();applyLook();if(!unlocked){lockCfg.onb=1;saveLock();enterApp()}else render();toast('Backup restored');
}
$('importIn').addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];if(f)startImport(f);e.target.value=''});
$('restoreIn').addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];if(f)restoreFrom(f);e.target.value=''});

/* ---------- app lock ---------- */
const LK='spends.lock';
let lockCfg={mode:'off',auto:60,fails:0,until:0};
try{const c=JSON.parse(localStorage.getItem(LK)||'null');if(c&&typeof c==='object')lockCfg=Object.assign(lockCfg,c)}catch(e){}
const saveLock=()=>{try{localStorage.setItem(LK,JSON.stringify(lockCfg))}catch(e){}};
const qOK=()=>!!(hasCrypto&&window.PublicKeyCredential&&navigator.credentials);
let offerPw='';
let unlocked=false,hiddenAt=0,devOK=false,pinBuf='',pinBusy=false,lkTimer=0,devBusy=false;
const assertDevice=()=>navigator.credentials.get({publicKey:{challenge:rnd(32),rpId:location.hostname,allowCredentials:[{type:'public-key',id:unb64(lockCfg.cred),transports:['internal']}],userVerification:'required',timeout:60000}});
async function enableDevice(){
  const cred=await navigator.credentials.create({publicKey:{challenge:rnd(32),rp:{name:'Spends',id:location.hostname},user:{id:rnd(16),name:'spends-user',displayName:'Spends'},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required',residentKey:'discouraged'},timeout:60000,attestation:'none'}});
  lockCfg={mode:'device',auto:lockCfg.auto||60,cred:b64(new Uint8Array(cred.rawId)),fails:0,until:0};saveLock();key=null;saveLocal();
}
async function enablePin(pin,mode,who){
  const salt=rnd(16);const k=await deriveKey(pin,salt);const ver=await aesEnc(k,'spends-ok');
  const hadQ=!!lockCfg.quick&&lockCfg.mode!=='device',cred=lockCfg.cred;
  lockCfg={mode:mode||'pin',auto:lockCfg.auto||60,len:mode==='pw'?0:pin.length,salt:b64(salt),ver:ver,fails:0,until:0,onb:1,who:who||lockCfg.who};
  if(hadQ){lockCfg.quick=1;lockCfg.cred=cred;try{await wrapQuick(pin)}catch(e){delete lockCfg.quick;delete lockCfg.cred;delete lockCfg.qk}}
  saveLock();key=k;saveLocal();
}
async function tryPin(pin){
  try{const k=await deriveKey(pin,unb64(lockCfg.salt));if(await aesDec(k,lockCfg.ver)==='spends-ok'){key=k;return true}}catch(e){}
  return false;
}
const maskMail=m=>{const p=m.split('@');return p[0].slice(0,1)+'***@'+p[1]};
const maskMob=m=>'••••'+m.replace(/\D/g,'').slice(-3);
const FP='<svg class="fp" viewBox="0 0 64 64" width="60" height="60" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 23c4-8 12-13 22-13s18 5 22 13"/><path d="M7 33c0-3 .6-6 1.6-8.6"/><path d="M55.4 24.4c1 2.6 1.6 5.6 1.6 8.600 0 8-1 15-4 21"/><path d="M17 33c0-8 6-15 15-15s15 7 15 15c0 8-.6 14-3.6 20.5"/><path d="M23 55c1.6-4.5 2.2-9.5 2.2-15"/><path d="M25 33c0-4 3-7 7-7s7 3 7 7c0 7-1.2 13-3.200 18.5"/><path d="M32 35c0 6-.6 11-2.4 15.5"/><path d="M12 45c.6-3.5 1-7 1-12"/></svg>';
/* quick sign-in: a device-bound key (kept in IndexedDB, never exportable) wraps the data key. The phone lock is the gate. */
const idb=(mode,fn)=>new Promise((res,rej)=>{const r=indexedDB.open('spends-dk',1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onerror=()=>rej(r.error);r.onsuccess=()=>{const db=r.result,t=db.transaction('k',mode),q=fn(t.objectStore('k'));t.oncomplete=()=>{db.close();res(q&&q.result)};t.onerror=()=>{db.close();rej(t.error)};t.onabort=()=>{db.close();rej(t.error)}}});
async function deriveBits(pw,salt){const m=await crypto.subtle.importKey('raw',te.encode(pw),'PBKDF2',false,['deriveBits']);return new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt:salt,iterations:ITER,hash:'SHA-256'},m,256))}
async function makeCred(){return navigator.credentials.create({publicKey:{challenge:rnd(32),rp:{name:'Spends',id:location.hostname},user:{id:rnd(16),name:'spends-user',displayName:'Spends'},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required',residentKey:'discouraged'},timeout:60000,attestation:'none'}})}
async function wrapQuick(pw){
  const raw=await deriveBits(pw,unb64(lockCfg.salt));
  let dk=null;try{dk=await idb('readonly',s=>s.get('dk'))}catch(e){}
  if(!dk){dk=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);await idb('readwrite',s=>s.put(dk,'dk'))}
  const iv=rnd(12);const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv:iv},dk,raw);
  lockCfg.qk={iv:b64(iv),ct:b64(new Uint8Array(ct))};
}
async function enableQuick(pw){
  if(!(await tryPin(pw)))return 'wrong';
  const cred=await makeCred();
  const old={cred:lockCfg.cred,quick:lockCfg.quick,qk:lockCfg.qk};
  lockCfg.cred=b64(new Uint8Array(cred.rawId));lockCfg.quick=1;
  try{await wrapQuick(pw)}catch(e){lockCfg.cred=old.cred;lockCfg.quick=old.quick;lockCfg.qk=old.qk;throw e}
  saveLock();return 'ok';
}
function disableQuick(){
  try{idb('readwrite',s=>s.delete('dk')).catch(()=>{})}catch(e){}
  delete lockCfg.quick;delete lockCfg.qk;if(lockCfg.mode!=='device')delete lockCfg.cred;saveLock();
}
async function unlockQuick(){
  if(devBusy||unlocked)return;devBusy=true;
  try{
    await assertDevice();
    const dk=await idb('readonly',s=>s.get('dk'));
    if(!dk||!lockCfg.qk){devBusy=false;disableQuick();showLock('Quick sign-in was reset. Use your password.');return}
    const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(lockCfg.qk.iv)},dk,unb64(lockCfg.qk.ct));
    const k=await crypto.subtle.importKey('raw',raw,{name:'AES-GCM'},false,['encrypt','decrypt']);
    if(await aesDec(k,lockCfg.ver)!=='spends-ok')throw new Error('ver');
    key=k;lockCfg.fails=0;lockCfg.until=0;saveLock();devBusy=false;await afterUnlock();
  }catch(e){devBusy=false;setLkMsg('Not unlocked. Tap the fingerprint to try again, or use your password.')}
}
function offerQuick(pw){
  let no=false;try{no=!!localStorage.getItem('spends.qdecl')}catch(e){}
  if(no||WS||lockCfg.quick||!qOK()||lockCfg.mode==='device'||!unlocked)return;
  offerPw=pw;
  showSheet('<div style="display:grid;gap:14px">'+head('Skip typing next time?')+'<div class="qi">'+FP+'</div><p class="small">Use your fingerprint, face or screen lock to open Spends. Your password stays as a backup, and your data stays encrypted.</p><div class="acts"><button type="button" class="btn" data-act="qoffYes">Turn on</button><button type="button" class="btn sec" data-act="close">Not now</button></div><button type="button" class="link" data-act="qoffNo">Do not ask again</button><p id="q-err" class="err" role="alert" hidden></p></div>');
}
function drawQuick(){
  const pw=lockCfg.mode==='pw';
  showSheet('<form id="qform" novalidate><div style="display:grid;gap:16px">'+head('Quick sign-in')+'<div class="qi">'+FP+'</div><p class="muted small">After this, your fingerprint, face or screen lock opens Spends. You will not need to type your '+(pw?'password':'PIN')+' each time. Enter it once to turn this on.</p><label class="fld"><span>'+(pw?'Your password':'Your PIN')+'</span><input id="q1" type="password" '+(pw?'autocomplete="current-password"':'inputmode="numeric" maxlength="6" autocomplete="off"')+'></label><p id="q-err" class="err" role="alert" hidden></p><div class="acts"><button type="submit" class="btn">Turn on</button></div></div></form>');
  setTimeout(()=>{const a=$('q1');if(a)a.focus()},30);
}
async function submitQuick(e){
  e.preventDefault();const fail=m=>{$('q-err').textContent=m;$('q-err').hidden=false};
  const v=$('q1').value;if(!v)return fail('Enter it to continue.');
  let r;try{r=await enableQuick(v)}catch(x){return fail('Could not set up phone lock. Make sure a fingerprint or screen lock is set on this device.')}
  if(r==='wrong')return fail('That '+(lockCfg.mode==='pw'?'password':'PIN')+' is not correct.');
  closeSheet();render();toast('Quick sign-in is on');
}
function showLock(msg,broken){
  unlocked=false;pinBuf='';
  document.documentElement.classList.add('locked');
  const pin=lockCfg.mode==='pin'&&!broken,pw=lockCfg.mode==='pw'&&!broken,dev=lockCfg.mode==='device'&&!broken,quick=!!lockCfg.quick&&(pin||pw),L=$('lockscr'),who=lockCfg.who||{};L.hidden=false;
  const prompt=quick?'Touch the sensor or use your phone lock':pin?'Enter your PIN':pw?'Enter your password':'Use your phone lock to open';
  const fpb=(quick||dev)?'<button type="button" class="fpbtn" data-act="'+(quick?'quick':'bio')+'" aria-label="Unlock with fingerprint or phone lock"><span class="ring"></span>'+FP+'</button><p class="small lk-hint">Tap to unlock</p>':'';
  L.innerHTML='<div class="lk-in"><div class="lk-logo" aria-hidden="true">'+mascot(56)+'</div><h2>'+(pw?'Welcome back'+(who.n?', <em>'+esc(who.n)+'</em>':''):'Spends is locked')+'</h2>'+(pw&&who.i?'<p class="lk-id">'+esc(who.i)+'</p>':'')+'<p id="lkMsg" class="muted" role="status">'+esc(msg||prompt)+'</p>'+fpb+
   (quick?'<p class="small muted lk-or">or use your '+(pw?'password':'PIN')+'</p>':'')+
   (pin?'<div id="lkDots" class="dots" aria-hidden="true">'+Array.from({length:lockCfg.len||4},()=>'<i></i>').join('')+'</div><div class="pad">'+[1,2,3,4,5,6,7,8,9,'',0,'⌫'].map(k=>k===''?'<span></span>':'<button type="button" data-lk="'+k+'" aria-label="'+(k==='⌫'?'Delete':k)+'">'+k+'</button>').join('')+'</div>':
    pw?'<form id="pwform" class="obf" novalidate><input id="lkPw" type="password" autocomplete="current-password" placeholder="Password" aria-label="Password"><button class="btn'+(quick?' sec':'')+'" type="submit">Sign in</button></form>':'')+
   '<button class="link" data-act="lkReset">'+(pin?'Forgot PIN?':pw?'Forgot password?':'Can\'t unlock?')+'</button></div>';
  $('view').innerHTML='';
  if(pin||pw)lkStatus();
  if(quick)setTimeout(unlockQuick,250);else if(dev)setTimeout(unlockDevice,200);
  if(pw&&!quick)setTimeout(()=>{const x=$('lkPw');if(x)x.focus()},60);
}
function showOnboard(){
  unlocked=false;document.documentElement.classList.add('locked');
  const L=$('lockscr');L.hidden=false;
  L.innerHTML='<div class="lk-in wide"><div class="lk-logo" aria-hidden="true">'+mascot(56)+'</div><h2>Welcome to <em>Spends</em></h2><p class="muted">Create your account to keep your money private. It lives on this phone only.</p>'+
   '<form id="obform" class="obf" novalidate><label class="fld"><span>Your name</span><input id="ob-n" type="text" maxlength="24" autocomplete="given-name" value="'+esc(settings.name||'')+'"></label><label class="fld"><span>Email or mobile number</span><input id="ob-i" type="text" maxlength="80" autocomplete="username" inputmode="email" value="'+esc(settings.email||settings.mobile||'')+'"></label><label class="fld"><span>Password (8 or more characters)</span><input id="ob-p" type="password" autocomplete="new-password"></label><label class="fld"><span>Repeat password</span><input id="ob-p2" type="password" autocomplete="new-password"></label><p id="ob-err" class="err" role="alert" hidden></p><button id="ob-btn" class="btn" type="submit">Create account</button></form>'+
   '<button class="link" data-act="obSkip">Continue without an account</button><button class="link" data-act="obRestore">I have a backup file</button><p class="small ob-note">There is no server and no email check. Your password encrypts your data on this phone. If you forget it, only a backup can bring your data back.</p></div>';
}
async function createAccount(e){
  e.preventDefault();const fail=m=>{$('ob-err').textContent=m;$('ob-err').hidden=false};
  const n=$('ob-n').value.trim().slice(0,24),id=$('ob-i').value.trim(),p=$('ob-p').value,p2=$('ob-p2').value;
  const isMail=/^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/.test(id),isMob=/^\+?[0-9 ]{7,16}$/.test(id);
  if(!n)return fail('Add your name.');
  if(!isMail&&!isMob)return fail('Enter a valid email or mobile number.');
  if(p.length<8)return fail('Use at least 8 characters for the password.');
  if(p!==p2)return fail('The two passwords do not match.');
  $('ob-btn').disabled=true;
  settings.name=n;if(isMail){settings.email=id}else{settings.mobile=id}
  await enablePin(p,'pw',{n:n,i:isMail?maskMail(id):maskMob(id)});freshPw=p;
  view='home';try{history.replaceState(null,'','#home')}catch(x){}
  enterApp();toast('Account created');
}
async function submitPw(e){
  e.preventDefault();if(pinBusy||lkStatus())return;
  const v=$('lkPw').value;if(!v)return;
  pinBusy=true;const ok=await tryPin(v);pinBusy=false;
  if(ok){lockCfg.fails=0;lockCfg.until=0;saveLock();await afterUnlock();offerQuick(v)}
  else{pinFailed('password');$('lkPw').value='';$('lkPw').focus()}
}
function drawPwChange(){
  showSheet('<form id="pwchange" novalidate><div style="display:grid;gap:16px">'+head('Change password')+'<label class="fld"><span>Current password</span><input id="pc0" type="password" autocomplete="current-password"></label><label class="fld"><span>New password (8 or more characters)</span><input id="pc1" type="password" autocomplete="new-password"></label><label class="fld"><span>Repeat new password</span><input id="pc2" type="password" autocomplete="new-password"></label><p id="pc-err" class="err" role="alert" hidden></p><div class="acts"><button type="submit" class="btn">Change password</button></div></div></form>');
}
async function submitPwChange(e){
  e.preventDefault();const fail=m=>{$('pc-err').textContent=m;$('pc-err').hidden=false};
  if(!(await tryPin($('pc0').value)))return fail('Your current password is not correct.');
  const p1=$('pc1').value,p2=$('pc2').value;
  if(p1.length<8)return fail('Use at least 8 characters.');if(p1!==p2)return fail('The two passwords do not match.');
  await enablePin(p1,'pw',lockCfg.who);closeSheet();render();toast('Password changed');
}
function setLkMsg(m){const el=$('lkMsg');if(el)el.textContent=m}
function paintDots(shake){const ds=document.querySelectorAll('#lkDots i');ds.forEach((d,i)=>d.classList.toggle('on',i<pinBuf.length));const w=$('lkDots');if(w&&shake){w.classList.remove('shake');void w.offsetWidth;w.classList.add('shake')}}
function lkStatus(){
  const now=Date.now();
  if(lockCfg.until>now){setLkMsg('Too many tries. Try again in '+Math.ceil((lockCfg.until-now)/1000)+' s.');if(!lkTimer)lkTimer=setInterval(lkStatus,1000);return true}
  if(lkTimer){clearInterval(lkTimer);lkTimer=0;setLkMsg(lockCfg.mode==='pw'?'Enter your password':'Enter your PIN')}
  return false;
}
function pinFailed(what){
  lockCfg.fails=(lockCfg.fails||0)+1;
  if(lockCfg.fails>=5)lockCfg.until=Date.now()+Math.min(900000,30000*Math.pow(2,lockCfg.fails-5));
  saveLock();paintDots(true);
  if(!lkStatus()){const left=5-lockCfg.fails;setLkMsg('Wrong '+what+'. '+left+(left===1?' try':' tries')+' left before a pause.')}
}
async function pinKey(k){
  if(pinBusy||lkStatus())return;
  const len=lockCfg.len||4;
  if(k==='⌫')pinBuf=pinBuf.slice(0,-1);else if(/^\d$/.test(k)&&pinBuf.length<len)pinBuf+=k;
  paintDots();
  if(pinBuf.length===len){
    pinBusy=true;const pin=pinBuf;const ok=await tryPin(pin);pinBusy=false;pinBuf='';
    if(ok){lockCfg.fails=0;lockCfg.until=0;saveLock();await afterUnlock()}
    else pinFailed('PIN');
  }
}
async function unlockDevice(){
  if(devBusy||unlocked)return;devBusy=true;
  try{const r=await assertDevice();devBusy=false;if(r)await afterUnlock()}
  catch(e){devBusy=false;setLkMsg('Not unlocked. Tap Unlock to try again.')}
}
function enterApp(){
  ready=true;unlocked=true;lastAnim='';
  document.documentElement.classList.remove('locked');$('lockscr').hidden=true;$('lockscr').innerHTML='';
  applyLook();processRecurring();{const v=(location.hash||'').slice(1);if(TITLES[v])view=v}
  icons();render();
  showWelcome();if(!WS)freshPw='';remTick();syncRemSW();
}
async function afterUnlock(){
  try{await loadData()}catch(e){return showLock('Could not open your data.',true)}
  enterApp();
}
function lockNow(){
  if(lockCfg.mode==='off'||!unlocked)return;
  ready=false;key=null;tx=[];settings={budget:0,theme:'dark',accent:'#0f9d76'};E=null;C=null;A=null;
  closeStories();closeSheet();showLock();
}
function resetAll(skipConfirm){
  if(!skipConfirm&&!confirm('This permanently erases all Spends data on this phone. If you have a backup you can restore it afterwards. Continue?'))return;
  ['spends.v1','spends.lock','spends.lastBy','spends.lastMethod','spends.wel','spends.bn','spends.fired','spends.nd','spends.qdecl','spends.voice'].forEach(k=>{try{localStorage.removeItem(k)}catch(e){}});
  try{indexedDB.deleteDatabase('spends-dk');indexedDB.deleteDatabase('spends-rem')}catch(e){}
  ready=false;location.reload();
}
document.addEventListener('visibilitychange',()=>{
  const h=document.hidden,on=lockCfg.mode!=='off';
  document.documentElement.classList.toggle('away',h&&on&&unlocked);
  if(h){hiddenAt=Date.now();if(on&&unlocked&&lockCfg.auto===0)lockNow()}
  else if(on&&unlocked&&lockCfg.auto>0&&Date.now()-hiddenAt>=lockCfg.auto*1000)lockNow();
});
document.addEventListener('click',e=>{const b=e.target.closest('[data-lk]');if(b)pinKey(b.dataset.lk)});
document.addEventListener('keydown',e=>{if(!unlocked&&lockCfg.mode==='pin'&&!$('lockscr').hidden){if(/^\d$/.test(e.key)||e.key==='Backspace'){e.preventDefault();pinKey(e.key==='Backspace'?'⌫':e.key)}}});

function drawPinSetup(change){
  showSheet('<form id="pform" novalidate><div style="display:grid;gap:16px">'+head(change?'Change PIN':'Set a PIN')+(change?'<label class="fld"><span>Current PIN</span><input id="p0" type="password" inputmode="numeric" maxlength="6" autocomplete="off"></label>':'')+'<label class="fld"><span>New PIN (4 to 6 digits)</span><input id="p1" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password"></label><label class="fld"><span>Repeat PIN</span><input id="p2" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password"></label><p class="muted small">Your entries on this phone are encrypted with this PIN. If you forget it they cannot be recovered, so keep a backup. A 6-digit PIN is stronger.</p><p id="p-err" class="err" role="alert" hidden></p><div class="acts"><button type="submit" class="btn">'+(change?'Change PIN':'Turn on lock')+'</button></div></div></form>');
  setTimeout(()=>{const a=$(change?'p0':'p1');if(a)a.focus()},30);
}
async function submitPin(e){
  e.preventDefault();const fail=m=>{$('p-err').textContent=m;$('p-err').hidden=false};const change=!!$('p0');
  if(change&&!(await tryPin($('p0').value)))return fail('Your current PIN is not correct.');
  const p1=$('p1').value,p2=$('p2').value;
  if(!/^\d{4,6}$/.test(p1))return fail('Use 4 to 6 digits.');if(p1!==p2)return fail('The two PINs do not match.');
  await enablePin(p1);closeSheet();render();toast(change?'PIN changed':'App lock is on');
}
function drawLockOff(){
  const pin=lockCfg.mode!=='device';
  showSheet('<form id="lkoff" novalidate><div style="display:grid;gap:16px">'+head('Turn off app lock')+(pin?'<label class="fld">'+(lockCfg.mode==='pw'?'<span>Enter your password</span><input id="lo1" type="password" autocomplete="current-password">':'<span>Enter your PIN</span><input id="lo1" type="password" inputmode="numeric" maxlength="6" autocomplete="off">')+'</label>':'<p class="muted small">Confirm with your phone lock to turn it off.</p>')+'<p id="lo-err" class="err" role="alert" hidden></p><div class="acts"><button type="submit" class="btn">Turn off</button></div></div></form>');
}
async function submitLockOff(e){
  e.preventDefault();const fail=m=>{$('lo-err').textContent=m;$('lo-err').hidden=false};
  if(lockCfg.mode!=='device'){if(!(await tryPin($('lo1').value)))return fail('That '+(lockCfg.mode==='pw'?'password':'PIN')+' is not correct.')}
  else{try{await assertDevice()}catch(x){return fail('Could not confirm. Try again.')}}
  try{idb('readwrite',s=>s.delete('dk')).catch(()=>{})}catch(x){}
  key=null;lockCfg={mode:'off',auto:lockCfg.auto||60,fails:0,until:0,onb:1};saveLock();saveLocal();closeSheet();render();toast('App lock is off');
}
function securityCard(){
  const m=lockCfg.mode;let h='<div class="card setgrp"><h2>App lock</h2>';
  if(m==='off'){
    h+='<p class="muted small">Ask for your fingerprint, face or screen lock, or a PIN, every time Spends opens.</p><div class="acts" style="flex-wrap:wrap">'+((devOK||qOK())?'<button class="btn sm" data-act="lockDevice">Use phone lock</button>':'')+(hasCrypto?'<button class="btn '+((devOK||qOK())?'sec ':'')+'sm" data-act="lockPin">Use a PIN</button>':'')+'</div>'+
      (!devOK&&!hasCrypto?'<p class="muted small">App lock needs a secure (https) connection.</p>':'<p class="muted small">Phone lock keeps other people out of the app. A PIN does that and also encrypts your entries on this phone.</p>');
  }else{
    h+='<p class="small"><b>On.</b> '+(m==='pin'?'PIN, entries are encrypted.':m==='pw'?'Signed in with your password. Entries are encrypted.':'Phone lock.')+(lockCfg.quick?' Quick sign-in with your phone lock is on.':'')+'</p><div class="fld"><span>Lock after leaving the app for</span><div class="seg" role="group" aria-label="Auto-lock">'+[[0,'Right away'],[60,'1 min'],[300,'5 min']].map(o=>'<button data-act="autoLock" data-v="'+o[0]+'" aria-pressed="'+(lockCfg.auto===o[0])+'">'+o[1]+'</button>').join('')+'</div></div><div class="acts" style="flex-wrap:wrap"><button class="btn sec sm" data-act="lockNow">'+(m==='pw'?'Sign out':'Lock now')+'</button>'+(m!=='device'&&qOK()?(lockCfg.quick?'<button class="btn sec sm" data-act="quickOff">Turn off quick sign-in</button>':'<button class="btn sec sm" data-act="quickOn">Use phone lock to sign in</button>'):'')+(m==='pin'?'<button class="btn sec sm" data-act="pinChange">Change PIN</button>':m==='pw'?'<button class="btn sec sm" data-act="pinChange">Change password</button>':'')+'<button class="btn danger sm" data-act="lockOff">Turn off</button></div>'+(lockCfg.auto===0?'<p class="muted small">Right away also locks while you pick a backup file to restore. Choose 1 min first if that happens.</p>':'');
  }
  return h+'</div>';
}
function privacyRow(){return '<a class="lrow card" style="padding:14px 16px;text-decoration:none;color:inherit" href="privacy.html" target="_blank" rel="noopener"><span class="ic" style="--c:#3f5fb0">🔒</span><span><div class="t">Privacy policy</div><div class="m">What Spends stores and what it does not</div></span><span class="muted">›</span></a>'}

/* ---------- repeating entries ---------- */
const FREQ={weekly:'Every week',monthly:'Every month',yearly:'Every year'};
function addInterval(ds,freq,anchor){
  const d=parseD(ds);
  if(freq==='weekly'){d.setDate(d.getDate()+7);return dstr(d)}
  const y=d.getFullYear()+(freq==='yearly'?1:0),m=d.getMonth()+(freq==='monthly'?1:0);
  const dim=new Date(y,m+1,0).getDate();
  return dstr(new Date(y,m,Math.min(anchor,dim)));
}
function processRecurring(){
  const rs=settings.rec||[];if(!rs.length||!ready)return;
  let changed=false;const tdy=today();
  rs.forEach(r=>{
    if(!r.active)return;let n=0;
    while(r.next<=tdy&&n<36){
      const id='r'+r.id+'-'+r.next.replace(/-/g,'');
      if(!tx.some(t=>t.id===id)){
        const t={id:id,type:r.type,amount:r.amount,total:r.total||r.amount,split:r.split||1,date:r.next,note:r.note||'',created:Date.now()+n,rec:r.id};
        if(r.type==='transfer'){t.from=r.from;t.to=r.to}else{t.cat=r.cat;t.method=r.method;t.acc=r.acc||''}
        put(t);
      }
      r.next=addInterval(r.next,r.freq,r.anchor);n++;changed=true;
    }
  });
  if(changed)saveSettings();
}
const fmtDate=s=>parseD(s).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
function recCard(){
  const rs=settings.rec||[];
  if(!rs.length)return '<div class="card setgrp"><h2>Repeating entries</h2><p class="muted small">When you add rent, an EMI or a subscription, choose Repeat in the entry sheet. Spends then adds it for you on the right day.</p></div>';
  return '<div class="card"><div class="card-h"><h2>Repeating entries</h2></div>'+rs.map(r=>{
    const c=r.type==='transfer'?{e:'⇄',c:'#6e7d89'}:catInfo(r.cat);
    return '<div style="padding:6px 0;border-top:1px solid var(--line)"><div class="lrow" style="border:0"><span class="ic" style="--c:'+esc(c.c)+'">'+esc(c.e)+'</span><span style="min-width:0"><div class="t">'+esc(r.note||r.cat||'Transfer')+'</div><div class="m">'+FREQ[r.freq]+' · '+(r.active?'next '+esc(fmtDate(r.next)):'paused')+'</div></div></span><span class="a num">'+money(r.amount)+'</span></div><div class="acts" style="padding-left:54px"><button class="btn sec sm" data-act="recToggle" data-id="'+esc(r.id)+'">'+(r.active?'Pause':'Resume')+'</button><button class="btn danger sm" data-act="recDel" data-id="'+esc(r.id)+'">Remove</button></div></div>';
  }).join('')+'</div>';
}

/* ---------- look ---------- */
function applyLook(){
  const r=document.documentElement;
  if(settings.theme==='light'||settings.theme==='dark')r.setAttribute('data-theme',settings.theme);else r.removeAttribute('data-theme');
  r.setAttribute('data-pal',PALS[settings.pal]?settings.pal:'camel');
  {let dk=settings.theme==='dark';if(settings.theme!=='light'&&settings.theme!=='dark'){try{dk=matchMedia('(prefers-color-scheme: dark)').matches}catch(e){}}const tc=document.getElementById('tc');if(tc)tc.setAttribute('content',dk?'#000000':'#f6f0e5')}
  r.style.removeProperty('--accent');r.style.removeProperty('--accent-ink');
}

/* ---------- calculations ---------- */
const typeOf=t=>t.type||'expense';
const inMonth=m=>tx.filter(t=>t.date&&t.date.startsWith(m||ym));
const sumBy=(arr,ty)=>arr.filter(t=>typeOf(t)===ty).reduce((s,t)=>s+t.amount,0);
function daysIn(){const p=ym.split('-').map(Number);return new Date(p[0],p[1],0).getDate()}
const isCurrent=()=>ym===today().slice(0,7);
function balances(){
  const b={};accs().forEach(a=>{b[a.id]=a.ob||0});
  tx.forEach(t=>{const ty=typeOf(t);
    if(ty==='transfer'){if(b[t.from]!=null)b[t.from]-=t.amount;if(b[t.to]!=null)b[t.to]+=t.amount}
    else if(t.acc&&b[t.acc]!=null){b[t.acc]+=ty==='income'?t.amount:-t.amount}});
  return b;
}
function prevMonth(){const p=ym.split('-').map(Number);const d=new Date(p[0],p[1]-2,1);return d.getFullYear()+'-'+pad(d.getMonth()+1)}
const monthLabel=()=>{const p=ym.split('-').map(Number);return new Date(p[0],p[1]-1,1).toLocaleDateString('en-IN',{month:'short',year:'numeric'})};

/* ---------- mascot, scenes, helpers ---------- */
const VERSION='3.0.0',BUILD='22 Dec 2026 · r23',FEEDBACK_EMAIL='';
const CAMEL='#d3a468';
const dunePath=col=>'<ellipse cx="32" cy="43" rx="23" ry="17" fill="'+col+'"/><circle cx="32" cy="24" r="11.5" fill="'+col+'"/><rect x="17" y="53" width="9" height="7" rx="3.5" fill="'+col+'"/><rect x="38" y="53" width="9" height="7" rx="3.5" fill="'+col+'"/><g class="eyes"><circle cx="24" cy="41" r="2.7" fill="#14203f"/><circle cx="40" cy="41" r="2.7" fill="#14203f"/></g><path d="M27 47.5q5 4.5 10 0" fill="none" stroke="#14203f" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="19" cy="46" rx="3" ry="2" fill="#e58f6b" opacity=".55"/><ellipse cx="45" cy="46" rx="3" ry="2" fill="#e58f6b" opacity=".55"/>';
const mascot=(sz,col)=>'<svg class="dune" width="'+sz+'" height="'+sz+'" viewBox="0 0 64 64" aria-hidden="true">'+dunePath(col||CAMEL)+'</svg>';
function cmoney(n){const c=cur(),a=Math.abs(n);let s;
  if(c[1]==='en-IN')s=a>=1e7?(a/1e7).toFixed(1)+'Cr':a>=1e5?(a/1e5).toFixed(1)+'L':a>=1e3?(a/1e3).toFixed(a>=1e4?0:1)+'K':String(Math.round(a));
  else s=a>=1e6?(a/1e6).toFixed(1)+'M':a>=1e3?(a/1e3).toFixed(a>=1e4?0:1)+'K':String(Math.round(a));
  return (n<0?'-':'')+c[0]+s.replace('.0','')}
const PALS={camel:['Camel & Black','Warm sand on pitch black.','#d3a468','#000000'],teal:['Lagoon','Cool, calm and green.','#4fd1a8','#0f2b27'],plum:['Plum','Quiet but bold.','#c8b2ff','#2a1b52']};
const reduceMotion=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
let lastAnim='',countNext=false;
function countUps(root){
  if(reduceMotion())return;
  root.querySelectorAll('[data-count]').forEach(el=>{
    const to=+el.dataset.count||0;if(!to)return;const t0=performance.now(),D=900;
    const step=n=>{const p=Math.min(1,(n-t0)/D),e=1-Math.pow(1-p,3);el.textContent=p<1?money(Math.round(to*e)):money(to);if(p<1)requestAnimationFrame(step)};
    requestAnimationFrame(step)});
}
const dayAdd=(base,n)=>new Date(base.getFullYear(),base.getMonth(),base.getDate()+n);
const WD=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],WDF=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const MN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

/* night-desert scenes used by stories */
const SC={night:['#000000','#17110a'],dusk:['#0a0806','#6e4636'],sunset:['#120b0a','#b5603f'],dawn:['#0c0a08','#d19a5c'],deep:['#000000','#0f0b07']};
function sceneSvg(kind){
  const c=SC[kind]||SC.night,dark=kind==='night'||kind==='deep';
  const pts=[[30,60],[90,120],[160,50],[230,90],[300,40],[330,140],[60,180],[200,160],[270,200],[120,220],[20,260],[310,250]];
  const stars=pts.map((p,i)=>'<circle class="tw" cx="'+p[0]+'" cy="'+p[1]+'" r="'+(i%3?1.4:2)+'" fill="#fff" style="animation-delay:'+(i*.35).toFixed(2)+'s"/>').join('');
  const id='g'+kind;
  return '<svg class="scene" viewBox="0 0 360 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+c[0]+'"/><stop offset=".75" stop-color="'+c[1]+'"/></linearGradient></defs><rect width="360" height="640" fill="url(#'+id+')"/>'+stars+
   '<circle class="orb" cx="'+(kind==='dawn'?96:264)+'" cy="'+(dark?395:410)+'" r="'+(dark?24:40)+'" fill="'+(dark?'#f7ebd0':'#ffe2a8')+'" opacity=".9"/>'+
   '<path class="d1" d="M-40 470 Q60 400 170 450 T400 430 V660 H-40Z" fill="#c79a5a" opacity=".55"/><path class="d2" d="M-40 520 Q80 450 190 500 T400 480 V660 H-40Z" fill="#a9783d"/><path class="d3" d="M-40 580 Q100 520 220 565 T400 550 V660 H-40Z" fill="#7d5629"/>'+
   '<g transform="translate(146 446) scale(1.15)"><g class="dn">'+dunePath(CAMEL)+'</g></g></svg>';
}

/* money moves: shared by Insights and stories */
function moves(){
  const out=[],mt=inMonth(),spent=sumBy(mt,'expense'),b=balances(),bud=settings.budget||0;
  accs().filter(a=>a.k==='card'&&(b[a.id]||0)<-0.5).forEach(a=>out.push({ic:'💳',tc:'#f3cfc6',t:'Pay '+a.n,s:money(-b[a.id])+' owed',btn:'Pay bill',act:'payCard',id:a.id}));
  if(bud){
    if(spent>bud)out.push({ic:'⚠️',tc:'#f3cfc6',t:'Over budget',s:money(spent-bud)+' above your limit',btn:'Adjust',act:'budget'});
    else if(isCurrent()&&spent/bud>=.8){const left=daysIn()-new Date().getDate()+1;out.push({ic:'⏳',tc:'#f1ddb8',t:Math.round(spent/bud*100)+'% of budget used',s:money(bud-spent)+' left for '+left+(left===1?' day':' days'),btn:'Change',act:'budget'})}
  }else if(spent>0)out.push({ic:'🎯',tc:'#d4e3cf',t:'Set a monthly budget',s:'See what you can spend each day',btn:'Set',act:'budget'});
  const g={};mt.forEach(t=>{if(typeOf(t)==='expense')g[t.cat]=(g[t.cat]||0)+t.amount});
  cats().filter(c=>c.t==='expense'&&c.lim&&g[c.n]/c.lim>=.9).slice(0,2).forEach(c=>out.push({ic:c.e,tc:'#f1ddb8',t:c.n+' near its limit',s:money(g[c.n])+' of '+money(c.lim),btn:'View',act:'cat',n:c.n}));
  const soon=dstr(dayAdd(new Date(),7));
  (settings.rec||[]).filter(r=>r.active&&r.next>=today()&&r.next<=soon).slice(0,2).forEach(r=>out.push({ic:'↻',tc:'#cfdcf2',t:(r.note||r.cat||'Transfer')+' is due',s:fmtDate(r.next)+' · '+money(r.amount)}));
  if(!accs().length)out.push({ic:'🏦',tc:'#cfdcf2',t:'Add your banks and cards',s:'So every spend says how it was paid',btn:'Add',act:'accNew',k:'bank'});
  return out;
}
function weekStats(){
  const end=new Date(),cur7=[],prev7=[];
  for(let i=6;i>=0;i--)cur7.push(dstr(dayAdd(end,-i)));
  for(let i=13;i>=7;i--)prev7.push(dstr(dayAdd(end,-i)));
  const S=new Set(cur7),P=new Set(prev7),exp=tx.filter(t=>typeOf(t)==='expense');
  const cw=exp.filter(t=>S.has(t.date)),pw=exp.filter(t=>P.has(t.date));
  const per=cur7.map(d=>cw.filter(t=>t.date===d).reduce((s,t)=>s+t.amount,0));
  const g={};cw.forEach(t=>{g[t.cat]=(g[t.cat]||0)+t.amount});
  return {days:cur7,per:per,total:per.reduce((a,b)=>a+b,0),prev:pw.reduce((s,t)=>s+t.amount,0),top:Object.entries(g).sort((a,b)=>b[1]-a[1])[0]||null,big:cw.slice().sort((a,b)=>b.amount-a.amount)[0]||null,logged:cur7.filter(d=>tx.some(t=>t.date===d&&!t.sample)).length,count:cw.length};
}
function quickCats(){
  const since=dstr(dayAdd(new Date(),-60)),g={};
  tx.forEach(t=>{if(typeOf(t)==='expense'&&t.cat&&t.date>=since)g[t.cat]=(g[t.cat]||0)+1});
  const ok=n=>cats().some(c=>c.n===n&&c.t==='expense');
  let l=Object.entries(g).sort((a,b)=>b[1]-a[1]).map(x=>x[0]).filter(ok);
  cats().filter(c=>c.t==='expense').forEach(c=>{if(l.length<5&&l.indexOf(c.n)<0)l.push(c.n)});
  return l.slice(0,5);
}

/* ---------- weekly stories ---------- */
let ST=null,holdT=0,stOpener=null;
function buildStories(){
  const w=weekStats(),sl=[];
  const st=streak();
  const cmp=w.prev>0?(w.total>=w.prev?'▲ '+Math.round((w.total-w.prev)/w.prev*100)+'% more than last week ('+money(w.prev)+')':'▼ '+Math.round((w.prev-w.total)/w.prev*100)+'% less than last week ('+money(w.prev)+')'):'Nothing from last week to compare yet';
  const mx=Math.max.apply(null,w.per.concat([1]));
  if(w.count>0){
    sl.push({k:'spend',scene:'dusk',html:'<div class="st-k">Spent</div><h2 class="st-h">This week you spent</h2><div class="st-big num" data-count="'+w.total+'">'+money(w.total)+'</div><p class="st-p">'+esc(cmp)+'</p><div class="wk">'+w.days.map((d,i)=>'<div class="wkc"><i class="'+(w.per[i]===mx&&mx>1?'mx':'')+'" style="--h:'+Math.max(4,Math.round(w.per[i]/mx*100))+'%;--d:'+i*70+'ms"></i><span>'+WD[parseD(d).getDay()][0]+'</span></div>').join('')+'</div>'});
    if(w.top){
      const c=catInfo(w.top[0]),share=w.total?w.top[1]/w.total:0,off=(339.3*(1-share)).toFixed(1);
      sl.push({k:'cat',scene:'sunset',html:'<div class="st-k">Biggest bite</div><div class="ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="9"/><circle class="rg" cx="60" cy="60" r="54" fill="none" stroke="#f3d29b" stroke-width="9" stroke-linecap="round" stroke-dasharray="339.3" style="--o:'+off+'" transform="rotate(-90 60 60)"/></svg><span>'+esc(c.e)+'</span></div><h2 class="st-h">'+esc(w.top[0])+' took the biggest bite</h2><div class="st-big num" data-count="'+w.top[1]+'">'+money(w.top[1])+'</div><p class="st-p">'+Math.round(share*100)+'% of your week</p>'});
    }
    if(w.big){
      sl.push({k:'big',scene:'deep',html:'<div class="st-k">Biggest single spend</div><div class="st-big num" data-count="'+w.big.amount+'">'+money(w.big.amount)+'</div><p class="st-p">on <b>'+WDF[parseD(w.big.date).getDay()]+'</b>'+(w.big.note||w.big.cat?' · '+esc(w.big.note||w.big.cat):'')+'</p><p class="st-p">You averaged <b>'+money(w.total/7)+'</b> a day.</p>'});
    }
  }
  const day=Math.floor((new Date(today()+'T00:00:00')-new Date(new Date().getFullYear(),0,0))/864e5);
  sl.push({k:'habit',scene:'dawn',html:'<div class="st-k">Habit</div><h2 class="st-h">You logged <em>'+w.logged+' of 7</em> days</h2><div class="dots7">'+w.days.map((d,i)=>'<i class="'+(tx.some(t=>t.date===d&&!t.sample)?'on':'')+'" style="--d:'+i*90+'ms"><span>'+WD[parseD(d).getDay()][0]+'</span></i>').join('')+'</div><p class="st-p">'+(st.n>0?'🔥 '+st.n+'-day streak'+(st.today?'':'. Log today to keep it'):'Log one entry today to start a streak')+'</p><p class="st-q">'+esc(QUOTES[day%QUOTES.length])+'</p>'});
  const mv=moves().slice(0,3);
  sl.push({k:'moves',scene:'night',last:true,html:'<div class="st-k">Next up</div><h2 class="st-h">'+(mv.length?'Money <em>moves</em>':'You\'re all <em>set</em>')+'</h2><div class="stmv">'+(mv.length?mv.map(m=>'<div class="stm"><span class="tile" style="--tc:'+m.tc+'">'+esc(m.ic)+'</span><span><b>'+esc(m.t)+'</b><small>'+esc(m.s)+'</small></span></div>').join(''):'<p class="st-p">Nothing needs you right now. Keep logging as you pay.</p>')+'</div><div class="st-ctas"><button class="st-cta" data-act="stInsights">See full insights</button><button class="st-cta ghost" data-act="stClose">Done</button></div>'});
  const n=sl.length;
  sl.unshift({k:'intro',scene:'night',hold:true,html:'<div class="st-k">This week\'s pack</div><h2 class="st-h big">Your week, in <em>'+n+' '+(n===1?'story':'stories')+'</em></h2><p class="st-p">Short stories about your week. Money first.</p><div class="st-ctas"><button class="st-cta" data-act="stNext">Start</button></div><p class="st-hint">Tap the right side to skip ahead</p>'});
  return sl;
}
function openStories(){
  stOpener=document.activeElement;
  ST={slides:buildStories(),i:0};
  $('stories').hidden=false;document.documentElement.classList.add('storying');
  drawStory();
}
function drawStory(){
  const s=ST.slides[ST.i];
  $('stories').innerHTML='<div class="st-wrap '+s.k+'">'+sceneSvg(s.scene)+
   '<div class="st-top"><div class="st-bars" aria-hidden="true">'+ST.slides.map((x,i)=>'<span class="sg '+(i<ST.i?'done':i===ST.i&&!s.hold?'run':'')+'"><i style="animation-duration:'+(x.ms||6500)+'ms"></i></span>').join('')+'</div><button class="st-x" data-act="stClose" aria-label="Close stories">×</button></div>'+
   '<div class="st-body" aria-live="polite">'+s.html+'</div><button class="tz l" data-act="stPrev" aria-label="Previous story"></button><button class="tz r" data-act="stNext" aria-label="Next story"></button></div>';
  countUps($('stories'));
  const x=$('stories').querySelector('.st-x');if(x&&ST.i===0)x.focus({preventScroll:true});
}
function stNext(){if(!ST)return;if(ST.i<ST.slides.length-1){ST.i++;drawStory()}else closeStories()}
function stPrev(){if(!ST)return;if(ST.i>0){ST.i--;drawStory()}}
function closeStories(){
  ST=null;$('stories').hidden=true;$('stories').innerHTML='';document.documentElement.classList.remove('storying');
  if(stOpener&&stOpener.isConnected&&stOpener.focus)try{stOpener.focus({preventScroll:true})}catch(e){}
}
$('stories').addEventListener('animationend',e=>{if(ST&&e.target.matches('.sg.run i'))stNext()});
$('stories').addEventListener('pointerdown',e=>{if(e.target.closest('.tz')){holdT=Date.now();$('stories').classList.add('paused')}});
['pointerup','pointercancel','pointerleave'].forEach(ev=>$('stories').addEventListener(ev,()=>$('stories').classList.remove('paused')));
document.addEventListener('keydown',e=>{
  if(!ST)return;
  if(e.key==='Escape')closeStories();else if(e.key==='ArrowRight')stNext();else if(e.key==='ArrowLeft')stPrev();
});
/* ---------- CSV import ---------- */
let IMP=null;
function parseCSV(text){
  if(text.charCodeAt(0)===0xFEFF)text=text.slice(1);
  const first=text.split('\n')[0]||'',cnt=c=>first.split(c).length;
  const delim=cnt(';')>cnt(',')?';':cnt('\t')>cnt(',')?'\t':',';
  const rows=[];let row=[],cell='',q=false;
  const endRow=()=>{row.push(cell);cell='';if(row.length>1||row[0]!=='')rows.push(row);row=[]};
  for(let i=0;i<text.length&&rows.length<20001;i++){
    const c=text[i];
    if(q){if(c==='"'){if(text[i+1]==='"'){cell+='"';i++}else q=false}else cell+=c}
    else if(c==='"')q=true;
    else if(c===delim){row.push(cell);cell=''}
    else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;endRow()}
    else cell+=c;
  }
  if(cell!==''||row.length)endRow();
  return rows;
}
const MON3={jan:1,feb:2,mar:3,apr:4,may:5,jun:6,jul:7,aug:8,sep:9,oct:10,nov:11,dec:12};
function parseDateAny(s){
  s=String(s||'').trim();let m,y,mo,d;
  if(m=s.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/)){y=+m[1];mo=+m[2];d=+m[3]}
  else if(m=s.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{2,4})/)){d=+m[1];mo=+m[2];y=+m[3];if(y<100)y+=2000}
  else if(m=s.match(/^(\d{1,2})[ -]([A-Za-z]{3})[A-Za-z]*[ ,-]+(\d{2,4})/)){d=+m[1];mo=MON3[m[2].toLowerCase()];y=+m[3];if(y<100)y+=2000}
  else return null;
  if(!mo||mo<1||mo>12||d<1||d>31||y<1990||y>2100)return null;
  return y+'-'+pad(mo)+'-'+pad(d);
}
function parseAmt2(s){
  s=String(s==null?'':s).trim();if(!s)return 0;
  const neg=/^\(.*\)$/.test(s)||/^-/.test(s)||/-$/.test(s);
  const n=parseFloat(s.replace(/[^0-9.]/g,''));
  return isFinite(n)?(neg?-n:n):0;
}
function mapCsv(rows){
  const h=rows.findIndex(r=>r.some(c=>/date/i.test(c)));
  if(h<0)return {err:'Could not find a Date column in this file.'};
  const hd=rows[h].map(c=>c.trim().toLowerCase()),ix=re=>hd.findIndex(c=>re.test(c));
  const di=ix(/date/),dr=ix(/debit|withdraw|^dr\b/),cr=ix(/credit|deposit|^cr\b/);
  let ai=ix(/amount|^cost|^value|^total|^price/);
  const ni=ix(/desc|note|detail|narration|particular|memo|title|merchant|payee|remark/),ci=ix(/categor/);
  if(ai<0&&dr<0&&cr<0)return {err:'Could not find an Amount column in this file.'};
  return {rows:rows.slice(h+1),di:di,ai:ai,dr:dr,cr:cr,ni:ni,ci:ci,twoCol:dr>=0||cr>=0};
}
function impBuild(neg){
  const M=IMP.map,out=[];let skipped=0;
  const expCats=cats().filter(c=>c.t==='expense'),incCats=cats().filter(c=>c.t==='income');
  const fbE=(expCats.find(c=>c.n==='Other')||expCats[0]||{}).n||'Other',fbI=(incCats.find(c=>c.n==='Other income')||incCats[0]||{}).n||'Other income';
  M.rows.slice(0,5000).forEach((r,i)=>{
    const date=parseDateAny(r[M.di]);if(!date){skipped++;return}
    let ex=0,inc=0;
    if(M.twoCol){ex=Math.abs(parseAmt2(r[M.dr]));inc=Math.abs(parseAmt2(r[M.cr]))}
    else{const v=parseAmt2(r[M.ai]);if(neg){if(v<0)ex=-v;else inc=v}else{if(v>0)ex=v;else inc=-v}}
    if(!(ex>0||inc>0)){skipped++;return}
    const note=String(M.ni>=0?r[M.ni]||'':'').trim().slice(0,80);
    if(/^total balance$/i.test(note)){skipped++;return}
    const cn=M.ci>=0?String(r[M.ci]||'').trim().toLowerCase():'';
    const ty=ex>0?'expense':'income',amt=ex>0?ex:inc;
    const hit=cats().find(c=>c.t===ty&&c.n.toLowerCase()===cn);
    out.push({id:'i'+Date.now().toString(36)+i,type:ty,amount:amt,total:amt,split:1,date:date,note:note,created:Date.now()+i,cat:hit?hit.n:(ty==='expense'?fbE:fbI),method:'',acc:''});
  });
  return {out:out,skipped:skipped,cut:M.rows.length>5000};
}
function drawImport(neg){
  const r=impBuild(neg),n=r.out.length;
  const ne=r.out.filter(t=>t.type==='expense').length,sum=r.out.filter(t=>t.type==='expense').reduce((s,t)=>s+t.amount,0);
  const ds=r.out.map(t=>t.date).sort();
  IMP.neg=neg;IMP.out=r.out;
  showSheet('<div style="display:grid;gap:14px">'+head('Bring in a CSV')+'<p class="small"><b>'+n+'</b> entries found'+(r.skipped?', '+r.skipped+' rows skipped':'')+(r.cut?' (only the first 5,000 rows are read)':'')+'.'+(n?'<br>'+ne+' spending ('+money(sum)+') and '+(n-ne)+' income, from '+esc(fmtDate(ds[0]))+' to '+esc(fmtDate(ds[ds.length-1]))+'.':'')+'</p>'+
   (IMP.map.twoCol?'':'<div class="fld"><span>In this file, spending is shown as</span><div class="seg" role="group"><button data-act="impSign" data-v="pos" aria-pressed="'+!neg+'">Positive numbers</button><button data-act="impSign" data-v="neg" aria-pressed="'+neg+'">Negative numbers</button></div></div>')+
   (n?'<div class="rows">'+r.out.slice(0,3).map(txRow).join('')+'</div>':'')+
   '<p class="muted small">Imported entries have no account attached, so they will not change your balances. Categories are matched by name, otherwise they go to Other.</p><div class="acts"><button class="btn" data-act="impGo"'+(n?'':' disabled')+'>Import '+n+'</button><button class="btn sec" data-act="close">Cancel</button></div></div>');
}
function startImport(file){
  if(file.size>10e6)return toast('That file is too large to import');
  file.text().then(t=>{
    const rows=parseCSV(t),M=mapCsv(rows);
    if(M.err)return toast(M.err);
    IMP={map:M,out:[],neg:false};drawImport(false);
  }).catch(()=>toast('Could not read that file'));
}

/* ---------- views ---------- */
const TITLES={home:'Spends',activity:'Activity',accounts:'Accounts',insights:'Insights',more:'You',guide:'How to use'};
const WITH_MONTH={activity:1};
function render(){
  if(!unlocked)return;
  $('title').textContent=TITLES[view];
  document.querySelectorAll('.ni[data-act="nav"]').forEach(b=>b.getAttribute('data-v')===view?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
  const mp=$('monthPill');
  if(WITH_MONTH[view]){mp.hidden=false;mp.innerHTML='<button class="arr" data-act="pm" aria-label="Previous month">‹</button><button class="lab num" data-act="tm" aria-label="Jump to this month">'+esc(monthLabel())+'</button><button class="arr" data-act="nm" aria-label="Next month">›</button>'}else mp.hidden=true;
  const ak=view==='insights'?'insights':view+'|'+ym,play=ak!==lastAnim;lastAnim=ak;
  const vw=$('view');vw.classList.toggle('play',play);
  vw.innerHTML=({home:vHome,activity:vActivity,accounts:vAccounts,insights:vInsights,more:vMore,guide:vGuide})[view]();
  if(play||countNext){countNext=false;countUps(vw)}
  if(view==='activity')fillList();
  if(view==='home')homeScroll();
}

function txRow(t){
  const ty=typeOf(t);let ic,title,meta,amt,cls='',sub='';
  if(ty==='transfer'){ic='<span class="ic" style="--c:#6e7d89">⇄</span>';title=t.note||'Transfer';meta=esc(accName(t.from))+' → '+esc(accName(t.to))+(t.rec?' · ↻':'');amt=money(t.amount);cls='tr'}
  else{const c=catInfo(t.cat);ic='<span class="ic" style="--c:'+esc(c.c)+'">'+esc(c.e)+'</span>';title=t.note||t.cat;{const ac=t.acc&&accById(t.acc);meta=esc(t.cat)+' · '+esc([methodOf(t),ac&&ac.k!=='cash'?ac.n:''].filter(Boolean).join(' · '))+(t.rec?' · ↻':'')}amt=(ty==='income'?'+':'')+money(t.amount);cls=ty==='income'?'in':'';if(t.split>1)sub='of '+money(t.total)+' · split '+t.split}
  return '<button class="row" data-act="edit" data-id="'+esc(t.id)+'">'+ic+'<span style="min-width:0"><div class="t">'+esc(title)+'</div><div class="m">'+meta+'</div></span><span class="a num '+cls+'">'+amt+(sub?'<small>'+esc(sub)+'</small>':'')+'</span></button>';
}
function groupRows(rows){
  rows.sort((a,b)=>b.date.localeCompare(a.date)||(b.created||0)-(a.created||0));
  const by={};rows.forEach(t=>{(by[t.date]=by[t.date]||[]).push(t)});
  return Object.keys(by).sort().reverse().map(d=>{
    const sp=by[d].filter(t=>typeOf(t)==='expense').reduce((a,t)=>a+t.amount,0);
    const label=d===today()?'Today':parseD(d).toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'});
    return '<div class="dayh"><span>'+label+'</span><span class="num">'+(sp?money(sp)+' spent':'')+'</span></div><div class="rows">'+by[d].map(txRow).join('')+'</div>';
  }).join('');
}
function emptyBox(msg){
  return '<div class="empty"><p class="muted">'+msg+'</p><div class="acts"><button class="btn" data-act="add">Add an entry</button>'+(tx.length?'':'<button class="btn sec" data-act="sample">Try samples</button>')+'</div></div>';
}
const sampleBar=()=>tx.some(t=>t.sample)?'<p class="foot small"><button class="link" data-act="clearSample">Remove sample entries</button></p>':'';

function spark(mt,dim,budget){
  const per=new Array(dim).fill(0);
  mt.forEach(t=>{if(typeOf(t)==='expense'){const d=+t.date.slice(8,10);if(d>=1&&d<=dim)per[d-1]+=t.amount}});
  const nowM=today().slice(0,7),last=ym===nowM?new Date().getDate():ym<nowM?dim:0;
  let cum=0;const pts=[];for(let i=0;i<last;i++){cum+=per[i];pts.push(cum)}
  const W=300,H=64,mx=Math.max(budget||0,cum,1),X=i=>dim>1?i/(dim-1)*W:0,Y=v=>H-4-v/mx*(H-12);
  if(!pts.length)return '<svg class="spark" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" aria-hidden="true"><line x1="0" y1="'+(H-4)+'" x2="'+W+'" y2="'+(H-4)+'" stroke="rgba(255,255,255,.25)" stroke-width="2" stroke-dasharray="3 6"/></svg>';
  const d=pts.map((v,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1)).join(' ');
  const lx=X(pts.length-1),ly=Y(cum);
  return '<svg class="spark" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" role="img" aria-label="Spending so far this month"><defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--camel)" stop-opacity=".45"/><stop offset="1" stop-color="var(--camel)" stop-opacity="0"/></linearGradient></defs>'+
    (budget?'<line x1="0" y1="'+(H-4)+'" x2="'+W+'" y2="'+Y(budget).toFixed(1)+'" stroke="rgba(255,255,255,.35)" stroke-width="1.5" stroke-dasharray="4 5"/>':'')+
    '<path class="ar" d="'+d+' L'+lx.toFixed(1)+' '+H+' L0 '+H+'Z" fill="url(#sg)"/><path class="ln" pathLength="1" d="'+d+'"/><circle class="dot" cx="'+lx.toFixed(1)+'" cy="'+ly.toFixed(1)+'" r="4" fill="var(--camel)"/></svg>';
}
function hello(){const h=new Date().getHours();return h>=5&&h<12?'Good morning':h>=12&&h<17?'Good afternoon':h>=17&&h<22?'Good evening':'Hello'}
function chipText(){
  const st=streak(),due=dueRem();
  if(due.length&&!st.today)return '⏰ '+(due[0].label||'Anything to log today?');
  return st.n>0?'🔥 '+st.n+'-day streak'+(st.today?'':'. Log today'):'✨ Log one entry today';
}
function nameCard(){
  if((settings.name||profName||'').trim())return '';
  return '<div class="card"><div class="card-h"><h2>Welcome</h2></div><div class="namebox"><input id="nameIn2" type="text" maxlength="24" autocomplete="given-name" placeholder="What should we call you?" aria-label="Your name"><button class="btn sm" data-act="saveName">Save</button></div></div>';
}
function heroHtml(mt,spent,inc,net,prev){
  const dim=daysIn(),budget=settings.budget||0,p=ym.split('-').map(Number);
  const mname=new Date(p[0],p[1]-1,1).toLocaleDateString('en-IN',{month:'long'});
  const name=(settings.name||profName||'').trim();
  let sub;
  if(!mt.length)sub='Nothing logged in '+esc(mname)+' yet';
  else if(budget)sub=spent>budget?'<span class="tag up">'+money(spent-budget)+' over budget</span>':'<span class="tag">'+money(budget-spent)+' left of '+money(budget)+'</span>';
  else if(prev>0){const d=Math.round((spent-prev)/prev*100);sub='<span class="tag '+(d>0?'up':'dn2')+'">'+(d>0?'▲ ':'▼ ')+Math.abs(d)+'%</span> vs last month'}
  else sub='Set a budget to see your daily allowance';
  return '<section class="hero2" aria-label="Month summary"><div class="hx-bg" aria-hidden="true"><i class="b1"></i><i class="b2"></i><i class="dots"></i></div>'+
   '<div class="hx-top"><div class="hi">'+hello()+(name?', '+esc(name):'')+'</div><span class="hx-chip">'+chipText()+'</span></div>'+
   '<div class="mnav"><button data-act="pm" aria-label="Previous month">‹</button><button class="mlab" data-act="tm" aria-label="Jump to this month"><span class="mm">'+esc(mname)+'</span><small class="num">'+p[0]+'</small></button><button data-act="nm" aria-label="Next month">›</button></div>'+
   '<div><div class="hx-k">'+(isCurrent()?'You\'ve spent':'You spent')+'</div><div class="hx-v num" data-count="'+spent+'">'+money(spent)+'</div><div class="hx-s">'+sub+'</div></div>'+
   spark(mt,dim,budget)+
   '<div class="hx-two"><div><span>Income</span><b class="num">'+money(inc)+'</b></div><div><span>Net balance</span><b class="num">'+money(net)+'</b></div></div>'+
   '<div class="hx-act"><button class="hx-add" data-act="add">＋ Add a spend</button><button class="hx-story" data-act="stories">▶ This week</button></div></section>';
}
function saysRow(){
  const day=Math.floor((new Date(today()+'T00:00:00')-new Date(new Date().getFullYear(),0,0))/864e5);
  return '<div class="says-row">'+mascot(46)+'<p>'+esc(QUOTES[day%QUOTES.length])+'</p></div>';
}
function quickRow(){
  return '<div><div class="card-h"><h2>Quick add</h2></div><div class="chips">'+quickCats().map(n=>{const c=catInfo(n);return '<button class="chip" data-act="qadd" data-n="'+esc(n)+'"><span>'+esc(c.e)+'</span>'+esc(n)+'</button>'}).join('')+'</div></div>';
}
function heroNew(mt,spent,inc,net,prev){
  const dim=daysIn(),budget=settings.budget||0,p=ym.split('-').map(Number);
  const mname=new Date(p[0],p[1]-1,1).toLocaleDateString('en-IN',{month:'long'});
  const name=(settings.name||profName||'').trim();
  let sub;
  if(!mt.length)sub='Nothing logged in '+esc(mname)+' yet.';
  else if(budget)sub=spent>budget?'<b>'+money(spent-budget)+'</b> over your budget.':'<b>'+money(budget-spent)+'</b> left of '+money(budget)+'.';
  else if(prev>0){const d=Math.round((spent-prev)/prev*100);sub=(d>0?'▲ ':'▼ ')+'<b>'+Math.abs(d)+'%</b> '+(d>0?'more':'less')+' than last month.'}
  else sub='Set a budget to see your daily allowance.';
  return '<section class="hhero" aria-label="Month summary"><div class="hbg" aria-hidden="true"></div>'+
   '<div class="hfull"><div class="htop"><div class="hhi">'+hello()+(name?', '+esc(name):'')+'</div><span class="hx-chip">'+chipText()+'</span></div>'+
   '<div class="mnav"><button data-act="pm" aria-label="Previous month">‹</button><button class="mlab" data-act="tm" aria-label="Jump to this month"><span class="mm">'+esc(mname)+'</span><small class="num">'+p[0]+'</small></button><button data-act="nm" aria-label="Next month">›</button></div>'+
   '<div class="hsent"><span class="hk">'+(isCurrent()?'You\'ve spent':'You spent')+'</span><b class="num" data-count="'+spent+'">'+money(spent)+'</b><span class="hs">'+sub+'</span></div>'+
   '<div class="hspark">'+spark(mt,dim,budget)+'</div>'+alertPill()+
   '<div class="hq"><button type="button" class="hqb" data-act="addRecent" aria-label="Repeat a recent entry">'+AIC.hist+'</button><span class="hqs"></span><button type="button" class="hqb" data-act="add" aria-label="Add manually">'+AIC.pen+'</button><button type="button" class="hqb a" data-act="addVoice" aria-label="Add by voice">'+MIC+'</button></div></div>'+
   '<div class="hcomp"><div><small>'+esc(mname)+' spent</small><b class="num">'+money(spent)+'</b></div><button type="button" class="hbd" data-act="nav" data-v="insights">Breakdown</button></div></section>';
}
function vHome(){
  const mt=inMonth(),spent=sumBy(mt,'expense'),inc=sumBy(mt,'income');
  const b=balances();const net=accs().reduce((s,a)=>s+(b[a.id]||0),0);
  const prev=sumBy(inMonth(prevMonth()),'expense');
  const hero=heroNew(mt,spent,inc,net,prev);
  const accRow=accs().length?'<div><div class="card-h"><h2>Accounts</h2><button class="link" data-act="nav" data-v="accounts">Manage</button></div><div class="hscroll">'+accs().map(a=>acard(a,b[a.id])).join('')+'<button class="acard add" data-act="accNew"><span style="font-size:24px">＋</span>Add account</button></div></div>':'<div class="card"><div class="card-h"><h2>Set up how you pay</h2></div><p class="muted small" style="margin-bottom:12px">Add the banks, credit cards and cash you use. Each expense can then say how it was paid, like UPI from Axis Bank, or your HDFC Regalia card.</p><div class="acts" style="flex-wrap:wrap"><button class="btn sm" data-act="accNew" data-k="bank">Add bank</button><button class="btn sec sm" data-act="accNew" data-k="card">Add card</button><button class="btn sec sm" data-act="accNew" data-k="cash">Add cash</button></div><button class="link" style="margin-top:8px" data-act="nav" data-v="guide">New here? See how to use this app</button></div>';
  const t0=today(),y1=dstr(dayAdd(parseD(t0),-1));
  const recent=tx.slice().sort((a,b)=>b.date.localeCompare(a.date)||(b.created||0)-(a.created||0)).slice(0,8);
  const groups={};recent.forEach(t=>{const k=t.date===t0?'Today':t.date===y1?'Yesterday':'Earlier';(groups[k]=groups[k]||[]).push(t)});
  const rec='<div><div class="card-h"><h2>Recent</h2><button class="link" data-act="nav" data-v="activity">See all</button></div>'+(recent.length?['Today','Yesterday','Earlier'].filter(k=>groups[k]).map(k=>'<div class="dayl">'+k+'</div><div class="rows">'+groups[k].map(txRow).join('')+'</div>').join(''):emptyBox('No entries yet. Tap the + button to add your first spend, or explore with sample entries.'))+sampleBar()+'</div>';
  const tiles='<div class="tilesr"><div><span>Income</span><b class="num">'+money(inc)+'</b></div><div><span>Net balance</span><b class="num">'+money(net)+'</b></div></div>';
  return '<div class="hwrap">'+hero+'<div class="hsheet"><div class="grab" aria-hidden="true"></div><div class="stack">'+privBanner()+nameCard()+nudgeCard()+dueCard()+rec+'<button type="button" class="chip weekbtn" data-act="stories">▶ This week in Spends</button>'+tiles+budgetCard(spent)+quickRow()+accRow+saysRow()+'</div></div></div>';
}
function homeScroll(){
  const w=document.querySelector('.hwrap');if(!w)return;
  const bar=document.querySelector('header.bar'),bh=bar?bar.offsetHeight:64;
  const full=Math.max(340,Math.min(560,window.innerHeight-bh-170)),comp=84,y=window.scrollY||0;
  const hh=Math.max(comp,full-y),hp=(hh-comp)/(full-comp);
  w.style.setProperty('--barh',bh+'px');w.style.setProperty('--hfull',full+'px');w.style.setProperty('--hh',hh+'px');w.style.setProperty('--hp',hp.toFixed(3));
  w.classList.toggle('hc',hp<.25);
}
let hsTick=0;window.addEventListener('scroll',()=>{if(hsTick)return;hsTick=requestAnimationFrame(()=>{hsTick=0;homeScroll()})},{passive:true});
window.addEventListener('resize',()=>homeScroll());
const QUOTES=['Small entries, big clarity. Log it now and thank yourself later.','Every rupee you write down is a rupee you chose on purpose.','You do not need to be perfect. You just need to log today.','Ten seconds after paying beats ten minutes of guessing at month end.','Awareness is the first saving.','Streaks are built one tiny entry at a time.','Your future self is quietly cheering for this entry.','Know where your money goes, and you decide where it goes.','Habits compound, just like money does.','Budgets feel easy when the numbers are already in front of you.','Today\'s log is tomorrow\'s confidence.','Boring habit, powerful result. Add today\'s spends.','Missed a day? Log it now and carry on. No guilt, just the next entry.','A tracked rupee is a rupee with a purpose.','The best time to log a spend is right after you make it.'];
function streak(){
  const ds=new Set(tx.filter(t=>!t.sample&&t.date).map(t=>t.date));
  const d=new Date();let loggedToday=ds.has(dstr(d));
  if(!loggedToday)d.setDate(d.getDate()-1);
  let n=0;while(ds.has(dstr(d))){n++;d.setDate(d.getDate()-1)}
  return {n:n,today:loggedToday};
}
function vGuide(){
  const D=(n,t,body,open)=>'<details class="g"'+(open?' open':'')+'><summary><span class="gn">'+n+'</span>'+t+'</summary><div class="gb">'+body+'</div></details>';
  const ex=t=>'<div class="ex"><b>Example</b>'+t+'</div>';
  return '<div class="stack"><p class="muted">Five minutes of setup, then each entry takes about ten seconds. Tap a step to open it.</p>'+
   D(1,'Set up how you pay (once)','<p>Open <b>Accounts</b> and tap <b>Add account</b>. Add each place your money sits or comes from.</p><ul><li><b>Bank account:</b> pick the bank, add the last 4 digits if you like, and enter today\'s balance.</li><li><b>Credit card:</b> pick the bank, type the card name, and enter how much you owe right now.</li><li><b>Cash:</b> enter the cash in hand.</li><li><b>Wallet:</b> Paytm, PhonePe wallet, Amazon Pay balance and similar.</li></ul>'+ex('Axis Bank with ₹24,500 in it.<br>HDFC Regalia credit card, owing ₹6,200.<br>Cash, ₹2,000 in hand.'),true)+
   D(2,'Add an expense','<ol><li>Tap the round <b>+</b> button.</li><li>Type the amount.</li><li>Tap a category.</li><li>Under <b>Paid with</b>, choose UPI, Debit card, Credit card, Cash, Net banking or Wallet.</li><li>Choose the bank or card, then tap <b>Save</b>.</li></ol>'+ex('Dinner ₹450, category Food &amp; dining, paid with UPI from Axis Bank. Your Axis Bank balance drops by ₹450.'))+
   D(3,'Split a bill with friends','<p>Set <b>Split between</b> to the number of people. The app counts only your share, so your totals stay honest.</p>'+ex('Lunch bill ₹1,200 shared by 4. Enter 1200 and split between 4. ₹300 is counted as your spend.'))+
   D(4,'Credit cards and paying the bill','<p>A purchase on a credit card raises what you owe on that card. It does not touch your bank balance. When you pay the bill, record it as a <b>Transfer</b>, not an expense. That way the same money is never counted twice.</p>'+ex('Shoes ₹3,000 on HDFC Regalia: pick Credit card, then HDFC Regalia. Later, bill payment ₹4,500: tap +, choose <b>Transfer</b>, From HDFC Bank, To HDFC Regalia.'))+
   D(5,'Add income and move money','<p>Choose <b>Income</b> at the top of the entry sheet for salary and other money in. Use <b>Transfer</b> for cash withdrawals, moving money between banks, and card bills.</p>'+ex('Salary ₹85,000 received via Net banking in HDFC Bank.<br>ATM withdrawal ₹3,000: Transfer from HDFC Bank to Cash.'))+
   D(6,'Make your own categories','<p>Tap <b>＋ New</b> while adding an entry, or go to <b>You</b> and open Expense categories. Choose a name, an icon, a colour, and an optional monthly limit. Renaming a category updates your old entries. Deleting one moves its entries to Other.</p>'+ex('Gym, icon 🏋️, limit ₹1,500 a month. Insights shows a bar that fills as you spend.'))+
   D(7,'Set a monthly budget','<p>On Home, tap <b>Set</b> under Monthly budget. The app then shows how much is left and roughly how much you can spend each day.</p>'+ex('Budget ₹40,000. On the 18th with ₹26,000 spent, you see ₹14,000 left, about ₹1,077 a day for 13 more days.'))+
   D(8,'Read Insights and Activity','<ul><li><b>Insights:</b> pick any month in the year chart, tap a category to highlight it, and open this week\'s story pack from Dune.</li><li><b>Activity:</b> every entry by day. Search, or filter by Expenses, Income, Transfers or an account.</li><li>Tap any entry to edit it. To delete, tap Delete, then tap again to confirm.</li><li>Use the arrows at the top to change month.</li></ul>')+
   D(9,'Quick tips','<ul><li>For rent, EMIs and subscriptions choose <b>Repeat</b> in the entry sheet. Spends adds them on the right day.</li><li>Deleted something by mistake? Tap <b>Undo</b> in the message that appears.</li><li>The amount box adds up for you. Type <b>120+45</b> and it saves ₹165.</li><li>Tap an account on the Accounts screen to see only its entries.</li><li>Customise lets you pick light or dark mode and an accent colour.</li><li><b>Export CSV</b> in Customise downloads everything for a spreadsheet.</li><li>Your data lives only on this phone. Use <b>Back up</b> with a password in Customise now and then, and always before clearing browser data or changing phones. <b>Restore</b> loads a backup file.</li><li>New entries land in the month of the date you pick, so back-dated entries are fine.</li></ul>')+
   D(10,'Lock and protect your data','<ul><li>In <b>You</b>, turn on <b>App lock</b>. Use your phone lock (fingerprint, face or screen lock), or a PIN that also encrypts your entries.</li><li>If you forget a PIN, your entries cannot be recovered. Keep a backup.</li><li>Create backups with a password. Store them in a safe place, such as your cloud drive.</li></ul>')+
   D(11,'Make it a habit','<ul><li>Log right after you pay. It takes ten seconds and you will not forget it.</li><li>Do a two-minute check-in each evening and add anything you missed.</li><li>Once a week, open Insights and look at one number you want to improve.</li><li>Keep the streak alive. One small entry counts.</li></ul>')+
   '<div class="acts"><button class="btn" data-act="add">Add my first entry</button><button class="btn sec" data-act="sample">Try sample entries</button></div></div>';
}
function acard(a,bal){
  const k=KINDS[a.k]||KINDS.other;const neg=bal<0;
  return '<button class="acard" data-act="accOpen" data-id="'+esc(a.id)+'">'+aic(a)+'<div><div class="nm">'+esc(a.n)+'</div><div class="bl num '+(neg?'neg':'')+'">'+(a.k==='card'&&neg?money(-bal)+' <small style="font-size:12px;font-weight:500">owed</small>':money(bal))+'</div></div></button>';
}
function budgetCard(spent){
  const b=settings.budget||0;
  if(!b)return '<div class="card"><div class="card-h"><h2>Monthly budget</h2><button class="link" data-act="budget">Set</button></div><p class="muted small">Add a monthly limit to see how much you can still spend each day.</p></div>';
  const dim=daysIn(),pct=spent/b*100,cls=pct>100?'over':pct>=80?'warn':'';
  let line;
  if(spent>b)line='<b>'+money(spent-b)+'</b> over budget';
  else if(isCurrent()){const left=dim-new Date().getDate()+1;line='<b>'+money(b-spent)+'</b> left, about '+money((b-spent)/Math.max(1,left))+' a day for '+left+' more '+(left===1?'day':'days')}
  else line='<b>'+money(b-spent)+'</b> under budget';
  return '<div class="card"><div class="card-h"><h2>Monthly budget</h2><button class="link" data-act="budget">Change</button></div><div class="prog '+cls+'" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+Math.min(100,Math.round(pct))+'" style="margin-bottom:10px"><i style="width:'+Math.min(100,pct).toFixed(1)+'%"></i></div><div class="small num">'+line+' <span class="muted">· '+money(spent)+' of '+money(b)+'</span></div></div>';
}

function vActivity(){
  const types=[['','All'],['expense','Expenses'],['income','Income'],['transfer','Transfers']];
  const chips='<div class="chips">'+types.map(x=>'<button class="chip" data-act="tf" data-t="'+x[0]+'" aria-pressed="'+(typeF===x[0])+'">'+x[1]+'</button>').join('')+'</div>';
  const achips='<div class="chips"><button class="chip" data-act="af" data-id="" aria-pressed="'+(accF==='')+'">All accounts</button>'+accs().map(a=>'<button class="chip" data-act="af" data-id="'+esc(a.id)+'" aria-pressed="'+(accF===a.id)+'">'+esc((KINDS[a.k]||KINDS.other)[1])+' '+esc(a.n)+'</button>').join('')+'</div>';
  const meths=Array.from(new Set(tx.map(t=>t.method).filter(Boolean))),usedC=Array.from(new Set(tx.map(t=>t.cat).filter(Boolean)));
  const mchips=meths.length?'<div class="chips" aria-label="Payment method"><button class="chip" data-act="mf" data-m="" aria-pressed="'+(methF==='')+'">Any method</button>'+meths.map(m=>'<button class="chip" data-act="mf" data-m="'+esc(m)+'" aria-pressed="'+(methF===m)+'">'+esc(m)+'</button>').join('')+'</div>':'';
  const cchips=usedC.length?'<div class="chips" aria-label="Category"><button class="chip" data-act="cf" aria-pressed="'+(catF==='')+'">Any category</button>'+usedC.map(c=>'<button class="chip" data-act="cat2" data-n="'+esc(c)+'" aria-pressed="'+(catF===c)+'">'+esc(c)+'</button>').join('')+'</div>':'';
  const sc='<div class="chips"><button class="chip" data-act="scope" data-a="0" aria-pressed="'+(!allT)+'">This month</button><button class="chip" data-act="scope" data-a="1" aria-pressed="'+allT+'">All time</button></div>';
  return '<div class="stack"><input id="search" class="search" type="search" placeholder="Search notes, amounts (>500, 100-300)" aria-label="Search entries" autocomplete="off" value="'+esc(q)+'">'+sc+chips+mchips+cchips+achips+'<div id="actSum" class="muted small actsum"></div><div id="actList"></div></div>';
}
function amtTest(s){
  let m=/^(>=?|<=?)\s*(\d[\d,]*(?:\.\d+)?)$/.exec(s);
  if(m){const n=parseFloat(m[2].replace(/,/g,''));return m[1]==='>'?a=>a>n:m[1]==='>='?a=>a>=n:m[1]==='<'?a=>a<n:a=>a<=n}
  m=/^(\d[\d,]*(?:\.\d+)?)\s*(?:-|to)\s*(\d[\d,]*(?:\.\d+)?)$/.exec(s);
  if(m){const a=parseFloat(m[1].replace(/,/g,'')),b=parseFloat(m[2].replace(/,/g,''));return x=>x>=Math.min(a,b)&&x<=Math.max(a,b)}
  return null;
}
function fillList(){
  const s=q.trim().toLowerCase(),at=amtTest(s);
  const base=allT?tx.slice():inMonth();
  const rows=base.filter(t=>(!typeF||typeOf(t)===typeF)&&(!accF||t.acc===accF||t.from===accF||t.to===accF)&&(!catF||t.cat===catF)&&(!methF||t.method===methF)&&(!s||(at?at(t.amount):((t.note||'')+' '+(t.cat||'')+' '+(t.method||'')+' '+(t.acc?accName(t.acc):(t.mode||''))+' '+t.amount).toLowerCase().includes(s))));
  const filt=!!(s||typeF||accF||catF||methF||allT);
  const sp=sumBy(rows,'expense'),inc=sumBy(rows,'income');
  $('actSum').innerHTML=rows.length?rows.length+(rows.length>1?' entries':' entry')+(sp?' · '+money(sp)+' spent':'')+(inc?' · '+money(inc)+' income':'')+(filt&&(s||typeF||accF||catF||methF)?' · <button type="button" class="link inl" data-act="clrF">Clear filters</button>':''):'';
  $('actList').innerHTML=(rows.length?groupRows(rows):emptyBox(base.length?'No entries match your filters.':(tx.length?'Nothing logged in this month yet.':'No entries yet. Add your first spend, or explore with sample entries.')))+sampleBar();
}

function vAccounts(){
  const b=balances();const as=accs();
  if(!as.length)return '<div class="stack"><div class="empty"><h2>No accounts yet</h2><p class="muted small">Add the banks, credit cards and wallets you pay with.</p><div class="acts" style="flex-wrap:wrap;justify-content:center"><button class="btn sm" data-act="accNew" data-k="bank">Add bank</button><button class="btn sec sm" data-act="accNew" data-k="card">Add card</button><button class="btn sec sm" data-act="accNew" data-k="cash">Add cash</button></div></div></div>';
  const net=as.reduce((s,a)=>s+(b[a.id]||0),0);
  const assets=as.filter(a=>a.k!=='card'),cards=as.filter(a=>a.k==='card');
  const line=a=>'<div style="display:flex;align-items:center"><button class="lrow" style="flex:1" data-act="accOpen" data-id="'+esc(a.id)+'">'+aic(a)+'<span><div class="t">'+esc(a.n)+'</div><div class="m">'+esc(acctSub(a))+' · tap to see activity</div></span><span class="a num '+(b[a.id]<0?'neg':'')+'">'+money(b[a.id]||0)+'</span></button><button class="xbtn" style="margin-left:6px;font-size:15px" data-act="accEdit" data-id="'+esc(a.id)+'" aria-label="Edit '+esc(a.n)+'">✎</button></div>';
  return '<div class="stack"><div class="hero"><div><div class="k">Net balance across accounts</div><div class="v num">'+money(net)+'</div></div></div>'+
    (assets.length?'<div class="card"><div class="card-h"><h2>Accounts and wallets</h2></div>'+assets.map(line).join('')+'</div>':'')+
    (cards.length?'<div class="card"><div class="card-h"><h2>Credit cards</h2></div>'+cards.map(line).join('')+'<p class="muted small" style="margin-top:8px">A negative balance is the amount you owe. Pay a card bill with a transfer so it is not counted as spending.</p></div>':'')+
    cycleCards()+'<div class="acts"><button class="btn" data-act="accNew">Add account</button><button class="btn sec" data-act="xfer">Transfer money</button></div></div>';
}

let insCat='',insDay=-1,insWd=-1;
const resetIns=()=>{insCat='';insDay=-1;insWd=-1};
const monthSpent=m=>sumBy(inMonth(m),'expense');
const MIXC=['#c79a5a','#3f5fb0','#cc3d7c','#1f9d8b','#8453c4','#7d6b55','#6e7d89'];
function insightLine(spent,prev){
  const w=weekStats();
  if(!tx.length)return {h:'Log your first spend and I will start finding patterns.',cta:'Add a spend',act:'add'};
  if(w.count>0){
    if(w.prev>0){const d=Math.round((w.total-w.prev)/w.prev*100);return {h:'This week is '+money(w.total)+', '+(d>=0?d+'% up on':-d+'% down from')+' last week.',cta:'Open this week\'s pack',act:'stories'}}
    return {h:'You spent '+money(w.total)+' this week. Your week is ready.',cta:'Open this week\'s pack',act:'stories'};
  }
  if(settings.budget&&isCurrent()){const pct=Math.round(spent/settings.budget*100);return {h:'You have used '+pct+'% of this month\'s budget.',cta:'See this week',act:'stories'}}
  return {h:'Nothing logged in the last 7 days. A quick entry keeps your picture honest.',cta:'Add a spend',act:'add'};
}
function vInsights(){
  const mt=inMonth(),spent=sumBy(mt,'expense'),inc=sumBy(mt,'income'),dim=daysIn();
  const prev=sumBy(inMonth(prevMonth()),'expense');
  const p=ym.split('-').map(Number),yr=p[0];
  const mname=new Date(p[0],p[1]-1,1).toLocaleDateString('en-IN',{month:'long'});
  const nEx=mt.filter(t=>typeOf(t)==='expense').length;
  let cmp='';
  if(prev>0&&spent>0){const d=Math.round((spent-prev)/prev*100);cmp=' · <b style="color:'+(d>0?'var(--spend)':'var(--gain)')+'">'+(d>0?'▲ ':'▼ ')+Math.abs(d)+'%</b> vs last month'}
  const vals=[];for(let m=1;m<=12;m++)vals.push(monthSpent(yr+'-'+pad(m)));
  const mxv=Math.max.apply(null,vals.concat([1]));
  const ybars=vals.map((v,i)=>{const m=yr+'-'+pad(i+1),sel=m===ym;
    return '<button class="yb" style="--i:'+i+'" data-act="pickMonth" data-m="'+m+'" aria-pressed="'+sel+'" aria-label="'+MN[i]+' '+yr+': '+money(v)+'">'+(sel&&v?'<b>'+esc(cmoney(v))+'</b>':'')+'<i style="height:'+(v?Math.max(8,Math.round(v/mxv*118)):5)+'px"></i><span>'+MN[i]+'</span></button>'}).join('');
  const il=insightLine(spent,prev);
  const says='<section class="says"><div class="badge">'+mascot(58)+'</div><small>Dune says</small><h3>'+esc(il.h)+'</h3><button class="cta" data-act="'+il.act+'">'+esc(il.cta)+'</button></section>';
  const mv=moves().slice(0,4);
  const moveCard='<div class="card"><div class="card-h"><h2>Money moves</h2></div>'+(mv.length?mv.map(m=>'<div class="mv"><span class="tile" style="--tc:'+m.tc+'">'+esc(m.ic)+'</span><span style="min-width:0"><div class="t">'+esc(m.t)+'</div><div class="m">'+esc(m.s)+'</div></span>'+(m.btn?'<button class="pillbtn" data-act="'+m.act+'"'+(m.id?' data-id="'+esc(m.id)+'"':'')+(m.n?' data-n="'+esc(m.n)+'"':'')+(m.k?' data-k="'+m.k+'"':'')+'>'+esc(m.btn)+'</button>':'<span></span>')+'</div>').join(''):'<p class="muted small">✓ You are all caught up. Nothing needs you right now.</p>')+'</div>';
  let patterns;
  if(!spent){
    patterns='<div class="card"><div class="card-h"><h2>Your patterns</h2></div><p class="muted small">Nothing spent in '+esc(mname)+' yet. Add a few entries and your patterns show up here.</p></div>';
  }else{
    const g={};mt.forEach(t=>{if(typeOf(t)==='expense')g[t.cat]=(g[t.cat]||0)+t.amount});
    const arr=Object.entries(g).sort((a,b)=>b[1]-a[1]);
    if(insCat&&!g[insCat])insCat='';
    let acc=0;const stops=arr.map(a=>{const c=catInfo(a[0]).c,f=acc/spent*100;acc+=a[1];return ((!insCat||insCat===a[0])?c:c+'40')+' '+f.toFixed(2)+'% '+(acc/spent*100).toFixed(2)+'%'});
    const center=insCat?'<b class="num">'+money(g[insCat])+'</b><span class="muted small">'+esc(insCat)+' · '+Math.round(g[insCat]/spent*100)+'%</span>':'<b class="num">'+money(spent)+'</b><span class="muted small">spent</span>';
    const list=arr.map(a=>{const c=catInfo(a[0]),lim=c.lim||0,pct=lim?a[1]/lim*100:0;
      return '<button class="lrow" data-act="insCat" data-n="'+esc(a[0])+'" aria-pressed="'+(insCat===a[0])+'"><span class="ic" style="--c:'+esc(c.c)+'">'+esc(c.e)+'</span><span style="min-width:0"><div class="t">'+esc(a[0])+'</div><div class="m">'+Math.round(a[1]/spent*100)+'% of spending'+(lim?' · limit '+money(lim):'')+'</div>'+(lim?'<div class="prog '+(pct>100?'over':pct>=80?'warn':'')+'" style="height:6px;margin-top:6px"><i style="width:'+Math.min(100,pct)+'%"></i></div>':'')+'</span><span class="a num">'+money(a[1])+'</span></button>'}).join('');
    const catCard='<div class="card"><div class="card-h"><h2>Where it went</h2>'+(insCat?'<button class="link" data-act="cat" data-n="'+esc(insCat)+'">View entries ›</button>':'<span class="muted small">Tap a category</span>')+'</div><div class="donutw"><div class="donut" role="img" aria-label="Spending by category" style="background:conic-gradient('+stops.join(',')+')"><div class="c"><div>'+center+'</div></div></div></div><div style="margin-top:12px">'+list+'</div></div>';
    const wd=new Array(7).fill(0);mt.forEach(t=>{if(typeOf(t)==='expense')wd[parseD(t.date).getDay()]+=t.amount});
    const wmx=Math.max.apply(null,wd.concat([1])),wtop=wd.indexOf(Math.max.apply(null,wd));
    const wcap=insWd>=0?'<b>'+WDF[insWd]+'</b> · '+money(wd[insWd]):'You spend most on <b>'+WDF[wtop]+'s</b>';
    const wbars=[1,2,3,4,5,6,0].map(i=>'<button class="wb" data-act="insWd" data-i="'+i+'" aria-pressed="'+(insWd===i)+'" aria-label="'+WDF[i]+': '+money(wd[i])+'"><i style="height:'+(wd[i]?Math.max(8,Math.round(wd[i]/wmx*96)):5)+'px"></i><span>'+WD[i][0]+'</span></button>').join('');
    const wdCard='<div class="card"><div class="card-h"><h2>Your week shape</h2></div><p class="small" style="margin-bottom:10px">'+wcap+'</p><div class="wdb">'+wbars+'</div></div>';
    const per=new Array(dim).fill(0),cnt=new Array(dim).fill(0);
    mt.forEach(t=>{if(typeOf(t)==='expense'){const d=+t.date.slice(8,10);if(d>=1&&d<=dim){per[d-1]+=t.amount;cnt[d-1]++}}});
    const mx=Math.max.apply(null,per.concat([1])),td=today();
    if(insDay>=dim)insDay=-1;
    const dcap=insDay>=0?'<b>'+(insDay+1)+' '+MN[p[1]-1]+'</b> · '+money(per[insDay])+' · '+cnt[insDay]+(cnt[insDay]===1?' entry':' entries'):'Highest <b>'+money(mx)+'</b> on '+(per.indexOf(mx)+1)+' '+MN[p[1]-1];
    const dbars=per.map((v,i)=>'<button class="db'+(ym+'-'+pad(i+1)===td?' today':'')+'" data-act="insDay" data-i="'+i+'" aria-pressed="'+(insDay===i)+'" aria-label="'+(i+1)+' '+MN[p[1]-1]+': '+money(v)+'"><i class="'+(v?'':'z')+'" style="height:'+(v?Math.max(4,Math.round(v/mx*100)):2)+'%"></i></button>').join('');
    const dailyCard='<div class="card"><div class="card-h"><h2>Day by day</h2></div><p class="small" style="margin-bottom:10px">'+dcap+'</p><div class="dbars">'+dbars+'</div><div class="axis num"><span>1</span><span>'+Math.ceil(dim/3)+'</span><span>'+Math.ceil(dim*2/3)+'</span><span>'+dim+'</span></div></div>';
    const mixG={};mt.forEach(t=>{if(typeOf(t)==='expense'){const m=methodOf(t)||'Other';mixG[m]=(mixG[m]||0)+t.amount}});
    const mixA=Object.entries(mixG).sort((a,b)=>b[1]-a[1]);
    const mixCard='<div class="card"><div class="card-h"><h2>How you paid</h2></div><div class="mix" role="img" aria-label="Payment methods">'+mixA.map((a,i)=>'<i style="flex:'+a[1]+';background:'+MIXC[i%MIXC.length]+'"></i>').join('')+'</div><div class="lg">'+mixA.map((a,i)=>'<div><span class="sq" style="background:'+MIXC[i%MIXC.length]+'"></span>'+esc(a[0])+'<b class="num">'+Math.round(a[1]/spent*100)+'%</b></div>').join('')+'</div></div>';
    const top3=mt.filter(t=>typeOf(t)==='expense').sort((a,b)=>b.amount-a.amount).slice(0,3);
    const bigCard='<div><div class="card-h"><h2>Biggest spends</h2></div><div class="rows">'+top3.map(txRow).join('')+'</div></div>';
    const elapsed=isCurrent()?new Date().getDate():dim,avg=spent/Math.max(1,elapsed);
    let paceLine='';
    if(isCurrent()&&elapsed<dim){const pr=avg*dim;paceLine='At this pace you will spend about <b>'+money(pr)+'</b> by month end'+(settings.budget?(pr>settings.budget?', <b style="color:var(--spend)">'+money(pr-settings.budget)+' over budget</b>.':', inside your budget.'):'.')}
    const paceCard='<div class="card"><div class="card-h"><h2>Your pace</h2></div><div class="pace"><div><span>Daily average</span><b class="num">'+money(avg)+'</b></div><div><span>Saved so far</span><b class="num" style="color:'+(inc-spent<0?'var(--spend)':'var(--gain)')+'">'+money(inc-spent)+'</b></div></div>'+(paceLine?'<p class="small" style="margin-top:12px">'+paceLine+'</p>':'')+'</div>';
    patterns=catCard+wdCard+dailyCard+mixCard+bigCard+paceCard;
  }
  return '<div class="stack ins"><div class="ins-head"><div class="ins-top"><span class="ins-k">Insights</span><div class="yrnav"><button data-act="yp" aria-label="Previous year">‹</button><span class="num">'+yr+'</span><button data-act="yn" aria-label="Next year">›</button></div></div>'+
    '<h2 class="ins-title">'+esc(mname)+(isCurrent()?', <em>so far</em>':'')+'</h2><div class="ins-big num" data-count="'+spent+'">'+money(spent)+'</div><div class="ins-sub">'+nEx+(nEx===1?' entry':' entries')+cmp+'</div></div>'+
    '<div class="yr" role="group" aria-label="Spending by month in '+yr+'">'+ybars+'</div>'+says+moveCard+'<div class="sec-t">Your patterns</div>'+patterns+'</div>';
}

function srow(ic,t,s,right,act,attrs){return '<button class="srow" data-act="'+act+'"'+(attrs||'')+'><span class="sic">'+ic+'</span><span class="stx"><b>'+t+'</b>'+(s?'<small>'+s+'</small>':'')+'</span><span class="sr">'+(right?'<em>'+right+'</em>':'')+'›</span></button>'}
function infoSheet(t,body){showSheet('<div style="display:grid;gap:14px">'+head(t)+body+'</div>')}
function vMore(){
  const catRow=c=>'<button class="lrow" data-act="catEdit" data-n="'+esc(c.n)+'" data-t="'+c.t+'"><span class="ic" style="--c:'+esc(c.c)+'">'+esc(c.e)+'</span><span><div class="t">'+esc(c.n)+'</div>'+(c.lim?'<div class="m">Limit '+money(c.lim)+' a month</div>':'')+'</span><span class="muted">✎</span></button>';
  const name=(settings.name||profName||'').trim(),pal=PALS[settings.pal]?settings.pal:'camel',P=PALS[pal];
  const th=[['system','System'],['light','Light'],['dark','Dark']];
  const rn=remList().filter(r=>r.on).length,nd=rn?rn+' on':'Off';
  const ct=[settings.email,settings.mobile].filter(Boolean);
  return '<div class="stack you">'+
   '<div class="prof"><span class="av">'+esc(initials(name)||'•')+'</span><div class="pn"><div class="pname">'+(esc(name)||'Add your name')+'</div>'+(ct.length?'<div class="pchip">'+esc(ct[0])+'</div>':'<div class="pchip muted">Stays on this phone</div>')+'</div><button class="pill-b" data-act="profEdit">Edit</button></div>'+
   (lockCfg.mode==='off'?'<div class="card acct"><div><b>Create your account</b><p class="muted small">Sign in with a password each time. Your data is encrypted on this phone.</p></div><button class="btn sm" data-act="obOpen">Create</button></div>':'')+
   installCard()+
   '<div class="sec-t">Your look</div><div class="look"><div class="lk-top"><span class="lk-av" style="background:'+P[3]+'">'+mascot(64,P[2])+'</span><div><div class="lk-n">'+esc(P[0])+'</div><div class="muted small">'+esc(P[1])+'</div></div></div><div class="pals" role="group" aria-label="Colour theme">'+Object.keys(PALS).map(k=>'<button class="pal" data-act="pal" data-v="'+k+'" aria-pressed="'+(k===pal)+'" aria-label="'+esc(PALS[k][0])+'" style="background:'+PALS[k][3]+'">'+mascot(40,PALS[k][2])+'</button>').join('')+'</div></div>'+
   '<div class="sec-t">Your money</div><div class="srows">'+
     srow('₹','Everyday currency',null,esc(settings.cur||'INR'),'curSheet')+
     srow('🔗','Payment handles','UPI IDs and other ways to get paid',(settings.handles||[]).length||'','handles')+
     srow('🎯','Monthly budget',null,settings.budget?money(settings.budget):'Set','budget')+
     srow('🏦','Accounts and cards',null,accs().length||'','nav',' data-v="accounts"')+
     srow('📅','Bills, EMIs and due dates','Calendar and alerts',billsList().length||'','bills')+'</div>'+
   '<div class="card"><div class="card-h"><h2>Expense categories</h2><button class="link" data-act="catNew" data-t="expense">Add</button></div>'+cats().filter(c=>c.t==='expense').map(catRow).join('')+'</div>'+
   '<div class="card"><div class="card-h"><h2>Income categories</h2><button class="link" data-act="catNew" data-t="income">Add</button></div>'+cats().filter(c=>c.t==='income').map(catRow).join('')+'</div>'+
   recCard()+
   '<div class="sec-t">Reminders</div><div class="srows">'+srow('🔔','Reminders','Daily, weekly, or the days you pick',nd,'nudge')+'</div>'+
   '<div class="sec-t">Your data</div><div class="srows">'+
     srow('⬇️','Download my spends','Excel-ready CSV file',null,'export')+
     srow('🗄️','Back up everything','Encrypted file you keep',null,'backup')+
     srow('♻️','Restore from backup',null,null,'restore')+
     srow('⬆️','Bring in a CSV','From a bank statement or another app',null,'importCsv')+
     (tx.some(t=>t.sample)?srow('🧹','Remove sample entries',null,null,'clearSample'):srow('🧪','Add sample entries','Explore the app with fake data',null,'sample'))+'</div>'+
   '<div class="sec-t">Lock and protect</div>'+securityCard()+
   '<div class="sec-t">How it looks</div><div class="card setgrp"><div class="seg" role="group" aria-label="Theme">'+th.map(t=>'<button data-act="theme" data-v="'+t[0]+'" aria-pressed="'+((settings.theme||'system')===t[0])+'">'+t[1]+'</button>').join('')+'</div></div>'+
   '<div class="sec-t">Help</div><div class="srows">'+
     srow('📖','How to use Spends','Step-by-step with examples',null,'nav',' data-v="guide"')+
     (FEEDBACK_EMAIL?'<a class="srow" href="mailto:'+esc(FEEDBACK_EMAIL)+'?subject=Spends%20feedback"><span class="sic">💬</span><span class="stx"><b>Send feedback</b></span><span class="sr">›</span></a>':'')+'</div>'+
   '<div class="sec-t">Boring bits</div><div class="srows">'+
     srow('🛡️','Privacy and your data',null,null,'infoPrivacy')+
     '<a class="srow" href="privacy.html" target="_blank" rel="noopener"><span class="sic">📄</span><span class="stx"><b>Privacy policy</b></span><span class="sr">›</span></a>'+
     srow('ℹ️','About Spends',null,null,'infoAbout')+
     srow('🧾','Open-source licences',null,null,'infoLic')+
     '<div class="srow ver"><span class="stx"><b>Version</b></span><span class="sr"><em>'+VERSION+' ('+BUILD+')</em></span></div></div>'+
   '<div class="sec-t">Leaving</div><div class="card setgrp"><p class="muted small">'+(lockCfg.mode==='pw'?'You are signed in on this phone. Signing out locks Spends until you sign in again.':'Spends keeps everything on this phone, so nothing sits on a server. Create an account above to sign in with a password.')+'</p><div class="acts" style="flex-wrap:wrap">'+(lockCfg.mode!=='off'?'<button class="btn sec sm" data-act="lockNow">'+(lockCfg.mode==='pw'?'Sign out':'Lock now')+'</button>':'')+'<button class="btn danger sm" data-act="eraseAll">Delete my data</button></div><p class="muted small">Delete my data erases every entry, account and setting from this phone for good. Back up first if you may want it back.</p></div>'+
   '</div>';
}
function openProfile(){
  showSheet('<form id="profform" novalidate><div style="display:grid;gap:16px">'+head('Your profile')+'<label class="fld"><span>Name (shown in the greeting)</span><input id="p-name" type="text" maxlength="24" autocomplete="given-name" value="'+esc(settings.name||profName||'')+'"></label><label class="fld"><span>Email (optional)</span><input id="p-mail" type="email" maxlength="80" autocomplete="email" value="'+esc(settings.email||'')+'"></label><label class="fld"><span>Mobile number (optional)</span><input id="p-mob" type="tel" maxlength="20" autocomplete="tel" value="'+esc(settings.mobile||'')+'"></label><p class="muted small">These stay on this phone. Spends has no sign-in and no server, so they are only shown here. Real sign-in would need a server, and Spends does not use one.</p><p id="p-err" class="err" role="alert" hidden></p><div class="acts"><button type="submit" class="btn">Save</button></div></div></form>');
}
function saveProfile(e){
  e.preventDefault();const fail=m=>{$('p-err').textContent=m;$('p-err').hidden=false};
  const n=$('p-name').value.trim().slice(0,24),m=$('p-mail').value.trim(),mo=$('p-mob').value.trim();
  if(m&&!/^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/.test(m))return fail('That email does not look right.');
  if(mo&&!/^\+?[0-9 ]{7,16}$/.test(mo))return fail('Use 7 to 16 digits, with an optional + at the start.');
  settings.name=n;settings.email=m;settings.mobile=mo;saveSettings();if(lockCfg.mode==='pw'){lockCfg.who={n:n,i:m?maskMail(m):mo?maskMob(mo):(lockCfg.who||{}).i||''};saveLock()}closeSheet();render();toast('Profile saved');
}
function openCur(){
  showSheet('<div style="display:grid;gap:12px">'+head('Everyday currency')+'<div class="srows">'+Object.keys(CURS).map(k=>'<button class="srow" data-act="setCur" data-v="'+k+'"><span class="sic">'+esc(CURS[k][0].trim())+'</span><span class="stx"><b>'+k+'</b></span><span class="sr">'+((settings.cur||'INR')===k?'✓':'')+'</span></button>').join('')+'</div><p class="muted small">This changes how amounts are shown. It does not convert amounts you already entered.</p></div>');
}
function openHandles(){
  const hs=settings.handles||[];
  showSheet('<form id="hform" novalidate><div style="display:grid;gap:14px">'+head('Payment handles')+'<p class="muted small">Keep your UPI ID and other handles here so you can copy them when someone asks.</p>'+(hs.length?'<div class="srows">'+hs.map(h=>'<div class="srow hrow"><span class="stx"><b>'+esc(h.l)+'</b><small>'+esc(h.v)+'</small></span><span class="sr"><button type="button" class="link" data-act="hCopy" data-id="'+esc(h.id)+'">Copy</button><button type="button" class="link" style="color:var(--spend)" data-act="hDel" data-id="'+esc(h.id)+'">Remove</button></span></div>').join('')+'</div>':'')+
   (hs.length<10?'<div class="two"><label class="fld"><span>Label</span><input id="h-l" type="text" maxlength="20" placeholder="UPI"></label><label class="fld"><span>Handle</span><input id="h-v" type="text" maxlength="60" placeholder="name@bank" autocapitalize="off"></label></div><p id="h-err" class="err" role="alert" hidden></p><div class="acts"><button type="submit" class="btn">Add handle</button></div>':'<p class="muted small">You have reached 10 handles.</p>')+'</div></form>');
}
function saveHandle(e){
  e.preventDefault();const l=$('h-l').value.trim(),v=$('h-v').value.trim();
  if(!l||!v){$('h-err').textContent='Add a label and a handle.';$('h-err').hidden=false;return}
  settings.handles=(settings.handles||[]).concat([{id:'h'+Date.now().toString(36),l:l.slice(0,20),v:v.slice(0,60)}]);saveSettings();openHandles();
}

/* ---------- sheet plumbing ---------- */
let opener=null,afterSheet=null;
function showSheet(html){if($('ov').hidden)opener=document.activeElement;$('sheet').innerHTML=html;$('ov').hidden=false;$('sheet').scrollTop=0}
function closeSheet(){offerPw='';$('ov').hidden=true;$('sheet').innerHTML='';afterSheet=null;if(opener&&opener.focus&&document.contains(opener))try{opener.focus()}catch(e){}}
function back(){const f=afterSheet;afterSheet=null;if(f)f();else closeSheet()}
/* step to the parent view when the open sheet is a sub-view (its top button is a back/done action), else close */
function stepBack(){const b=$('sheet').querySelector('.xbtn,.pdone'),a=b&&b.dataset.act;if(a&&a!=='close'&&a!=='x')b.click();else back()}
const head=(t,x)=>'<div class="sh-h"><h2>'+t+'</h2><button type="button" class="xbtn" data-act="'+(x||'close')+'" aria-label="Close">×</button></div>';
const swatches=(sel,id)=>'<div class="sw" id="'+id+'">'+COLORS.map(c=>'<button type="button" style="--c:'+c+'" data-c="'+c+'" aria-label="Colour '+c+'" aria-pressed="'+(c===sel)+'"></button>').join('')+'</div>';
function parseAmt(v){const parts=String(v).replace(/[₹,\s]/g,'').split('+');let s=0;for(const p of parts){if(!/^\d*\.?\d+$/.test(p))return NaN;s+=parseFloat(p)}return s}
let lastBy={},lastMethod='';try{lastBy=JSON.parse(localStorage.getItem('spends.lastBy')||'{}');lastMethod=localStorage.getItem('spends.lastMethod')||''}catch(e){}

/* ---------- entry sheet ---------- */
let E=null;
function defAcc(method){const m=METHODS.find(x=>x[0]===method)||METHODS[0],kind=m[2],list=accs().filter(a=>a.k===kind);if(!list.length)return '';return (list.find(a=>a.id===lastBy[kind])||list[0]).id}
function ensureCash(){let c=accs().find(a=>a.k==='cash');if(c)return c.id;c={id:'a-cash',n:'Cash',k:'cash',c:'#2a9d8f',ob:0};settings.accs=accs().map(a=>Object.assign({},a)).concat([c]);saveSettings();return c.id}
function newE(type){type=type||'expense';const ms=methodsFor(type);const method=ms.some(m=>m[0]===lastMethod)?lastMethod:ms[0][0];
  return {id:null,type:type,amount:'',cat:'',method:method,acc:type==='transfer'?((accs()[0]||{}).id||''):defAcc(method),to:'',date:isCurrent()?today():ym+'-01',note:'',split:1,err:'',old:null}}
function openEntry(id,type){
  if(id){const t=tx.find(x=>x.id===id);if(!t)return;E={id:t.id,type:typeOf(t),amount:String(t.total||t.amount),cat:t.cat||'',method:methodOf(t)||'UPI',acc:t.acc||t.from||'',to:t.to||'',date:t.date,note:t.note||'',split:t.split||1,err:'',old:t}}
  else E=newE(type);
  if(!E.cat&&E.type!=='transfer')E.cat=firstCat(E.type);
  if(E.type==='transfer'&&!E.to)E.to=(accs().find(a=>a.id!==E.acc)||{}).id||'';
  drawEntry(true);
}
const firstCat=ty=>(cats().find(c=>c.t===ty)||{}).n||'';
function syncE(){const g=i=>$(i)?$(i).value:null;if(g('e-amt')!==null)E.amount=g('e-amt');if(g('e-date')!==null)E.date=g('e-date');if(g('e-note')!==null)E.note=g('e-note');if(g('e-split')!==null)E.split=g('e-split');if(g('e-rep')!==null)E.rep=g('e-rep')}
function repeatField(){
  if(E.id)return E.old&&E.old.rec?'<p class="muted small">↻ Added by a repeating entry. Manage repeats under You.</p>':'';
  return '<label class="fld"><span>Repeat</span><select id="e-rep"><option value="">Does not repeat</option>'+['weekly','monthly','yearly'].map(f=>'<option value="'+f+'"'+((E.rep||'')===f?' selected':'')+'>'+FREQ[f]+'</option>').join('')+'</select></label>';
}
function chev(){return '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>'}
function dayLabel(d){const t0=today();return d===t0?'Today':d===dstr(dayAdd(parseD(t0),-1))?'Yesterday':d}
function etitle(){const ty=E.type;return E.id?'Edit <i>entry</i>':ty==='income'?'Add an <i>income</i>':ty==='transfer'?'Make a <i>transfer</i>':'Add an <i>expense</i>'}
function prow(sel,ic,txt,act,attrs){return '<button type="button" class="prow" data-act="'+act+'" '+(attrs||'')+' aria-pressed="'+sel+'"><span class="pi">'+ic+'</span><span class="pt">'+txt+'</span>'+(sel?'<span class="pc">✓</span>':'')+'</button>'}
function drawEntryPicker(){
  const k=E.picker,ty=E.type,t0=today(),y1=dstr(dayAdd(parseD(t0),-1));
  const hd=t=>'<div class="sh-h"><h2>'+t+'</h2><button type="button" class="link pdone" data-act="ePickDone">Done</button></div>';
  let b='';
  if(k==='method'){
    b=hd(ty==='income'?'Received <i>via</i>':'Paid <i>with</i>')+'<div class="plist">'+methodsFor(ty).map(x=>prow(x[0]===E.method,x[1],esc(x[0]),'pickMethod','data-m="'+esc(x[0])+'"')).join('')+'</div>';
  }else if(k==='acc'){
    const key=E.pkey==='to'?'to':'acc',isT=ty==='transfer',ml=isT?[]:methodsFor(ty),m=ml.find(x=>x[0]===E.method)||ml[0],kind=isT?'bank':m[2];
    const list=isT?accs():accs().filter(a=>a.k===kind);
    const ttl=isT?(key==='to'?'Send <i>to</i>':'Take <i>from</i>'):({bank:'Which <i>bank</i>?',card:'Which <i>card</i>?',wallet:'Which <i>wallet</i>?'}[kind]||'Which <i>account</i>?');
    const add={bank:'＋ Add bank',card:'＋ Add card',wallet:'＋ Add wallet'}[kind]||'＋ Add account';
    b=hd(ttl)+'<div class="plist">'+list.map(a=>prow(E[key]===a.id,(KINDS[a.k]||KINDS.other)[1],esc(a.n)+(a.last4?' ••'+esc(a.last4):''),'pickAcc','data-key="'+key+'" data-id="'+esc(a.id)+'"')).join('')+'<button type="button" class="prow add" data-act="accNewE" data-k="'+kind+'"><span class="pi">＋</span><span class="pt">'+add.slice(2)+'</span></button></div>';
  }else if(k==='date'){
    const other=E.date!==t0&&E.date!==y1,showDate=other||E.pickDate;
    b=hd('Which <i>day</i>?')+'<div class="plist">'+prow(E.date===t0,'☀️','Today','eDay','data-d="'+t0+'"')+prow(E.date===y1,'🌙','Yesterday','eDay','data-d="'+y1+'"')+prow(showDate,'📅','Pick a date','eMore')+'</div>'+(showDate?'<input id="e-date" class="noteline" type="date" value="'+esc(E.date)+'" aria-label="Date">':'');
  }else if(k==='cat'){
    const list=cats().filter(c=>c.t===ty);
    b=hd('Pick a <i>category</i>')+'<div class="cgrid" role="group" aria-label="Category">'+list.map(c=>'<button type="button" class="ct" data-act="pickCat" data-n="'+esc(c.n)+'" aria-pressed="'+(E.cat===c.n)+'"><span class="ic" style="--c:'+esc(c.c)+'">'+esc(c.e)+'</span><span>'+esc(c.n)+'</span></button>').join('')+'<button type="button" class="ct new" data-act="catNewE"><b>＋</b><span>New</span></button></div>';
  }else{
    b=hd('More <i>options</i>')+(ty==='expense'?'<label class="fld"><span>Split between</span><input id="e-split" type="number" min="1" max="50" step="1" inputmode="numeric" value="'+esc(E.split)+'"></label>':'')+repeatField()+(ty!=='expense'&&E.id?'':'');
  }
  showSheet('<form id="eform" novalidate><div class="ecol">'+b+'</div></form>');
}
function drawEntry(focus){
  if(E.picker)return drawEntryPicker();
  const ty=E.type,isT=ty==='transfer';
  const ml=!isT?methodsFor(ty):[],m=ml.find(x=>x[0]===E.method)||ml[0],kind=m?m[2]:'';
  const chip=(txt,k,key)=>'<button type="button" class="cchip" data-act="ePick" data-k="'+k+'"'+(key?' data-key="'+key+'"':'')+'><span>'+txt+'</span>'+chev()+'</button>';
  const frow=(l,c)=>'<div class="frow"><span>'+l+'</span>'+c+'</div>';
  let body='<div class="ehero t-'+ty+'"><div class="seg" role="group" aria-label="Entry type">'+[['expense','Expense'],['income','Income'],['transfer','Transfer']].map(x=>'<button type="button" data-act="etype" data-t="'+x[0]+'" aria-pressed="'+(ty===x[0])+'">'+x[1]+'</button>').join('')+'</div></div>'+
   '<div class="noterow"><input id="e-note" class="noteq" type="text" maxlength="80" autocomplete="off" enterkeyhint="done" placeholder="What was it for?" aria-label="What was it for" value="'+esc(E.note)+'">'+(!E.id?'<button type="button" class="micbtn" data-act="voice" aria-label="Add by voice"><span class="ring"></span>'+MIC+'</button>':'')+'</div>'+
   '<div class="bigamt"><span class="curchip">INR ₹</span><input id="e-amt" class="num" inputmode="decimal" enterkeyhint="next" autocomplete="off" placeholder="0" value="'+esc(E.amount)+'" aria-label="Amount in rupees"></div><p id="e-hint" class="muted small" hidden></p>';
  if(isT){
    const f=accs().find(a=>a.id===E.acc),t=accs().find(a=>a.id===E.to);
    if(accs().length<2)body+='<p class="muted small">Transfers need two accounts. <button type="button" class="link inl" data-act="accNewE" data-k="bank">Add an account</button></p>';
    else body+=frow('From',chip(f?esc(f.n):'Choose','acc','acc'))+frow('To',chip(t?esc(t.n):'Choose','acc','to'));
  }else{
    const a=accs().find(x=>x.id===E.acc);
    body+=frow(ty==='income'?'Received via':'Paid with',chip(m[1]+' '+esc(m[0]),'method'));
    if(kind!=='cash')body+=frow({bank:'Bank',card:'Card',wallet:'Wallet'}[kind]||'Account',chip(a?esc(a.n):'Choose','acc','acc'));
  }
  body+=frow('Date',chip(esc(dayLabel(E.date)),'date'));
  const co=!isT?cats().find(c=>c.n===E.cat&&c.t===ty):null;
  body+='<div class="frow last">'+(isT?'<span></span>':chip(co?esc(co.e)+' '+esc(co.n):'Category','cat'))+'<button type="button" class="link more" data-act="ePick" data-k="more">More options</button></div>'+
   '<p id="e-err" class="err" role="alert"'+(E.err?'':' hidden')+'>'+esc(E.err)+'</p>'+
   (isT?'<p class="muted small">Transfers move money between your accounts and are not counted as spending or income. Use one for credit card bill payments.</p>':'')+
   '<div class="acts">'+'<button type="submit" class="btn">'+(E.id?'Save changes':ty==='income'?'Add income':ty==='transfer'?'Add transfer':'Add expense')+'</button>'+(E.id?'<button type="button" class="btn sec" id="e-del" data-act="delEntry">Delete</button>':'<button type="submit" class="btn sec" id="e-more">Save and add another</button>')+'</div>';
  showSheet('<form id="eform" novalidate><div class="ecol">'+head(etitle())+body+'</div></form>');
  if(focus&&!E.amount)setTimeout(()=>{const x=$('e-amt');if(x)x.focus({preventScroll:true})},120);
  hint();
}
const AIC={pen:'<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="m13.5 6.5 4 4"/></svg>',hist:'<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/></svg>'};
function openAddMenu(){
  const o=(bg,ic,t,sub,act)=>'<button type="button" class="aopt" data-act="'+act+'"><span class="aic" style="background:'+bg+'">'+ic+'</span><span class="at"><b>'+t+'</b><small>'+sub+'</small></span></button>';
  showSheet('<div class="amenu">'+head('What are we <i>adding</i>?')+o('#e8d9b4',MIC,'Say it','Speak or type “250 lunch UPI”.','addVoice')+o('#eab98f',AIC.pen,'Add manually','Type the amount and pick a category.','addManual')+o('#c8d6b6',AIC.hist,'Repeat a recent one','Copy chai, petrol or rent in one tap.','addRecent')+'</div>');
}
function openRecent(){
  const seen=new Set(),list=[];
  tx.slice().sort((a,b)=>(b.created||0)-(a.created||0)).forEach(t=>{if(list.length>=8||typeOf(t)==='transfer')return;const k=[t.cat,t.note,t.total||t.amount,methodOf(t)].join('|');if(seen.has(k))return;seen.add(k);list.push(t)});
  const row=t=>{const c=cats().find(x=>x.n===t.cat)||{e:'•'};return '<button type="button" class="prow" data-act="recentPick" data-id="'+esc(t.id)+'"><span class="pi">'+esc(c.e)+'</span><span class="pt">'+esc(t.note||t.cat||'Entry')+'<small>'+esc(t.cat||'')+(methodOf(t)?' · '+esc(methodOf(t)):'')+'</small></span><span class="pc">'+money(t.total||t.amount)+'</span></button>'}
  showSheet('<div class="amenu">'+head('Repeat a <i>recent</i> one','addBack')+(list.length?'<div class="plist">'+list.map(row).join('')+'</div>':'<p class="muted">Nothing here yet. Your recent entries will show up for one-tap repeats.</p>')+'</div>');
}
function hint(){
  const h=$('e-hint');if(!h)return;
  const tot=parseAmt($('e-amt').value),n=Math.max(1,parseInt(($('e-split')||{}).value)||1);
  if(/\+/.test($('e-amt').value)&&tot>0&&!(E.type==='expense'&&n>1)){h.hidden=false;h.textContent='Adds up to '+money(tot)}else if(E.type==='expense'&&n>1&&tot>0){h.hidden=false;h.textContent='Your share is '+money(Math.round(tot/n*100)/100)+' of '+money(tot)+'. Only your share is counted.'}else h.hidden=true;
}
function submitEntry(e){
  e.preventDefault();syncE();
  const ty=E.type,total=parseAmt(E.amount);
  const fail=m=>{E.err=m;const x=$('e-err');x.textContent=m;x.hidden=false};
  if(!(total>0))return fail('Enter an amount greater than zero. You can add amounts like 120+45.');
  if(!/^\d{4}-\d{2}-\d{2}$/.test(E.date))return fail('Pick a date.');
  if(ty!=='transfer'&&E.method==='Cash'&&!E.acc)E.acc=ensureCash();
  let t;
  if(ty==='transfer'){
    if(!E.acc||!E.to||E.acc===E.to)return fail('Choose two different accounts.');
    t={id:E.id||newId(),type:'transfer',amount:total,total:total,split:1,from:E.acc,to:E.to,date:E.date,note:E.note.trim(),created:E.old?E.old.created:Date.now()};
  }else{
    const n=ty==='expense'?Math.min(50,Math.max(1,parseInt(E.split)||1)):1;
    if(!E.cat)return fail('Pick a category.');
    t={id:E.id||newId(),type:ty,amount:Math.round(total/n*100)/100,total:total,split:n,cat:E.cat,method:E.method,acc:E.acc||'',date:E.date,note:E.note.trim(),created:E.old?E.old.created:Date.now()};
    if(E.old&&E.old.mode&&!E.acc)t.mode=E.old.mode;
  }
  if(E.old&&E.old.sample)t.sample=true;
  if(!E.id&&E.rep){
    const anchor=+t.date.slice(8,10),rid='r'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);t.rec=rid;
    const r={id:rid,type:ty,amount:t.amount,total:t.total,split:t.split,note:t.note,freq:E.rep,anchor:anchor,next:addInterval(t.date,E.rep,anchor),active:true};
    if(ty==='transfer'){r.from=t.from;r.to=t.to}else{r.cat=t.cat;r.method=t.method;r.acc=t.acc}
    settings.rec=(settings.rec||[]).concat([r]);put(t);saveSettings();processRecurring();
  }else put(t);
  if(ty!=='transfer'){lastMethod=E.method;const kk=(METHODS.find(m=>m[0]===E.method)||METHODS[0])[2];if(E.acc)lastBy[kk]=E.acc;try{localStorage.setItem('spends.lastBy',JSON.stringify(lastBy));localStorage.setItem('spends.lastMethod',lastMethod)}catch(x){}}
  if(t.date.slice(0,7)!==ym)ym=t.date.slice(0,7);
  const was=!!E.id,more=!was&&e.submitter&&e.submitter.id==='e-more';
  if(more){const k=E;E=newE(ty);E.date=k.date;E.method=k.method;E.acc=k.acc;E.to=k.to;E.cat=ty==='transfer'?'':k.cat;render();drawEntry(true);toast('Saved. Add the next one.');return}
  closeSheet();render();toast(was?'Entry updated':'Entry saved');
}
const newId=()=>'t'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);

/* ---------- category editor ---------- */
let C=null;
function openCat(name,type,fromEntry){
  const ex=name?cats().find(c=>c.n===name&&c.t===type):null;
  C=ex?{old:ex.n,n:ex.n,e:ex.e,c:ex.c,t:ex.t,lim:ex.lim||0,err:''}:{old:null,n:'',e:EMOJI[0],c:COLORS[0],t:type,lim:0,err:''};
  if(fromEntry)afterSheet=()=>drawEntry(false);else afterSheet=null;
  drawCat();
}
function drawCat(){
  const protectedC=C.old&&(C.old==='Other'||C.old==='Other income');
  showSheet('<form id="cform" novalidate><div style="display:grid;gap:16px">'+head(C.old?'Edit category':'New '+C.t+' category','back')+
   '<div style="display:flex;justify-content:center"><span class="ic" id="c-prev" style="--c:'+esc(C.c)+';width:64px;height:64px;font-size:30px">'+esc(C.e)+'</span></div>'+
   '<label class="fld"><span>Name</span><input id="c-name" type="text" maxlength="24" autocomplete="off" value="'+esc(C.n)+'" placeholder="Eating out, Pets, Gym..."></label>'+
   '<div class="fld"><span>Icon</span><div class="egrid">'+EMOJI.map(m=>'<button type="button" data-act="cEmoji" data-v="'+m+'" aria-pressed="'+(C.e===m)+'">'+m+'</button>').join('')+'</div></div>'+
   '<div class="fld"><span>Colour</span>'+swatches(C.c,'c-sw')+'</div>'+
   (C.t==='expense'?'<label class="fld"><span>Monthly limit for this category (₹, optional)</span><input id="c-lim" inputmode="decimal" autocomplete="off" value="'+(C.lim||'')+'" placeholder="No limit"></label>':'')+
   '<p id="c-err" class="err" role="alert"'+(C.err?'':' hidden')+'>'+esc(C.err)+'</p>'+
   '<div class="acts">'+(C.old&&!protectedC?'<button type="button" class="btn danger" data-act="cDel">Delete</button>':'')+'<button type="submit" class="btn">Save</button></div></div></form>');
}
function syncC(){if($('c-name'))C.n=$('c-name').value;if($('c-lim'))C.lim=$('c-lim').value}
function saveCat(e){
  e.preventDefault();syncC();
  const n=C.n.trim();const fail=m=>{C.err=m;$('c-err').textContent=m;$('c-err').hidden=false};
  if(!n)return fail('Give the category a name.');
  if(cats().some(c=>c.t===C.t&&c.n.toLowerCase()===n.toLowerCase()&&c.n!==C.old))return fail('You already have a category with this name.');
  const lim=C.t==='expense'&&String(C.lim).trim()!==''?parseAmt(C.lim):0;
  if(isNaN(lim)||lim<0)return fail('Enter the limit as a number, or leave it empty.');
  const list=cats().map(c=>Object.assign({},c));
  const obj={n:n,e:C.e,c:C.c,t:C.t,lim:lim};
  if(C.old){const i=list.findIndex(c=>c.n===C.old&&c.t===C.t);list[i]=obj;
    if(C.old!==n){tx.forEach(t=>{if(t.cat===C.old&&typeOf(t)===C.t){t.cat=n;put(t)}});if(E&&E.cat===C.old)E.cat=n}}
  else{list.push(obj);if(E&&E.type===C.t)E.cat=n}
  settings.cats=list;saveSettings();
  const f=afterSheet;afterSheet=null;if(f)f();else closeSheet();render();toast('Category saved');
}
let armed='';
function arm(key,btn,label){if(armed!==key){armed=key;const o=btn.textContent;btn.textContent='Tap again to confirm';setTimeout(()=>{armed='';if(btn.isConnected)btn.textContent=o},3000);return false}armed='';return true}

/* ---------- account editor ---------- */
let A=null;
function openAcc(id,kind,fromEntry){
  const ex=id?accById(id):null;
  if(ex){const bn=ex.bank||(ex.k==='bank'?ex.n:'');const pre=BANKS.some(x=>x[0]===bn);
    A={id:ex.id,k:ex.k,bank:bn?(pre?bn:'__other'):'',bankOther:bn&&!pre?bn:'',card:ex.card||'',last4:ex.last4||'',sd:ex.sd?String(ex.sd):'',dd:ex.dd?String(ex.dd):'',lim:ex.lim?String(ex.lim):'',wn:ex.k==='wallet'?ex.n:'',c:ex.c,ob:ex.k==='card'?String(-(ex.ob||0)||''):String(ex.ob||''),err:'',fromEntry:false};afterSheet=null}
  else{A={id:null,k:kind||'bank',bank:'',bankOther:'',card:'',last4:'',sd:'',dd:'',lim:'',wn:'',c:COLORS[6],ob:'',err:'',fromEntry:!!fromEntry};afterSheet=fromEntry?()=>drawEntry(false):null}
  drawAcc();
}
function syncA(){const g=i=>$(i)?$(i).value:null;let v;if((v=g('a-bo'))!==null)A.bankOther=v;if((v=g('a-card'))!==null)A.card=v;if((v=g('a-l4'))!==null)A.last4=v;if((v=g('a-wn'))!==null)A.wn=v;if((v=g('a-ob'))!==null)A.ob=v;if((v=g('a-sd'))!==null)A.sd=v;if((v=g('a-dd'))!==null)A.dd=v;if((v=g('a-lim'))!==null)A.lim=v}
function drawAcc(){
  const k=A.k;
  let f='<div class="fld"><span>Type</span><div class="chips" style="flex-wrap:wrap">'+PICK_KINDS.map(x=>'<button type="button" class="chip" data-act="aKind" data-k="'+x+'" aria-pressed="'+(k===x)+'">'+KINDS[x][1]+' '+KINDS[x][0]+'</button>').join('')+'</div></div>';
  if(k==='bank'||k==='card'){
    f+='<div class="fld"><span>Bank</span><div class="chips" style="flex-wrap:wrap">'+BANKS.map(x=>'<button type="button" class="chip" data-act="aBank" data-b="'+esc(x[0])+'" aria-pressed="'+(A.bank===x[0])+'">'+esc(x[0])+'</button>').join('')+'<button type="button" class="chip" data-act="aBank" data-b="__other" aria-pressed="'+(A.bank==='__other')+'">Other</button></div></div>';
    if(A.bank==='__other')f+='<label class="fld"><span>Bank name</span><input id="a-bo" type="text" maxlength="28" autocomplete="off" value="'+esc(A.bankOther)+'" placeholder="Bank name"></label>';
  }
  if(k==='card')f+='<label class="fld"><span>Card name</span><input id="a-card" type="text" maxlength="28" autocomplete="off" value="'+esc(A.card)+'" placeholder="Regalia, Millennia, Amazon Pay..."></label>';
  if(k==='bank'||k==='card')f+='<label class="fld"><span>Last 4 digits (optional)</span><input id="a-l4" inputmode="numeric" maxlength="4" autocomplete="off" value="'+esc(A.last4)+'" placeholder="1234"></label>';
  if(k==='card')f+='<div class="fld"><span>Billing cycle (for due reminders)</span><div class="two"><label><small>Statement day</small><input id="a-sd" inputmode="numeric" maxlength="2" autocomplete="off" value="'+esc(A.sd)+'" placeholder="e.g. 5"></label><label><small>Due day</small><input id="a-dd" inputmode="numeric" maxlength="2" autocomplete="off" value="'+esc(A.dd)+'" placeholder="e.g. 25"></label></div></div><label class="fld"><span>Credit limit (optional)</span><input id="a-lim" inputmode="decimal" autocomplete="off" value="'+esc(A.lim)+'" placeholder="0"></label>';
  if(k==='wallet')f+='<label class="fld"><span>Wallet name</span><input id="a-wn" type="text" maxlength="28" autocomplete="off" value="'+esc(A.wn)+'" placeholder="Paytm, PhonePe wallet, Amazon Pay..."></label>';
  const bal=k==='card'?'Amount you owe right now (₹)':k==='cash'?'Cash in hand right now (₹)':'Balance right now (₹)';
  f+='<div class="fld"><span>Colour</span>'+swatches(A.c,'a-sw')+'</div><label class="fld"><span>'+bal+'</span><input id="a-ob" inputmode="decimal" autocomplete="off" value="'+esc(A.ob)+'" placeholder="0"></label><p class="muted small">Balances update as you add entries. This is the starting point they count from.</p>';
  showSheet('<form id="aform" novalidate><div style="display:grid;gap:16px">'+head(A.id?'Edit account':'New account',afterSheet?'back':'close')+f+'<p id="a-err" class="err" role="alert"'+(A.err?'':' hidden')+'>'+esc(A.err)+'</p><div class="acts">'+(A.id?'<button type="button" class="btn danger" data-act="aDel">Delete</button>':'')+'<button type="submit" class="btn">Save</button></div></div></form>');
}
function saveAcc(e){
  e.preventDefault();syncA();
  const fail=m=>{A.err=m;$('a-err').textContent=m;$('a-err').hidden=false};
  const k=A.k,bankName=A.bank==='__other'?A.bankOther.trim():A.bank;
  let n='';
  if(k==='cash')n='Cash';
  else if(k==='wallet'){n=A.wn.trim();if(!n)return fail('Enter the wallet name.')}
  else{
    if(!bankName)return fail('Pick the bank, or choose Other and type its name.');
    if(k==='bank')n=bankName;
    else{if(!A.card.trim())return fail('Enter the card name, like Regalia or Millennia.');n=bankName+' '+A.card.trim()}
  }
  const l4=A.last4.trim();if(l4&&!/^\d{4}$/.test(l4))return fail('Last 4 digits must be exactly 4 numbers, or leave it empty.');
  let ob=0;const raw=String(A.ob).trim();
  if(raw!==''){const neg=raw[0]==='-';ob=parseAmt(neg?raw.slice(1):raw);if(isNaN(ob))return fail('Enter the balance as a number.');if(neg)ob=-ob}
  if(k==='card')ob=-Math.abs(ob);
  let sd=0,dd=0,lim=0;
  if(k==='card'){const a1=String(A.sd).trim(),a2=String(A.dd).trim();
    if(a1||a2){sd=+a1;dd=+a2;if(!Number.isInteger(sd)||!Number.isInteger(dd)||sd<1||sd>31||dd<1||dd>31)return fail('Statement day and due day must both be numbers from 1 to 31, or leave both empty.')}
    const l=String(A.lim).trim();if(l){lim=parseAmt(l);if(isNaN(lim)||lim<0)return fail('Enter the credit limit as a number.')}}
  const list=accs().map(x=>Object.assign({},x));
  if(list.some(x=>x.id!==A.id&&x.n.toLowerCase()===n.toLowerCase()))return fail('You already have "'+n+'". Edit that one, or change the card name to tell them apart.');
  const obj={id:A.id||'a'+Date.now().toString(36),n:n,k:k,c:A.c,ob:ob,bank:(k==='bank'||k==='card')?bankName:'',card:k==='card'?A.card.trim():'',last4:l4,sd:sd,dd:dd,lim:lim};
  if(A.id){const i=list.findIndex(x=>x.id===A.id);if(list[i]&&list[i].sample)obj.sample=true;list[i]=obj}else list.push(obj);
  settings.accs=list;saveSettings();
  if(A.fromEntry&&E){if(E.type==='transfer'){if(!E.acc)E.acc=obj.id;else E.to=obj.id}else E.acc=obj.id;const f=afterSheet;afterSheet=null;render();if(f)f();toast('Account saved');return}
  closeSheet();render();toast('Account saved');
}

/* ---------- budget sheet ---------- */
function openBudget(){
  showSheet('<form id="bform" novalidate><div style="display:grid;gap:16px">'+head('Monthly budget')+'<label class="fld"><span>Spending limit per month (₹)</span><input id="b-amt" inputmode="decimal" autocomplete="off" value="'+(settings.budget||'')+'" placeholder="0" style="font-size:24px;font-family:var(--display);font-weight:700"></label><p class="muted small">Applies to every month. Leave it empty to remove the limit.</p><p id="b-err" class="err" role="alert" hidden>Enter a number.</p><div class="acts"><button type="submit" class="btn">Save budget</button></div></div></form>');
  setTimeout(()=>$('b-amt').focus(),30);
}

/* ---------- card cycles, bills and EMIs, smart alerts ---------- */
const dInM=(y,m)=>new Date(y,m+1,0).getDate();
const mkD=(y,m,d)=>dstr(new Date(y,m,Math.min(d,dInM(y,m))));
const dayDiff=(a,b)=>Math.round((parseD(b)-parseD(a))/864e5);
const whenTxt=n=>n<0?(-n)+(n===-1?' day':' days')+' overdue':n===0?'today':n===1?'tomorrow':'in '+n+' days';
const shortD=s=>parseD(s).toLocaleDateString('en-IN',{day:'numeric',month:'short'});
const ymAdd=(s,n)=>{const p=s.split('-').map(Number),d=new Date(p[0],p[1]-1+n,1);return d.getFullYear()+'-'+pad(d.getMonth()+1)};
const BILLKIND={bill:['Bill','🧾'],emi:['EMI','🏷️'],sub:['Subscription','🔁']};
const billsList=()=>settings.bills||[];
const alertsOn=()=>settings.alerts!==false;
function dueFor(st,a){const sp=parseD(st);return a.dd>a.sd?mkD(sp.getFullYear(),sp.getMonth(),a.dd):mkD(sp.getFullYear(),sp.getMonth()+1,a.dd)}
function cardCycle(a,ref){
  if(!a||a.k!=='card'||!a.sd||!a.dd)return null;
  ref=ref||today();const r=parseD(ref);
  let st=mkD(r.getFullYear(),r.getMonth(),a.sd);if(st>ref)st=mkD(r.getFullYear(),r.getMonth()-1,a.sd);
  const sp=parseD(st),nx=mkD(sp.getFullYear(),sp.getMonth()+1,a.sd),pv=mkD(sp.getFullYear(),sp.getMonth()-1,a.sd);
  const spent=(f,t)=>tx.filter(x=>typeOf(x)==='expense'&&x.acc===a.id&&x.date>f&&x.date<=t).reduce((s,x)=>s+(x.total||x.amount),0);
  const paid=tx.filter(x=>typeOf(x)==='transfer'&&x.to===a.id&&x.date>st).reduce((s,x)=>s+x.amount,0);
  const billed=spent(pv,st),cur=spent(st,nx),due=Math.max(0,billed-paid),dueDate=dueFor(st,a),nextDue=dueFor(nx,a);
  const owed=Math.max(0,-(balances()[a.id]||0));
  return {a:a,st:st,nx:nx,billed:billed,paid:paid,due:due,cur:cur,dueDate:dueDate,dueIn:dayDiff(ref,dueDate),nextDue:nextDue,closesIn:dayDiff(ref,nx),owed:owed,lim:a.lim||0,util:a.lim?owed/a.lim:0};
}
const cardCycles=()=>accs().map(a=>cardCycle(a)).filter(Boolean);
function billMonthItem(b,m){
  if(m<(b.from||'0000-00')||(b.last&&m>b.last))return null;
  const p=m.split('-').map(Number);
  return {key:'b:'+b.id+':'+m,date:mkD(p[0],p[1]-1,b.day),kind:b.kind,name:b.n,amt:b.amt,paid:!!(b.paid&&b.paid[m]),bill:b,ym:m};
}
function dues(from,to){
  const out=[],fy=from.slice(0,7),ty=to.slice(0,7);
  billsList().forEach(b=>{for(let m=fy;m<=ty;m=ymAdd(m,1)){const it=billMonthItem(b,m);if(it&&it.date>=from&&it.date<=to)out.push(it)}});
  cardCycles().forEach(c=>{
    const n=c.a.n,ft=(d,amt,paid,est)=>{if(d>=from&&d<=to)out.push({key:'c:'+c.a.id+':'+d,date:d,kind:'card',name:n+' bill',amt:amt,paid:paid,est:est,card:c})};
    ft(c.dueDate,c.due>0?c.due:c.billed,c.billed>0&&c.due===0,false);ft(c.nextDue,c.cur,false,true);
  });
  (settings.rec||[]).forEach(r=>{
    if(!r.active||r.type==='income')return;let d=r.next,n=0;
    while(d<=to&&n<40){if(d>=from)out.push({key:'r:'+r.id+':'+d,date:d,kind:'rec',name:r.note||r.cat||'Recurring',amt:r.amount,paid:false,auto:true});d=addInterval(d,r.freq,r.anchor);n++}
  });
  return out.sort((x,y)=>x.date.localeCompare(y.date)||x.name.localeCompare(y.name));
}
const openDues=()=>{const t=today();return dues(dstr(dayAdd(parseD(t),-45)),dstr(dayAdd(parseD(t),60))).filter(d=>!d.paid&&!(d.auto&&d.date<=t)&&!(d.est&&d.amt<=0))};
const sumDay=(a,t)=>a.reduce((s,x)=>s+(x.amount||0),0);
function nudges(){
  const L=[],td=today(),mo=td.slice(0,7),dn=+td.slice(8,10),dim=dInM(+mo.slice(0,4),+mo.slice(5,7)-1);
  openDues().forEach(d=>{
    if(d.auto||d.est)return;const n=dayDiff(td,d.date);if(n>3)return;
    const nm=d.kind==='card'?d.name:d.name+(d.kind==='emi'&&!/emi/i.test(d.name)?' EMI':'');
    L.push({k:d.key+':'+(n<0?'o':n),p:n<0?1:2,i:n<0?'⚠️':'🔔',t:nm+' of '+money(d.amt)+' is due '+whenTxt(n)+'.',go:d.kind==='card'?'pay':'bills',id:d.card?d.card.a.id:'',amt:d.amt,note:n<0?'Pay it soon to avoid late fees.':''});
  });
  cardCycles().forEach(c=>{
    if(c.closesIn>=0&&c.closesIn<=2&&c.cur>0)L.push({k:'cl:'+c.a.id+':'+c.nx,p:3,i:'💳',t:c.a.n+' statement closes '+whenTxt(c.closesIn)+'. '+money(c.cur)+' billed so far.',go:'acc',note:'Big purchases made after the statement date get the longest time to pay.'});
    if(c.lim&&c.util>=.7)L.push({k:'ut:'+c.a.id+':'+mo,p:3,i:'📈',t:c.a.n+' is '+Math.round(c.util*100)+'% of its limit.',go:'acc',note:'Staying under about 30% looks better on your credit score.'});
  });
  const spent=sumBy(inMonth(mo),'expense'),bud=settings.budget||0;
  if(bud>0){
    if(spent>=bud)L.push({k:'bo:'+mo,p:1,i:'🚨',t:'You are over this month\'s budget by '+money(spent-bud)+'.',go:'ins'});
    else if(spent>=bud*.8)L.push({k:'b8:'+mo,p:2,i:'🎯',t:'You have used '+Math.round(spent/bud*100)+'% of your budget with '+(dim-dn)+' days left.',go:'ins'});
    else if(dn>=5){const proj=spent/dn*dim;if(proj>bud*1.1)L.push({k:'bp:'+mo,p:3,i:'📊',t:'At this pace you will spend about '+money(Math.round(proj/100)*100)+' this month, over your '+money(bud)+' budget.',go:'ins'})}
  }
  const mt=inMonth(mo).filter(t=>typeOf(t)==='expense'),by={};mt.forEach(t=>{by[t.cat]=(by[t.cat]||0)+t.amount});
  const prevs=[1,2,3].map(i=>inMonth(ymAdd(mo,-i)).filter(t=>typeOf(t)==='expense'));
  cats().filter(c=>c.t==='expense').forEach(c=>{
    const s=by[c.n]||0;
    if(c.lim>0&&s>=c.lim)L.push({k:'cl2:'+c.n+':'+mo,p:2,i:c.e,t:c.n+' is over its '+money(c.lim)+' limit ('+money(s)+').',go:'ins'});
    else if(c.lim>0&&s>=c.lim*.8)L.push({k:'cl8:'+c.n+':'+mo,p:3,i:c.e,t:c.n+' has used '+Math.round(s/c.lim*100)+'% of its limit.',go:'ins'});
    else{
      const hist=prevs.map(p=>p.filter(t=>t.cat===c.n).reduce((q,t)=>q+t.amount,0)),have=prevs.filter(p=>p.length).length;
      if(have>=2){const avg=hist.reduce((q,x)=>q+x,0)/have;if(avg>=1000&&s>avg*1.25&&s-avg>=500)L.push({k:'av:'+c.n+':'+mo,p:4,i:c.e,t:c.n+' is already '+money(s)+' this month, above your usual '+money(Math.round(avg))+'.',go:'ins'})}
    }
  });
  const seen={};tx.filter(t=>typeOf(t)==='expense'&&t.date>=dstr(dayAdd(parseD(td),-1))&&!t.rec).forEach(t=>{const k=[t.date,t.note,t.amount,t.acc].join('|');if(seen[k]&&t.note)L.push({k:'dup:'+t.id,p:3,i:'👯',t:'Looks like "'+t.note+'" for '+money(t.amount)+' was added twice.',go:'act'});seen[k]=1});
  return L.sort((a,b)=>a.p-b.p);
}
function ndGone(){let m={};try{m=JSON.parse(localStorage.getItem('spends.nd')||'{}')}catch(e){}return m}
const liveNudges=()=>{const gone=ndGone(),td=today();return nudges().filter(n=>gone[n.k]!==td)};
function nudgeCard(){
  const L=liveNudges().slice(0,3);
  if(!L.length)return '';
  return '<div class="nudges" role="region" aria-label="Heads up">'+L.map(n=>'<div class="nd p'+n.p+'"><span class="ndi" aria-hidden="true">'+n.i+'</span><div class="ndt"><p>'+esc(n.t)+'</p>'+(n.note?'<small>'+esc(n.note)+'</small>':'')+'<div class="nda"><button type="button" class="link" data-act="ndGo" data-go="'+n.go+'" data-id="'+esc(n.id||'')+'" data-amt="'+(n.amt||0)+'">'+({pay:'Pay now',bills:'Open bills',acc:'See cards',ins:'See insights',act:'Review'}[n.go]||'Open')+'</button></div></div><button type="button" class="ndx" data-act="ndX" data-k="'+esc(n.k)+'" aria-label="Dismiss">×</button></div>').join('')+'</div>';
}
function alertPill(){
  const L=liveNudges(),u=L.filter(n=>n.p<=2).length;if(!L.length)return '';
  return '<button type="button" class="hal'+(u?' hot':'')+'" data-act="alScroll">🔔 '+(u?u+' need'+(u===1?'s':'')+' attention':L.length+' tip'+(L.length===1?'':'s'))+'</button>';
}
function dueCard(){
  const L=openDues().slice(0,3);
  if(!L.length&&!billsList().length&&!cardCycles().length)return '<button type="button" class="card duec empty" data-act="bills"><span class="dci">📅</span><span><b>Track bills, EMIs and card due dates</b><small>Get a heads-up before they are due</small></span></button>';
  if(!L.length)return '<div class="card duec"><div class="card-h"><h2>Coming up</h2><button class="link" data-act="bills">Calendar</button></div><p class="muted small">Nothing due soon.</p></div>';
  return '<div class="card duec"><div class="card-h"><h2>Coming up</h2><button class="link" data-act="bills">Calendar</button></div>'+L.map(duRow).join('')+'</div>';
}
function duRow(d){
  const n=dayDiff(today(),d.date),k=d.kind==='card'?['Card','💳']:d.kind==='rec'?['Auto','🔄']:BILLKIND[d.kind]||BILLKIND.bill;
  return '<div class="dur'+(n<0&&!d.paid?' late':'')+'"><span class="dui">'+k[1]+'</span><span class="dut"><b>'+esc(d.name)+'</b><small>'+shortD(d.date)+' · '+(d.paid?'Paid':d.auto?'Auto-added '+whenTxt(n):whenTxt(n))+(d.est?' · estimate':'')+'</small></span><span class="dua num">'+(d.amt>0?money(d.amt):'')+'</span></div>';
}
/* cards on the Accounts screen */
function cycleCards(){
  const cs=accs().filter(a=>a.k==='card');if(!cs.length)return '';
  return '<div class="card"><div class="card-h"><h2>Card cycles</h2></div>'+cs.map(a=>{
    const c=cardCycle(a);
    if(!c)return '<div class="cyc"><b>'+esc(a.n)+'</b><p class="muted small">Add the statement day and due day to see this card\'s billing cycle and get due reminders.</p><button class="btn sec sm" data-act="accEdit" data-id="'+esc(a.id)+'">Set dates</button></div>';
    const span=Math.max(1,dayDiff(c.st,c.nx)),done=Math.min(span,dayDiff(c.st,today())),dc=c.dueIn<0&&c.due>0;
    return '<div class="cyc"><div class="cyh"><b>'+esc(a.n)+'</b><button class="link" data-act="accEdit" data-id="'+esc(a.id)+'">Edit</button></div>'+
     '<div class="cyk">This cycle</div><div class="cyv num">'+money(c.cur)+'</div><div class="pbar" aria-hidden="true"><i style="width:'+Math.round(done/span*100)+'%"></i></div>'+
     '<p class="muted small">Statement on '+shortD(c.nx)+' ('+whenTxt(c.closesIn)+'). Next bill due '+shortD(c.nextDue)+'.</p>'+
     (c.billed>0||c.paid>0?'<div class="cyl"><span>Last statement</span><b class="num">'+money(c.billed)+'</b></div><div class="cyl"><span>Paid since</span><b class="num">'+money(c.paid)+'</b></div><div class="cyl'+(dc?' late':'')+'"><span>'+(c.due>0?'Still to pay by '+shortD(c.dueDate)+' ('+whenTxt(c.dueIn)+')':'Last bill')+'</span><b class="num">'+(c.due>0?money(c.due):'All paid ✓')+'</b></div>':'')+
     (c.due>0?'<button class="btn sm" data-act="payCard" data-id="'+esc(a.id)+'" data-amt="'+c.due+'">Pay '+money(c.due)+'</button>':'')+
     (c.lim?'<div class="cyl"><span>Limit used</span><b class="num">'+Math.round(c.util*100)+'% of '+money(c.lim)+'</b></div><div class="pbar'+(c.util>=.7?' hot':'')+'" aria-hidden="true"><i style="width:'+Math.min(100,Math.round(c.util*100))+'%"></i></div>':'')+'</div>';
  }).join('')+'<p class="muted small" style="margin-top:8px">Spend is counted from entries paid with the card. Pay the bill with a transfer to the card so it shows as paid.</p></div>';
}
function payCard(id,amt){
  openEntry(null,'transfer');E.to=id;E.amount=String(Math.round(amt*100)/100);if(E.acc===id)E.acc=(accs().find(a=>a.id!==id&&a.k!=='card')||{}).id||'';drawEntry(false);
}
/* bills sheet */
let BM='',BD='',BF=null;
function openBills(){
  const td=today();if(!BM)BM=td.slice(0,7);
  const p=BM.split('-').map(Number),first=new Date(p[0],p[1]-1,1),lead=(first.getDay()+6)%7,n=dInM(p[0],p[1]-1);
  const from=BM+'-01',to=BM+'-'+pad(n),items=dues(from,to).filter(d=>!(d.est&&d.amt<=0));
  const by={};items.forEach(d=>{(by[d.date]=by[d.date]||[]).push(d)});
  let g='<div class="bcal" role="grid">'+['M','T','W','T','F','S','S'].map(x=>'<span class="bwd">'+x+'</span>').join('');
  for(let i=0;i<lead;i++)g+='<span></span>';
  for(let d=1;d<=n;d++){const ds=BM+'-'+pad(d),it=by[ds]||[];
    g+='<button type="button" class="bday'+(ds===td?' today':'')+(ds===BD?' sel':'')+'" data-act="billDay" data-d="'+ds+'" aria-label="'+d+(it.length?', '+it.length+' due':'')+'">'+d+(it.length?'<i class="dots">'+it.slice(0,3).map(x=>'<u class="'+(x.paid?'ok':x.date<td?'late':x.kind==='card'?'crd':x.kind)+'"></u>').join('')+'</i>':'')+'</button>'}
  g+='</div>';
  const list=BD?items.filter(d=>d.date===BD):items,pm=('Notification' in window)?Notification.permission:'none';
  const row=d=>{const nn=dayDiff(td,d.date),act=d.paid||d.auto?'':d.kind==='card'?'<button type="button" class="btn sm sec" data-act="payCard" data-id="'+esc(d.card.a.id)+'" data-amt="'+d.card.due+'"'+(d.card.due>0&&!d.est?'':' hidden')+'>Pay</button>':'<button type="button" class="btn sm sec" data-act="billPaid" data-id="'+esc(d.bill.id)+'" data-m="'+d.ym+'">Paid</button>';
    return '<div class="dur'+(nn<0&&!d.paid&&!d.auto?' late':'')+'">'+(d.bill?'<button type="button" class="dutb" data-act="billEdit" data-id="'+esc(d.bill.id)+'">':'<div class="dutb">')+duInner(d)+(d.bill?'</button>':'</div>')+act+'</div>'};
  const tot=items.filter(d=>!d.auto&&!d.paid).reduce((s,d)=>s+(d.amt||0),0);
  showSheet('<div class="bills">'+head('Bills <i>and dues</i>')+
   '<div class="mnav sm"><button type="button" data-act="billMo" data-n="-1" aria-label="Previous month">‹</button><span class="mlab">'+first.toLocaleDateString('en-IN',{month:'long',year:'numeric'})+'</span><button type="button" data-act="billMo" data-n="1" aria-label="Next month">›</button></div>'+g+
   '<div class="legend"><span><u class="bill"></u>Bill</span><span><u class="emi"></u>EMI</span><span><u class="crd"></u>Card</span><span><u class="late"></u>Overdue</span><span><u class="ok"></u>Paid</span></div>'+
   '<div class="card-h" style="margin-top:6px"><h2>'+(BD?shortD(BD):'This month')+'</h2><span class="muted small">'+(tot>0?money(tot)+' to pay':'')+'</span></div>'+
   (list.length?'<div class="dulist">'+list.map(row).join('')+'</div>':'<p class="muted small">'+(BD?'Nothing due on this day.':'Nothing due this month. Add a bill, EMI or card dates to see them here.')+'</p>')+
   '<div class="acts"><button type="button" class="btn" data-act="billNew">Add bill or EMI</button></div>'+
   '<div class="alrow"><label class="alt"><input type="checkbox" id="al-on" data-act="alToggle"'+(alertsOn()?' checked':'')+'> Smart alerts and due reminders</label>'+(alertsOn()&&pm==='default'?'<button type="button" class="btn sm sec" data-act="billPerm">Allow notifications</button>':alertsOn()&&pm==='denied'?'<small class="muted">Notifications are blocked in your browser settings.</small>':'')+'</div></div>');
}
function duInner(d){const nn=dayDiff(today(),d.date),k=d.kind==='card'?['Card','💳']:d.kind==='rec'?['Auto','🔄']:BILLKIND[d.kind]||BILLKIND.bill;
  return '<span class="dui">'+k[1]+'</span><span class="dut"><b>'+esc(d.name)+'</b><small>'+shortD(d.date)+' · '+(d.paid?'Paid':d.auto?'Added automatically':whenTxt(nn))+(d.est?' · estimate':'')+'</small></span><span class="dua num">'+(d.amt>0?money(d.amt):'')+'</span>'}
function newBF(){return {id:null,kind:'bill',n:'',amt:'',day:String(+today().slice(8,10)),cat:(cats().find(c=>c.n==='Bills')||cats().find(c=>c.n==='Other')||{n:''}).n,acc:'',left:'',err:''}}
function openBillForm(id){
  const b=id&&billsList().find(x=>x.id===id);
  if(b){const m=today().slice(0,7);BF={id:b.id,kind:b.kind,n:b.n,amt:String(b.amt),day:String(b.day),cat:b.cat||'',acc:b.acc||'',left:b.last?String(Math.max(0,((+b.last.slice(0,4))-(+m.slice(0,4)))*12+(+b.last.slice(5,7))-(+m.slice(5,7))+1)):'',err:''}}
  else BF=newBF();
  drawBillForm();
}
function syncBF(){const g=i=>$(i)?$(i).value:null;let v;if((v=g('bf-n'))!==null)BF.n=v;if((v=g('bf-amt'))!==null)BF.amt=v;if((v=g('bf-day'))!==null)BF.day=v;if((v=g('bf-cat'))!==null)BF.cat=v;if((v=g('bf-acc'))!==null)BF.acc=v;if((v=g('bf-left'))!==null)BF.left=v}
function drawBillForm(){
  const f=BF;
  showSheet('<form id="billform" novalidate><div style="display:grid;gap:16px">'+head(f.id?'Edit bill':'New bill or EMI','billsBack')+
   '<div class="fld"><span>Type</span><div class="seg" role="group">'+Object.keys(BILLKIND).map(k=>'<button type="button" data-act="bfKind" data-k="'+k+'" aria-pressed="'+(f.kind===k)+'">'+BILLKIND[k][0]+'</button>').join('')+'</div></div>'+
   '<label class="fld"><span>Name</span><input id="bf-n" type="text" maxlength="30" autocomplete="off" value="'+esc(f.n)+'" placeholder="'+(f.kind==='emi'?'Home loan, phone EMI...':f.kind==='sub'?'Netflix, Spotify...':'Electricity, rent, broadband...')+'"></label>'+
   '<label class="fld"><span>Amount each month (₹)</span><input id="bf-amt" inputmode="decimal" autocomplete="off" value="'+esc(f.amt)+'" placeholder="0"></label>'+
   '<label class="fld"><span>Due on day of month (1 to 31)</span><input id="bf-day" inputmode="numeric" maxlength="2" autocomplete="off" value="'+esc(f.day)+'"></label>'+
   (f.kind==='emi'?'<label class="fld"><span>Instalments left (including this month)</span><input id="bf-left" inputmode="numeric" maxlength="3" autocomplete="off" value="'+esc(f.left)+'" placeholder="12"></label>':'')+
   '<label class="fld"><span>Category</span><select id="bf-cat">'+cats().filter(c=>c.t==='expense').map(c=>'<option value="'+esc(c.n)+'"'+(f.cat===c.n?' selected':'')+'>'+esc(c.e+' '+c.n)+'</option>').join('')+'</select></label>'+
   '<label class="fld"><span>Paid from (optional)</span><select id="bf-acc"><option value="">Not set</option>'+accs().map(a=>'<option value="'+esc(a.id)+'"'+(f.acc===a.id?' selected':'')+'>'+esc(a.n)+'</option>').join('')+'</select></label>'+
   '<p id="bf-err" class="err" role="alert"'+(f.err?'':' hidden')+'>'+esc(f.err)+'</p><div class="acts">'+(f.id?'<button type="button" class="btn danger" data-act="billDel">Delete</button>':'')+'<button type="submit" class="btn">Save</button></div></div></form>');
}
function saveBill(e){
  e.preventDefault();syncBF();const f=BF,fail=m=>{f.err=m;$('bf-err').textContent=m;$('bf-err').hidden=false};
  const n=f.n.trim();if(!n)return fail('Give it a name.');
  const amt=parseAmt(f.amt);if(isNaN(amt)||amt<=0)return fail('Enter the amount as a number.');
  const day=+f.day;if(!Number.isInteger(day)||day<1||day>31)return fail('Due day must be between 1 and 31.');
  const td=today(),mo=td.slice(0,7),first=day>=+td.slice(8,10)?mo:ymAdd(mo,1);
  let last='';
  if(f.kind==='emi'){const l=+f.left;if(!Number.isInteger(l)||l<1||l>480)return fail('Enter how many instalments are left.');last=ymAdd(f.id?mo:first,l-1)}
  const old=f.id&&billsList().find(x=>x.id===f.id);
  const o={id:f.id||'b'+Date.now().toString(36),n:n,amt:amt,day:day,kind:f.kind,cat:f.cat||'',acc:f.acc,last:last,from:old?old.from:mo,paid:old?old.paid:{}};
  const L=billsList().filter(x=>x.id!==o.id);if(!old&&L.length>=60)return fail('You can keep up to 60 bills.');
  settings.bills=L.concat([o]);saveSettings();syncRemSW();render();openBills();toast('Saved');
}
function billPaid(id,m){
  const b=billsList().find(x=>x.id===id);if(!b)return;
  const a=b.acc&&accById(b.acc),method=a?({card:'Credit card',cash:'Cash',wallet:'Wallet'}[a.k]||'UPI'):'UPI';
  const t={id:'bp-'+b.id+'-'+m,type:'expense',amount:b.amt,total:b.amt,split:1,date:today(),note:b.n,created:Date.now(),cat:b.cat||'Other',method:method,acc:b.acc||''};
  if(!tx.some(x=>x.id===t.id))put(t);
  b.paid=b.paid||{};b.paid[m]=true;const ks=Object.keys(b.paid).sort();while(ks.length>14)delete b.paid[ks.shift()];
  saveSettings();syncRemSW();render();openBills();toast('Marked paid and added to your spends');
}
function ndDo(go,id,amt){
  if(go==='pay'){closeSheet();payCard(id,+amt||0)}
  else if(go==='bills')openBills();
  else if(go==='acc')setView('accounts');
  else if(go==='act')setView('activity');
  else setView('insights');
}
/* notifications: the open app fires them; a generic, name-free hint is also given to the service worker */
function alertTick(){
  if(!ready||!unlocked||!alertsOn())return;
  const now=new Date();if(now.getHours()<9)return;
  const td=today();let fired={};try{fired=JSON.parse(localStorage.getItem('spends.fired')||'{}')}catch(e){}
  const todo=nudges().filter(n=>n.p<=2&&!fired['nd:'+n.k+td]);if(!todo.length)return;
  todo.forEach(n=>{fired['nd:'+n.k+td]=1});
  try{localStorage.setItem('spends.fired',JSON.stringify(fired))}catch(e){}
  const msg=todo.slice(0,2).map(n=>n.t).join('\n')+(todo.length>2?'\n+'+(todo.length-2)+' more':'');
  notify(msg);
}

/* ---------- events ---------- */
function setView(v){view=v;try{history.replaceState(null,'','#'+v)}catch(e){try{location.hash=v}catch(x){}};render();window.scrollTo(0,0)}
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-act]');
  if(!el){if(e.target.id==='ov')stepBack();return}
  const a=el.dataset.act,d=el.dataset;
  switch(a){
    case 'nav':setView(d.v);break;
    case 'add':if(el.classList.contains('plus'))openAddMenu();else openEntry(null,'expense');break;
    case 'addManual':openEntry(null,'expense');break;
    case 'addVoice':openEntry(null,'expense');voiceStart();break;
    case 'addRecent':openRecent();break;
    case 'addBack':openAddMenu();break;
    case 'recentPick':{const t=tx.find(x=>x.id===d.id);if(!t)break;openEntry(null,typeOf(t));E.amount=String(t.total||t.amount);if(t.cat)E.cat=t.cat;const mm=methodOf(t);if(mm&&methodsFor(E.type).some(x=>x[0]===mm))E.method=mm;E.acc=t.acc||defAcc(E.method);E.note=t.note||'';E.split=t.split||1;drawEntry(true);break}
    case 'xfer':openEntry(null,'transfer');break;
    case 'pm':case 'nm':{const p=ym.split('-').map(Number);const n=new Date(p[0],p[1]-1+(a==='pm'?-1:1),1);ym=n.getFullYear()+'-'+pad(n.getMonth()+1);catF='';resetIns();render();break}
    case 'tm':ym=today().slice(0,7);catF='';resetIns();render();break;
    case 'edit':openEntry(d.id);break;
    case 'close':closeSheet();break;
    case 'back':back();break;
    case 'tf':typeF=d.t;render();break;
    case 'af':accF=d.id;render();break;
    case 'cf':catF='';render();break;
    case 'cat2':catF=catF===d.n?'':d.n;render();break;
    case 'mf':methF=d.m;render();break;
    case 'scope':allT=d.a==='1';render();break;
    case 'clrF':q='';typeF='';accF='';catF='';methF='';render();break;
    case 'cat':catF=d.n;typeF='expense';setView('activity');break;
    case 'accOpen':accF=d.id;typeF='';catF='';setView('activity');break;
    case 'accNew':openAcc(null,d.k,false);break;
    case 'accEdit':openAcc(d.id);break;
    case 'accNewE':syncE();openAcc(null,d.k,true);break;
    case 'pickMethod':{syncE();E.method=d.m;E.acc=defAcc(E.method);const mk=(methodsFor(E.type).find(x=>x[0]===E.method)||[])[2];E.pkey='acc';E.picker=(mk&&mk!=='cash'&&accs().filter(a=>a.k===mk).length>1)?'acc':null;drawEntry(false);break}
    case 'aBank':{syncA();A.bank=d.b;const pb=BANKS.find(x=>x[0]===d.b);if(pb)A.c=pb[1];drawAcc();break}
    case 'budget':openBudget();break;
    case 'bills':BD='';openBills();break;
    case 'billsBack':BF=null;openBills();break;
    case 'billMo':BM=ymAdd(BM||today().slice(0,7),+d.n);BD='';openBills();break;
    case 'billDay':BD=BD===d.d?'':d.d;openBills();break;
    case 'billNew':openBillForm(null);break;
    case 'billEdit':openBillForm(d.id);break;
    case 'bfKind':syncBF();BF.kind=d.k;drawBillForm();break;
    case 'billDel':if(arm('bdel',el)){settings.bills=billsList().filter(x=>x.id!==BF.id);saveSettings();syncRemSW();BF=null;render();openBills();toast('Deleted')}break;
    case 'billPaid':billPaid(d.id,d.m);break;
    case 'billPerm':try{Notification.requestPermission().then(()=>{openBills();syncRemSW()})}catch(x){toast('Notifications are not available here')}break;
    case 'alToggle':settings.alerts=!!el.checked;saveSettings();syncRemSW();setTimeout(openBills,0);break;
    case 'payCard':payCard(d.id,+d.amt||0);break;
    case 'alScroll':{const t=document.querySelector('.nudges');if(t)window.scrollTo({top:t.getBoundingClientRect().top+window.scrollY-110,behavior:reduceMotion()?'auto':'smooth'});break}
    case 'ndGo':ndDo(d.go,d.id,d.amt);break;
    case 'ndX':{const m=ndGone(),td=today();Object.keys(m).forEach(k=>{if(m[k]!==td)delete m[k]});m[d.k]=td;try{localStorage.setItem('spends.nd',JSON.stringify(m))}catch(x){}render();break}
    case 'catNew':openCat(null,d.t,false);break;
    case 'catEdit':openCat(d.n,d.t,false);break;
    case 'catNewE':syncE();openCat(null,E.type,true);break;
    case 'theme':settings.theme=d.v;settings.themeSet=true;saveSettings();render();break;
    case 'pal':if(PALS[d.v]){settings.pal=d.v;saveSettings();render()}break;
    case 'stories':openStories();break;
    case 'stNext':if(holdT&&Date.now()-holdT>350){holdT=0;break}holdT=0;stNext();break;
    case 'stPrev':if(holdT&&Date.now()-holdT>350){holdT=0;break}holdT=0;stPrev();break;
    case 'stClose':closeStories();break;
    case 'stInsights':closeStories();setView('insights');break;
    case 'pickMonth':ym=d.m;catF='';resetIns();countNext=true;render();break;
    case 'yp':case 'yn':{const p=ym.split('-').map(Number);ym=(p[0]+(a==='yp'?-1:1))+'-'+pad(p[1]);resetIns();countNext=true;render();break}
    case 'insCat':insCat=insCat===d.n?'':d.n;render();break;
    case 'insWd':insWd=insWd===+d.i?-1:+d.i;render();break;
    case 'insDay':insDay=insDay===+d.i?-1:+d.i;render();break;
    case 'payCard':{const owed=-(balances()[d.id]||0);openEntry(null,'transfer');E.to=d.id;const src=accs().find(x=>x.k!=='card');if(src)E.acc=src.id;if(owed>0)E.amount=String(Math.round(owed*100)/100);drawEntry(false);break}
    case 'qadd':openEntry(null,'expense');E.cat=d.n;drawEntry(true);break;
    case 'profEdit':openProfile();break;
    case 'curSheet':openCur();break;
    case 'setCur':if(CURS[d.v]){settings.cur=d.v;saveSettings();closeSheet();render();toast('Currency set to '+d.v)}break;
    case 'handles':openHandles();break;
    case 'hDel':if(arm('hd'+d.id,el)){settings.handles=(settings.handles||[]).filter(x=>x.id!==d.id);saveSettings();openHandles()}break;
    case 'hCopy':{const h=(settings.handles||[]).find(x=>x.id===d.id);if(h&&navigator.clipboard)navigator.clipboard.writeText(h.v).then(()=>toast('Copied '+h.v),()=>toast('Could not copy'));break}
    case 'nudge':openRem();break;
    case 'remAdd':RF=remDefault();drawRemForm();break;
    case 'remBack':RF=null;openRem();break;
    case 'remRep':remSetRep(d.v);break;
    case 'remDay':remSetDay(+d.i);break;
    case 'remTog':{const r=remList().find(x=>x.id===d.id);if(r){r.on=!r.on;saveSettings();syncRemSW();openRem();render()}break}
    case 'remDel':if(arm('rd'+d.id,el)){settings.rem=remList().filter(x=>x.id!==d.id);saveSettings();syncRemSW();openRem();render()}break;
    case 'remPerm':try{Notification.requestPermission().then(()=>{openRem();syncRemSW()})}catch(x){toast('Notifications are not available here')}break;
    case 'remIcs':try{downloadFile('spends-reminders.ics',remIcs(),'text/calendar;charset=utf-8');toast('Open the file to add it to your calendar')}catch(x){toast('Could not create the file')}break;
    case 'kp':kpress(d.k);break;
    case 'eDay':syncE();E.date=d.d;E.pickDate=false;E.picker=null;drawEntry(false);break;
    case 'eMore':syncE();E.pickDate=true;drawEntry(false);setTimeout(()=>{const x=$('e-date');if(x)x.focus()},30);break;
    case 'ePick':syncE();E.picker=d.k;E.pkey=d.key||'acc';drawEntry(false);break;
    case 'ePickDone':syncE();E.picker=null;E.pickDate=false;if(!/^\d{4}-\d{2}-\d{2}$/.test(E.date))E.date=today();drawEntry(false);break;
    case 'voice':voiceStart();break;
    case 'voiceOk':try{localStorage.setItem('spends.voice','1')}catch(x){}drawEntry(false);voiceListen();break;
    case 'voiceBack':drawEntry(false);break;
    case 'saySheet':syncE();drawSay('');break;
    case 'voiceDrop':VR.splice(+d.i,1);drawVoiceReview();break;
    case 'voiceSave':voiceSave();break;
    case 'quick':unlockQuick();break;
    case 'qoffYes':enableQuick(offerPw).then(r=>{if(r==='ok'){closeSheet();render();toast('Quick sign-in is on')}}).catch(()=>{const x=$('q-err');if(x){x.textContent='Could not set up phone lock. Make sure a fingerprint or screen lock is set on this device.';x.hidden=false}});break;
    case 'qoffNo':try{localStorage.setItem('spends.qdecl','1')}catch(x){}closeSheet();break;
    case 'quickOn':drawQuick();break;
    case 'quickOff':disableQuick();try{localStorage.setItem('spends.qdecl','1')}catch(x){}render();toast('Quick sign-in is off');break;
    case 'bnClose':try{localStorage.setItem(BNKEY,'1')}catch(x){}render();break;
    case 'welNext':if(WS){if(WS.i>=3)closeWelcome();else{WS.i++;drawWelcome()}}break;
    case 'welPrev':if(WS&&WS.i>0){WS.i--;drawWelcome()}break;
    case 'welSkip':closeWelcome();break;
    case 'welQuick':enableQuick(freshPw).then(r=>{if(r==='ok'){freshPw='';drawWelcome();toast('Quick sign-in is on')}}).catch(()=>toast('Could not set up phone lock'));break;
    case 'importCsv':$('importIn').click();break;
    case 'impSign':drawImport(d.v==='neg');break;
    case 'impGo':{if(IMP&&IMP.out.length){const n=IMP.out.length;tx=tx.concat(IMP.out);saveLocal();IMP=null;closeSheet();render();toast('Imported '+n+' entries')}break}
    case 'infoPrivacy':infoSheet('Privacy and your data','<ul class="plain"><li>Everything you enter stays on this phone.</li><li>Spends has no account, no server and no analytics. It does not use AI.</li><li>Turn on a PIN and your entries are encrypted on the phone.</li><li>Backups and CSV files are created only when you ask, and you choose where they go.</li><li>Delete my data erases everything from this phone.</li></ul>');break;
    case 'infoAbout':infoSheet('About Spends','<p>Spends is a calm, private money tracker for everyday spending in rupees, with banks, UPI, cards and cash built in.</p><p class="muted small">Version '+VERSION+' · '+BUILD+'</p>');break;
    case 'infoLic':infoSheet('Open-source licences','<p>Spends is written from scratch and uses no third-party code or libraries. Text uses your phone\'s own fonts and emoji.</p>');break;
    case 'etype':syncE();E.type=d.t;E.err='';E.cat=E.type==='transfer'?'':(cats().some(c=>c.n===E.cat&&c.t===E.type)?E.cat:firstCat(E.type));E.split=1;if(E.type==='transfer'){E.acc=(accs()[0]||{}).id||'';E.to=(accs().find(x=>x.id!==E.acc)||{}).id||''}else{if(!methodsFor(E.type).some(m=>m[0]===E.method))E.method=methodsFor(E.type)[0][0];E.acc=defAcc(E.method)}drawEntry(false);break;
    case 'pickCat':syncE();E.cat=d.n;E.picker=null;drawEntry(false);break;
    case 'pickAcc':syncE();E[d.key]=d.id;E.picker=null;drawEntry(false);break;
    case 'delEntry':if(arm('del'+E.id,el)){const old=tx.find(x=>x.id===E.id);del(E.id);closeSheet();render();toast('Entry deleted','Undo',()=>{if(old){put(old);render()}})}break;
    case 'cEmoji':syncC();C.e=d.v;drawCat();break;
    case 'aKind':syncA();A.k=d.k;A.err='';drawAcc();break;
    case 'cDel':if(arm('cdel',el)){const fb=C.t==='income'?'Other income':'Other';tx.forEach(t=>{if(t.cat===C.old&&typeOf(t)===C.t){t.cat=fb;put(t)}});settings.cats=cats().filter(c=>!(c.n===C.old&&c.t===C.t)).map(c=>Object.assign({},c));if(E&&E.cat===C.old)E.cat=fb;saveSettings();const f=afterSheet;afterSheet=null;if(f)f();else closeSheet();render();toast('Category deleted. Its entries moved to '+fb)}break;
    case 'aDel':if(arm('adel',el)){settings.accs=accs().filter(x=>x.id!==A.id).map(x=>Object.assign({},x));tx.forEach(t=>{let ch=false;if(t.acc===A.id){t.acc='';ch=true}if(t.from===A.id||t.to===A.id){ch=true}if(ch)put(t)});if(accF===A.id)accF='';saveSettings();closeSheet();render();toast('Account deleted. Its entries are kept')}break;
    case 'sample':addSamples();break;
    case 'clearSample':{const ids=tx.filter(t=>t.sample).map(t=>t.id);ids.forEach(del);if(settings.accs&&settings.accs.some(x=>x.sample)){settings.accs=settings.accs.filter(x=>!x.sample);saveSettings()}render();toast('Sample entries removed');break}
    case 'export':doExport();break;
    case 'backup':openBackup();break;
    case 'restore':$('restoreIn').click();break;
    case 'lockDevice':enableDevice().then(()=>{render();toast('Phone lock is on')}).catch(()=>toast('Could not set up phone lock'));break;
    case 'lockPin':drawPinSetup(false);break;
    case 'pinChange':if(lockCfg.mode==='pw')drawPwChange();else drawPinSetup(true);break;
    case 'obSkip':lockCfg.onb=1;saveLock();enterApp();break;
    case 'obOpen':showOnboard();break;
    case 'obRestore':$('restoreIn').click();break;
    case 'lockOff':drawLockOff();break;
    case 'lockNow':lockNow();break;
    case 'autoLock':lockCfg.auto=+d.v;saveLock();render();break;
    case 'bio':unlockDevice();break;
    case 'lkReset':resetAll();break;
    case 'eraseAll':if(arm('erase',el))resetAll(true);break;
    case 'recToggle':{const r=(settings.rec||[]).find(x=>x.id===d.id);if(r){r.active=!r.active;if(r.active)while(r.next<today())r.next=addInterval(r.next,r.freq,r.anchor);saveSettings();render()}break}
    case 'recDel':if(arm('rec'+d.id,el)){settings.rec=(settings.rec||[]).filter(x=>x.id!==d.id);saveSettings();render();toast('Repeating entry removed')}break;
    case 'install':if(deferred){deferred.prompt();Promise.resolve(deferred.userChoice).catch(()=>{}).then(()=>{deferred=null;render()})}break;
    case 'saveName':{const v=($('nameIn2')||{}).value||'';if(v.trim()){settings.name=v.trim();saveSettings();render();toast('Nice to meet you, '+v.trim())}break}
  }
});
document.addEventListener('click',e=>{
  const s=e.target.closest('#c-sw button');if(s){syncC();C.c=s.dataset.c;drawCat();return}
  const s2=e.target.closest('#a-sw button');if(s2){syncA();A.c=s2.dataset.c;drawAcc()}
});
document.addEventListener('submit',e=>{
  const id=e.target.id;
  if(id==='eform')submitEntry(e);
  else if(id==='cform')saveCat(e);
  else if(id==='billform')saveBill(e);
  else if(id==='aform')saveAcc(e);
  else if(id==='bkform')makeBackup(e);else if(id==='obform')createAccount(e);else if(id==='pwform')submitPw(e);else if(id==='pwchange')submitPwChange(e);else if(id==='profform')saveProfile(e);else if(id==='hform')saveHandle(e);else if(id==='sform'){e.preventDefault();const v=$('v-txt').value.trim();if(!v)return;voiceApply(v)}else if(id==='rform')saveRem(e);else if(id==='qform')submitQuick(e);else if(id==='bkform_')makeBackup(e);else if(id==='rsform')submitRestorePw(e);else if(id==='pform')submitPin(e);else if(id==='lkoff')submitLockOff(e);else if(id==='bform'){e.preventDefault();const raw=$('b-amt').value.trim();const v=raw===''?0:parseAmt(raw);if(isNaN(v)||v<0){$('b-err').hidden=false;return}settings.budget=v;saveSettings();closeSheet();render();toast(v?'Budget saved':'Budget removed')}
});
document.addEventListener('input',e=>{
  if(e.target.id==='search'){q=e.target.value;fillList()}
  else if(e.target.id==='e-amt'||e.target.id==='e-split')hint();
  else if(e.target.id==='nameIn'){settings.name=e.target.value;clearTimeout(nameT);nameT=setTimeout(saveSettings,600)}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('ov').hidden)stepBack()});
window.addEventListener('hashchange',()=>{const v=location.hash.slice(1);if(TITLES[v]&&v!==view){view=v;render()}});

/* ---------- reminders ---------- */
const DAYSHORT=['SU','MO','TU','WE','TH','FR','SA'];
const remList=()=>settings.rem||[];
const fmtT=(h,m)=>((h%12)||12)+':'+pad(m)+(h<12?' am':' pm');
function remWhen(r){
  const d=r.days.slice().sort((a,b)=>a-b),j=d.join();
  const w=d.length===7?'Every day':j==='1,2,3,4,5'?'Weekdays':j==='0,6'?'Weekends':d.length===1?'Every '+WDF[d[0]]:d.map(x=>WD[x]).join(', ');
  return w+' · '+fmtT(r.h,r.m);
}
function dueRem(){
  const now=new Date(),mins=now.getHours()*60+now.getMinutes(),dn=now.getDay();
  return remList().filter(r=>r.on&&r.days.indexOf(dn)>=0&&mins>=r.h*60+r.m);
}
async function notify(body){
  try{if(!('Notification' in window)||Notification.permission!=='granted')return false;const reg=await navigator.serviceWorker.getRegistration();if(!reg)return false;await reg.showNotification('Spends',{body:body,icon:'icon-192.png',badge:'icon-192.png',tag:'spends-rem'});return true}catch(e){return false}
}
function remTick(){
  if(!ready||!unlocked)return;
  alertTick();
  const now=new Date(),dn=now.getDay(),mins=now.getHours()*60+now.getMinutes(),td=today();let fired={},ch=false;
  try{fired=JSON.parse(localStorage.getItem('spends.fired')||'{}')}catch(e){}
  Object.keys(fired).forEach(k=>{if(k.slice(-10)!==td){delete fired[k];ch=true}});
  remList().forEach(r=>{
    if(!r.on||r.days.indexOf(dn)<0)return;const at=r.h*60+r.m;if(mins<at||mins>at+180)return;
    const k=r.id+td;if(fired[k])return;fired[k]=1;ch=true;
    if(!r.label&&streak().today)return;
    const msg=r.label||'Anything to log today?';
    notify(msg).then(ok=>{if(!ok)toast('⏰ '+msg)});
  });
  if(ch)try{localStorage.setItem('spends.fired',JSON.stringify(fired))}catch(e){}
}
async function syncRemSW(){
  try{
    const list=remList().map(r=>({id:r.id,on:r.on,h:r.h,m:r.m,days:r.days,label:r.label||''}));
    await idb2('readwrite',s=>s.put(list,'list'));
    const dl=alertsOn()?Array.from(new Set(openDues().filter(d=>!d.auto&&!d.est).map(d=>d.date))):[];
    await idb2('readwrite',s=>s.put(dl,'dues'));
    const reg=await navigator.serviceWorker.ready;
    if(reg.periodicSync&&(list.some(r=>r.on)||dl.length))await reg.periodicSync.register('spends-rem',{minInterval:3600000});
  }catch(e){}
}
const idb2=(mode,fn)=>new Promise((res,rej)=>{const r=indexedDB.open('spends-rem',1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onerror=()=>rej(r.error);r.onsuccess=()=>{const db=r.result,t=db.transaction('k',mode),q=fn(t.objectStore('k'));t.oncomplete=()=>{db.close();res(q&&q.result)};t.onerror=()=>{db.close();rej(t.error)}}});
const icsEsc=s=>String(s).replace(/[\\;,]/g,'\\$&').replace(/\r?\n/g,' ');
function remIcs(){
  const now=new Date(),z=n=>pad(n),stamp=now.getUTCFullYear()+z(now.getUTCMonth()+1)+z(now.getUTCDate())+'T'+z(now.getUTCHours())+z(now.getUTCMinutes())+z(now.getUTCSeconds())+'Z';
  const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Spends//Reminders//EN','CALSCALE:GREGORIAN'];
  remList().filter(r=>r.on).forEach(r=>{
    let d=new Date(now.getFullYear(),now.getMonth(),now.getDate());
    for(let i=0;i<8;i++){const x=dayAdd(d,i);if(r.days.indexOf(x.getDay())>=0){d=x;break}}
    const dt=dstr(d).replace(/-/g,'')+'T'+z(r.h)+z(r.m)+'00',txt=icsEsc(r.label||'Log your spends in Spends');
    const rule=r.days.length===7?'FREQ=DAILY':'FREQ=WEEKLY;BYDAY='+r.days.slice().sort((a,b)=>a-b).map(x=>DAYSHORT[x]).join(',');
    L.push('BEGIN:VEVENT','UID:'+r.id+'-'+dt+'@spends.app','DTSTAMP:'+stamp,'DTSTART:'+dt,'DURATION:PT10M','RRULE:'+rule,'SUMMARY:'+txt,'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+txt,'TRIGGER:PT0M','END:VALARM','END:VEVENT');
  });
  L.push('END:VCALENDAR');return L.join('\r\n')+'\r\n';
}
function openRem(){
  const rs=remList(),perm=('Notification' in window)?Notification.permission:'none';
  showSheet('<div style="display:grid;gap:14px">'+head('Reminders')+
   '<p class="muted small">Pick when Spends should nudge you. Add as many as you like: every evening, weekdays, or just one day a week to review your money.</p>'+
   (rs.length?'<div class="remlist">'+rs.map(r=>'<div class="rem"><button type="button" class="sw2" data-act="remTog" data-id="'+r.id+'" role="switch" aria-checked="'+r.on+'" aria-label="Reminder switch"><i></i></button><span class="rem-t"><b>'+esc(r.label||'Log today\'s spends')+'</b><small>'+remWhen(r)+'</small></span><button type="button" class="xbtn" data-act="remDel" data-id="'+r.id+'" aria-label="Delete reminder">×</button></div>').join('')+'</div>':'<p class="small">No reminders yet.</p>')+
   '<div class="acts"><button type="button" class="btn" data-act="remAdd"'+(rs.length>=8?' disabled':'')+'>Add a reminder</button></div>'+
   '<div class="card remnote"><b>Get a real phone alert</b><p class="muted small">Spends has no server, so it can only alert you while it is open, or when your phone lets it run in the background, which is not guaranteed. For an alarm that always rings, add your reminders to your phone calendar. It creates repeating events with an alert.</p><div class="acts" style="flex-wrap:wrap">'+
   (perm==='default'?'<button type="button" class="btn sec sm" data-act="remPerm">Allow notifications</button>':perm==='granted'?'<span class="tag ok">Notifications allowed</span>':perm==='denied'?'<span class="small muted">Notifications are blocked in your browser settings.</span>':'')+
   '<button type="button" class="btn sec sm" data-act="remIcs"'+(rs.some(r=>r.on)?'':' disabled')+'>Add to phone calendar</button></div></div></div>');
}
let RF=null;
function remDefault(){return {rep:'daily',days:[0,1,2,3,4,5,6],t:'21:00',label:''}}
function syncRF(){const t=$('r-t'),l=$('r-l');if(t&&RF)RF.t=t.value||RF.t;if(l&&RF)RF.label=l.value}
function drawRemForm(){
  const f=RF,pick=f.rep==='weekly'||f.rep==='custom';
  showSheet('<form id="rform" novalidate><div style="display:grid;gap:16px">'+head('New reminder','remBack')+
   '<div class="fld"><span>Repeat</span><div class="seg wrap" role="group" aria-label="Repeat">'+[['daily','Every day'],['weekdays','Weekdays'],['weekly','Once a week'],['custom','Pick days']].map(o=>'<button type="button" data-act="remRep" data-v="'+o[0]+'" aria-pressed="'+(f.rep===o[0])+'">'+o[1]+'</button>').join('')+'</div></div>'+
   (pick?'<div class="fld"><span>'+(f.rep==='weekly'?'Which day':'Which days')+'</span><div class="daychips" role="group">'+[1,2,3,4,5,6,0].map(i=>'<button type="button" data-act="remDay" data-i="'+i+'" aria-pressed="'+(f.days.indexOf(i)>=0)+'">'+WD[i]+'</button>').join('')+'</div></div>':'')+
   '<label class="fld"><span>Time</span><input id="r-t" type="time" value="'+esc(f.t)+'"></label><label class="fld"><span>Message (optional)</span><input id="r-l" type="text" maxlength="40" placeholder="Log today\'s spends" value="'+esc(f.label)+'"></label><p id="r-err" class="err" role="alert" hidden></p><div class="acts"><button class="btn" type="submit">Save reminder</button></div></div></form>');
}
function remSetRep(v){
  syncRF();const td=new Date().getDay();RF.rep=v;
  if(v==='daily')RF.days=[0,1,2,3,4,5,6];else if(v==='weekdays')RF.days=[1,2,3,4,5];
  else if(v==='weekly')RF.days=[RF.days.length===1?RF.days[0]:td];
  else if(RF.days.length===7||RF.days.join()==='1,2,3,4,5')RF.days=[td];
  drawRemForm();
}
function remSetDay(i){
  syncRF();
  if(RF.rep==='weekly')RF.days=[i];
  else{const k=RF.days.indexOf(i);if(k>=0){if(RF.days.length>1)RF.days.splice(k,1)}else RF.days.push(i)}
  drawRemForm();
}
function saveRem(e){
  e.preventDefault();syncRF();const fail=m=>{$('r-err').textContent=m;$('r-err').hidden=false};
  const m=/^(\d{1,2}):(\d{2})$/.exec(RF.t||'');if(!m||+m[1]>23||+m[2]>59)return fail('Pick a time.');
  if(!RF.days.length)return fail('Pick at least one day.');
  if(remList().length>=8)return fail('You can have up to 8 reminders.');
  settings.rem=remList().concat([{id:'r'+Date.now().toString(36),on:true,h:+m[1],m:+m[2],days:RF.days.slice().sort((a,b)=>a-b),label:STR(RF.label.trim(),40)}]);
  saveSettings();syncRemSW();RF=null;openRem();render();toast('Reminder saved');
}
/* ---------- welcome ---------- */
const WELKEY='spends.wel',BNKEY='spends.bn';
let WS=null,freshPw='';
function privBanner(){
  let d=false;try{d=!!localStorage.getItem(BNKEY)}catch(e){}
  return d?'':'<div class="card pbn" role="note"><span class="pbn-i" aria-hidden="true">🔒</span><p><b>All on this phone.</b> Your data is stored only on this device. Nothing is sent anywhere.</p><button type="button" class="xbtn" data-act="bnClose" aria-label="Dismiss this note">×</button></div>';
}
function showWelcome(){
  if(WS)return;try{if(localStorage.getItem(WELKEY))return}catch(e){}
  WS={i:0};document.documentElement.classList.add('storying');drawWelcome();ensureGuard();
}
function closeWelcome(){
  if(!WS)return;WS=null;freshPw='';try{localStorage.setItem(WELKEY,'1')}catch(e){}
  const w=$('welcome');w.hidden=true;w.innerHTML='';document.documentElement.classList.remove('storying');
  view='home';try{history.replaceState(history.state,'','#home')}catch(e){}render();window.scrollTo(0,0);
}
function confetti(n){
  const cs=['#d8ae6c','#f6ecd9','#c79a5a','#ffffff','#e8b85a','#a9783d'];let h='';
  for(let i=0;i<n;i++)h+='<i style="--x:'+(Math.random()*100).toFixed(1)+'%;--dl:'+(Math.random()*.9).toFixed(2)+'s;--du:'+(2.2+Math.random()*1.8).toFixed(2)+'s;--r:'+Math.round(Math.random()*720-360)+'deg;--dx:'+Math.round(Math.random()*120-60)+'px;--c:'+cs[i%cs.length]+'"></i>';
  return '<div class="cf" aria-hidden="true">'+h+'</div>';
}
function welSlides(){
  const nm=(settings.name||profName||'').trim(),q=QUOTES[Math.floor(Date.now()/864e5)%QUOTES.length];
  const canQ=!!(freshPw&&qOK()&&(lockCfg.mode==='pw'||lockCfg.mode==='pin')&&!lockCfg.quick);
  const items=[
    ['💾','Back up now and then','Your data lives only on this device. If the phone is lost or reset, a backup file is the only way back. Find it in You, then Your data.'],
    [lockCfg.mode==='pw'?'🔑':'🔒',lockCfg.mode==='pw'?'Passwords cannot be recovered':'Add a lock','There is no server to reset a password, so keep your backup safe. '+(lockCfg.mode==='pw'?'':'You can add a PIN or phone lock in You, then Lock and protect.')],
    ['↩️','Undo and repeating entries','Slipped? Tap Undo right after. Rent and subscriptions can repeat on their own.'],
    ['📲','Put it on your Home screen','Use your browser menu, then Add to Home screen, so Spends opens like any other app.'],
    ['🔔','Set a reminder','In You, then Reminders, choose daily or weekly nudges at a time you like.']
  ];
  return [
   '<div class="wl-hero">'+confetti(30)+'<div class="wl-dune">'+mascot(132)+'</div><h2 class="wl-h wl-type">Welcome'+(nm?', <em>'+esc(nm)+'</em>':'')+'</h2><p class="wl-p">Let us make money feel calm. Here is what to know before you start.</p></div>',
   '<div class="wl-hero"><div class="wl-phone" aria-hidden="true"><svg viewBox="0 0 200 220" width="200" height="220"><rect x="52" y="10" width="96" height="190" rx="18" fill="none" stroke="var(--camel)" stroke-width="3"/><rect x="82" y="18" width="36" height="5" rx="2.5" fill="var(--camel)" opacity=".6"/><g class="lockg"><rect x="80" y="98" width="40" height="32" rx="7" fill="var(--camel)"/><path class="shk" d="M88 98V88a12 12 0 0 1 24 0v10" fill="none" stroke="var(--camel)" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="112" r="4" fill="#1a1208"/></g></svg><span class="no n1">Servers</span><span class="no n2">Ads</span><span class="no n3">Tracking</span></div><h2 class="wl-h">Everything stays <em>on this phone</em></h2><p class="wl-p">Your entries, accounts and settings are saved only inside this app, on this device. Nothing is sent to a server. Spends has no analytics, no ads and no AI reading your data.</p></div>',
   '<div class="wl-list"><h2 class="wl-h">Good to <em>know</em></h2>'+(canQ?'<div class="wl-it wl-q" style="--d:60ms"><span class="wl-ic" style="color:var(--camel)">'+FP.replace('width="60" height="60"','width="26" height="26"')+'</span><span><b>Sign in with your phone lock</b><small>Use your fingerprint or screen lock next time instead of typing the password.</small><button type="button" class="btn sm" data-act="welQuick">Turn it on</button></span></div>':'')+items.map((it,i)=>'<div class="wl-it" style="--d:'+(i*110+250)+'ms"><span class="wl-ic">'+it[0]+'</span><span><b>'+it[1]+'</b><small>'+it[2]+'</small></span></div>').join('')+'</div>',
   '<div class="wl-hero">'+confetti(40)+'<div class="wl-dune">'+mascot(112)+'</div><h2 class="wl-h">You are <em>all set</em></h2><p class="wl-quote">“'+esc(q)+'”</p><p class="wl-p">One small entry today. That is how every good habit starts.</p></div>'
  ];
}
function drawWelcome(){
  const sl=welSlides(),i=WS.i,last=i===sl.length-1,w=$('welcome');w.hidden=false;
  w.innerHTML='<div class="wl-bg" aria-hidden="true"><i class="b1"></i><i class="b2"></i></div><div class="wl-top"><div class="wl-dots" aria-hidden="true">'+sl.map((_,k)=>'<i class="'+(k===i?'on':k<i?'done':'')+'"></i>').join('')+'</div>'+(last?'':'<button type="button" class="wl-skip" data-act="welSkip">Skip</button>')+'</div><div class="wl-body" role="region" aria-live="polite" aria-label="Welcome, step '+(i+1)+' of '+sl.length+'">'+sl[i]+'</div><div class="wl-foot">'+(i>0?'<button type="button" class="btn sec wl-back" data-act="welPrev">Back</button>':'')+'<button type="button" class="btn wl-next" data-act="welNext">'+(last?'Start tracking':'Next')+'</button></div>';
  const nb=w.querySelector('.wl-next');if(nb)nb.focus({preventScroll:true});
}
/* ---------- back button ---------- */
let hasGuard=false,exitArmed=false,exitT=0;
function ensureGuard(){if(hasGuard)return;try{history.pushState({sp:1},'',location.href);hasGuard=true;exitArmed=false}catch(e){}}
['pointerdown','keydown'].forEach(ev=>document.addEventListener(ev,ensureGuard,true));
window.addEventListener('popstate',()=>{
  hasGuard=false;
  const stay=()=>{exitArmed=false;ensureGuard()};
  if(WS){closeWelcome();return stay()}
  if(ST){closeStories();return stay()}
  if(!$('ov').hidden){stepBack();return stay()}
  if(unlocked&&view!=='home'){setView('home');return stay()}
  exitArmed=true;toast('Press back again to exit');clearTimeout(exitT);exitT=setTimeout(()=>{exitArmed=false;ensureGuard()},2200);
});

const MIC='<svg class="mic" viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
/* ---------- quick keypad, day chips, voice ---------- */
function kpress(k){
  const a=$('e-amt');if(!a)return;let v=a.value;
  if(k==='⌫')v=v.slice(0,-1);else if(k==='C')v='';
  else if(k==='+'){if(v&&!/[+.]$/.test(v))v+='+'}
  else if(k==='.'){const l=v.split('+').pop();if(!l.includes('.'))v+=l===''?'0.':'.'}
  else{const l=v.split('+').pop();if((k==='00'&&l==='')||/\.\d{2}$/.test(l)||v.length>=14)return;v+=k}
  a.value=v;E.amount=v;hint();
}
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
let REC=null;
const NUMW={zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,twenty:20,thirty:30,forty:40,fifty:50,hundred:100};
const CATKEYS={food:/lunch|dinner|breakfast|tea|coffee|snack|restaurant|zomato|swiggy|biryani|meal|food|dining|juice|chai/,groceries:/grocer|vegetable|fruit|milk|bigbasket|blinkit|zepto|supermarket/,transport:/auto|cab|uber|ola|bus|metro|train|ticket|taxi|rapido|transport/,fuel:/petrol|diesel|fuel|gas\b/,rent:/rent|bill|electricity|wifi|recharge|water|broadband|emi/,shopping:/shopping|clothes|shirt|shoes|amazon|flipkart|myntra/,health:/medicine|doctor|pharmacy|hospital|health|clinic/,entertainment:/movie|netflix|game|entertainment|concert|spotify/};
function spokenAmount(seg){
  const m=/(?:₹|rs\.?|rupees?)?\s*(\d[\d,]*(?:\.\d+)?)\s*(k|thousand|hundred)?/.exec(seg);
  if(m){let n=parseFloat(m[1].replace(/,/g,''));if(m[2]==='k'||m[2]==='thousand')n*=1000;else if(m[2]==='hundred')n*=100;return {n:n,at:m.index,len:m[0].length}}
  const w=/\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|twenty|thirty|forty|fifty)(?:\s+(hundred))?\b/.exec(seg);
  if(w){let n=NUMW[w[1]];if(w[2])n*=100;return {n:n,at:w.index,len:w[0].length}}
  return null;
}
function parseSpoken(text){
  const t=String(text||'').toLowerCase().replace(/\s+/g,' ').trim();if(!t)return [];
  let parts=t.split(/\b(?:and then|then|and|plus|also)\b|[,;]/).map(x=>x.trim()).filter(Boolean),segs=[];
  parts.forEach(p=>{if(spokenAmount(p)||!segs.length)segs.push(p);else segs[segs.length-1]+=' '+p});
  const out=[];
  segs.forEach(sg=>{
    const am=spokenAmount(sg);if(!am||!(am.n>0)||am.n>1e9)return;
    const income=/\b(received|salary|income|credited|got paid|earned|refund)\b/.test(sg),ty=income?'income':'expense',cl=cats().filter(c=>c.t===ty);
    let cat='';
    for(const c of cl){if(sg.indexOf(c.n.toLowerCase())>=0){cat=c.n;break}}
    if(!cat)for(const c of cl){const ws=c.n.toLowerCase().split(/[^a-z]+/).filter(w=>w.length>3);if(ws.some(w=>sg.indexOf(w)>=0)){cat=c.n;break}}
    if(!cat)for(const k in CATKEYS){if(CATKEYS[k].test(sg)){const c=cl.find(x=>x.n.toLowerCase().indexOf(k)===0);if(c){cat=c.n;break}}}
    let method='';
    if(/upi|gpay|google pay|phonepe|paytm|bhim/.test(sg))method='UPI';else if(/credit card|\bcc\b/.test(sg))method='Credit card';else if(/debit card/.test(sg))method='Debit card';else if(/cash/.test(sg))method='Cash';else if(/net banking/.test(sg))method='Net banking';else if(/wallet/.test(sg))method='Wallet';
    let date=today();if(/day before yesterday/.test(sg))date=dstr(dayAdd(new Date(),-2));else if(/yesterday/.test(sg))date=dstr(dayAdd(new Date(),-1));
    let note=(sg.slice(0,am.at)+' '+sg.slice(am.at+am.len)).replace(/\b(day before yesterday|yesterday|today|spent|spend|paid|pay|paying|received|rupees?|rs|on|for|using|via|by|with|through|from|in|the|a|my|upi|gpay|google pay|phonepe|paytm|bhim|credit card|debit card|cash|net banking|wallet|i|got)\b/g,' ').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
    note=note?note.charAt(0).toUpperCase()+note.slice(1,80):'';
    out.push({type:ty,amount:Math.round(am.n*100)/100,cat:cat,method:method,date:date,note:note});
  });
  return out.slice(0,10);
}
function voiceStart(){
  if(!SR){syncE();drawSay('Voice recognition is not available in this browser. Type below, or tap the microphone on your keyboard to dictate.');return}
  let ok=false;try{ok=localStorage.getItem('spends.voice')==='1'}catch(e){}
  if(!ok){
    syncE();
    showSheet('<div style="display:grid;gap:14px">'+head('Add by voice','voiceBack')+'<div class="qi voiceic">'+MIC+'</div><p class="small">Say things like <b>“250 on lunch by UPI”</b> or <b>“tea 20, auto 60 and petrol 500”</b>. You will check everything before it is saved.</p><div class="card remnote"><b>One thing to know</b><p class="muted small">Your browser turns speech into text. In Chrome, the audio is sent to Google for that. Spends does not record, keep or send it anywhere itself. Everything else still stays on this phone. Prefer not to? Skip voice and type instead.</p></div><div class="acts"><button type="button" class="btn" data-act="voiceOk">Allow and listen</button><button type="button" class="btn sec" data-act="saySheet">Type instead</button></div></div>');
    return;
  }
  voiceListen();
}
function voiceListen(){
  if(REC){try{REC.stop()}catch(e){}return}
  if(!E||!$('eform'))drawEntry(false);
  syncE();
  const r=new SR();r.lang='en-IN';r.interimResults=true;r.maxAlternatives=1;r.continuous=false;let final='',interim='';
  const h=()=>$('e-hint'),mic=()=>document.querySelector('.micbtn');
  r.onstart=()=>{if(mic())mic().classList.add('on');if(h()){h().hidden=false;h().textContent='Listening… say what you spent.'}};
  r.onresult=ev=>{interim='';for(let i=ev.resultIndex;i<ev.results.length;i++){const x=ev.results[i][0].transcript;if(ev.results[i].isFinal)final+=x+' ';else interim+=x}if(h()){h().hidden=false;h().textContent='“'+(final+interim).trim()+'”'}};
  let bad='';
  r.onerror=ev=>{bad={'not-allowed':'The microphone is blocked. Allow it for this site in your browser settings.','service-not-allowed':'Voice recognition is blocked here, which is common in an installed app.','no-speech':'I did not hear anything.','network':'Voice needs an internet connection.','audio-capture':'No microphone was found.','aborted':'','language-not-supported':'This language is not supported.'}[ev.error];if(bad===undefined)bad='Voice did not work ('+ev.error+').'};
  r.onend=()=>{clearTimeout(wd);REC=null;if(mic())mic().classList.remove('on');const txt=(final||interim).trim();if(txt)voiceApply(txt);else drawSay((bad||'I could not hear anything.')+' You can type below, or tap the microphone on your keyboard to dictate.')};
  const wd=setTimeout(()=>{try{r.stop()}catch(e){}},12000);
  REC=r;try{r.start()}catch(e){REC=null;clearTimeout(wd);drawSay('Could not start the microphone. You can type below, or use your keyboard microphone.')}
}
function drawSay(msg){
  showSheet('<form id="sform" novalidate><div style="display:grid;gap:14px">'+head('Say or type it','voiceBack')+(msg?'<p class="muted small">'+esc(msg)+'</p>':'')+'<label class="fld"><span>What did you spend?</span><input id="v-txt" type="text" maxlength="200" autocomplete="off" enterkeyhint="done" placeholder="250 on lunch by UPI"></label><p class="muted small">Examples: “tea 20, auto 60 and petrol 500”, “1200 groceries yesterday by cash”, “salary 50000”.</p><p id="v-err" class="err" role="alert" hidden></p><div class="acts"><button class="btn" type="submit">Add</button></div></div></form>');
  setTimeout(()=>{const x=$('v-txt');if(x)x.focus()},120);
}
function voiceApply(txt){
  const items=parseSpoken(txt);
  if(!items.length){drawSay('Heard “'+txt+'”, but I could not find an amount. Try “250 on lunch”.');return}
  if(items.length===1&&E&&!E.id){
    if(!$('eform'))drawEntry(false);
    const it=items[0];syncE();
    if(it.type!==E.type){E.type=it.type;E.cat=firstCat(it.type);const ms=methodsFor(it.type);E.method=ms.some(m=>m[0]===E.method)?E.method:ms[0][0]}
    E.amount=String(it.amount);if(it.cat)E.cat=it.cat;
    if(it.method&&methodsFor(E.type).some(m=>m[0]===it.method)){E.method=it.method;E.acc=defAcc(E.method)}
    E.date=it.date;if(it.note)E.note=it.note;E.err='';drawEntry(false);
    const hh=$('e-hint');if(hh){hh.hidden=false;hh.textContent='Heard “'+txt+'”. Check it, then save.'}
    return;
  }
  openVoiceReview(items,txt);
}
let VR=[];
function openVoiceReview(items,txt){
  VR=items.map(i=>Object.assign({},i,{cat:i.cat||firstCat(i.type),method:i.method||(methodsFor(i.type).some(m=>m[0]===lastMethod)?lastMethod:methodsFor(i.type)[0][0])}));
  drawVoiceReview(txt);
}
function drawVoiceReview(txt){
  showSheet('<div style="display:grid;gap:14px">'+head('Check these','voiceBack')+(txt?'<p class="muted small">Heard: “'+esc(txt)+'”</p>':'')+
   '<div class="remlist">'+VR.map((it,i)=>'<div class="rem"><span class="rem-t"><b>'+(it.type==='income'?'+ ':'')+money(it.amount)+' · '+esc(it.cat)+'</b><small>'+esc(it.method)+' · '+(it.date===today()?'Today':esc(it.date))+(it.note?' · '+esc(it.note):'')+'</small></span><button type="button" class="xbtn" data-act="voiceDrop" data-i="'+i+'" aria-label="Remove this entry">×</button></div>').join('')+'</div>'+
   (VR.length?'':'<p class="small">Nothing left to save.</p>')+
   '<div class="acts"><button type="button" class="btn" data-act="voiceSave"'+(VR.length?'':' disabled')+'>Save '+(VR.length>1?'all '+VR.length:'it')+'</button><button type="button" class="btn sec" data-act="voiceBack">Back</button></div></div>');
}
function voiceSave(){
  VR.forEach(it=>{
    let acc=defAcc(it.method);if(it.method==='Cash'&&!acc)acc=ensureCash();
    put({id:newId(),type:it.type,amount:it.amount,total:it.amount,split:1,cat:it.cat,method:it.method,acc:acc||'',date:it.date,note:it.note||'',created:Date.now()});
  });
  const n=VR.length;VR=[];closeSheet();render();toast(n+(n>1?' entries saved':' entry saved'));
}

/* ---------- samples and export ---------- */
function addSamples(){
  const list=accs().map(x=>Object.assign({},x));
  const mk=o=>{const x=Object.assign({id:'sa'+Math.random().toString(36).slice(2,7),ob:0,sample:true,bank:'',card:'',last4:''},o);list.push(x);return x};
  const bank=list.find(x=>x.k==='bank')||mk({n:'HDFC Bank',k:'bank',bank:'HDFC Bank',c:'#004c8f',ob:50000});
  const cash=list.find(x=>x.k==='cash')||mk({n:'Cash',k:'cash',c:'#2a9d8f'});
  const cc=list.find(x=>x.k==='card')||mk({n:'Axis Bank Ace',k:'card',bank:'Axis Bank',card:'Ace',c:'#97144d'});
  settings.accs=list;saveSettings();
  const kindAcc={bank:bank.id,cash:cash.id,card:cc.id};
  const last=isCurrent()?new Date().getDate():daysIn();
  const S=[['income','Salary','Monthly salary',85000,'Net banking',1,1],['expense','Rent & bills','Rent',18000,'Net banking',1,1],['transfer','','ATM withdrawal',3000,'cash',1,2],['expense','Groceries','Weekly vegetables',640,'Cash',1,3],['expense','Food & dining','Lunch with team',1200,'Credit card',4,4],['expense','Transport','Metro recharge',500,'UPI',1,5],['expense','Fuel','Petrol',900,'Debit card',1,6],['expense','Food & dining','Filter coffee',90,'Cash',1,7],['expense','Shopping','Shoes',2400,'Credit card',1,9],['expense','Health','Pharmacy',380,'UPI',1,10],['expense','Entertainment','Movie tickets',700,'UPI',2,12],['expense','Groceries','Supermarket',2150,'Credit card',1,14],['expense','Rent & bills','Electricity bill',1450,'UPI',1,16],['transfer','','Credit card bill',4500,'card',1,17],['expense','Food & dining','Dinner',1800,'UPI',3,18]];
  S.forEach((s,i)=>{
    const day=Math.max(1,Math.min(last,s[6])),share=Math.round(s[3]/s[5]*100)/100;
    const t={id:'s'+Date.now().toString(36)+i,type:s[0],amount:s[0]==='transfer'?s[3]:share,total:s[3],split:s[5],date:ym+'-'+pad(day),note:s[2],created:Date.now()+i,sample:true};
    if(s[0]==='transfer'){t.from=bank.id;t.to=kindAcc[s[4]]}
    else{const m=METHODS.find(x=>x[0]===s[4]);t.cat=s[1];t.method=s[4];t.acc=kindAcc[m[2]]}
    put(t);
  });
  render();toast('Sample entries added');
}
async function doExport(){
  if(!tx.length)return toast('Nothing to export yet');
  const hd=['Date','Type','Category','Note','Method','Account','To account','Your amount','Total paid','Split between'];
  const q2=v=>{let x=String(v==null?'':v);if(typeof v==='string'&&/^[=+\-@\t\r]/.test(x))x="'"+x;return '"'+x.replace(/"/g,'""')+'"'};
  const csv=[hd.join(',')].concat(tx.slice().sort((a,b)=>a.date.localeCompare(b.date)).map(t=>[t.date,typeOf(t),t.cat||'',t.note,methodOf(t),typeOf(t)==='transfer'?accName(t.from):(t.acc?accName(t.acc):(t.mode||'')),typeOf(t)==='transfer'?accName(t.to):'',t.amount,t.total||t.amount,t.split||1].map(q2).join(','))).join('\n');
  try{if(dl){await dl.save({filename:'spends-'+today()+'.csv',data:'\ufeff'+csv});toast('Export ready');return}}catch(e){if(e&&e.code==='declined')return}
  try{await navigator.clipboard.writeText(csv);toast('CSV copied to clipboard')}catch(e){toast('Export is not available in this view')}
}
let nameT;let tt;
function toast(m,label,fn){
  const t=$('toast');t.textContent='';const sp=document.createElement('span');sp.textContent=m;t.appendChild(sp);
  if(label&&fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>{t.hidden=true;fn()};t.appendChild(b)}
  t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>{t.hidden=true},label?6000:2400);
}

applyLook();
{const v=(location.hash||'').slice(1);if(TITLES[v])view=v}
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;if(view==='more')render()});
window.addEventListener('appinstalled',()=>{deferred=null;if(view==='more')render()});
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1'))navigator.serviceWorker.register('sw.js').catch(()=>{});
icons();
if(window.visualViewport){const vv=()=>document.documentElement.style.setProperty('--vvh',Math.round(window.visualViewport.height)+'px');window.visualViewport.addEventListener('resize',vv);vv()}
setInterval(remTick,30000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)remTick()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&WS)closeWelcome()});
if(hasCrypto&&window.PublicKeyCredential&&PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable)PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable().then(v=>{devOK=!!v;if(unlocked&&view==='more')render()}).catch(()=>{});
if(lockCfg.mode==='off'){loadData().then(()=>{ready=true;if(!lockCfg.onb)showOnboard();else enterApp()}).catch(()=>{showLock('Your data is encrypted but the lock settings are missing. You can erase it and restore from a backup.',true)})}
else showLock();
})();
