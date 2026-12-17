const $=s=>document.querySelector(s),L=['en','fr','ar','es'],CURS=['USD','EUR','GBP','MAD','CAD','AUD','SAR','AED','JPY'],CATS=['Food','Transport','Housing','Shopping','Health','Education','Entertainment','Bills','Family','Other'],FREQ=['monthly','weekly','yearly','irregular','once'];
const CN={Food:['Alimentation','الطعام','Comida'],Transport:['Transport','النقل','Transporte'],Housing:['Logement','السكن','Vivienda'],Shopping:['Achats','التسوق','Compras'],Health:['Santé','الصحة','Salud'],Education:['Éducation','التعليم','Educación'],Entertainment:['Loisirs','الترفيه','Ocio'],Bills:['Factures','الفواتير','Facturas'],Family:['Famille','العائلة','Familia'],Other:['Autre','أخرى','Otros']};
const iso=()=>{const d=new Date;return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)},uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
let S,db,view='dash',ym=iso().slice(0,7);
const fresh=()=>({lang:L.includes(navigator.language.slice(0,2))?navigator.language.slice(0,2):'en',cur:'USD',months:{},rinc:[],rcom:[],goals:[]});
const t=k=>T[k]?T[k][L.indexOf(S.lang)]:k,cat=c=>CN[c]&&S.lang!=='en'?CN[c][L.indexOf(S.lang)-1]:c;
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const money=(n,c=S.cur)=>new Intl.NumberFormat(S.lang+'-u-nu-latn',{style:'currency',currency:c}).format(n);
const idb=()=>new Promise((ok,no)=>{const r=indexedDB.open('budget',1);r.onupgradeneeded=()=>r.result.createObjectStore('s');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const store=()=>db.transaction('s','readwrite').objectStore('s').put(S,'state');
const btn=(a,id,label,cls='')=>`<button class="${cls}" data-a="${a}" data-id="${esc(id)}">${label}</button>`;
const row=(title,sub,amt,actions,cls='')=>`<li class="${cls}"><div><b>${esc(title)}</b><small>${sub}</small></div><strong>${amt}</strong><span>${actions}</span></li>`;
const list=a=>a.length?`<ul>${a.join('')}</ul>`:`<p class="empty">${t('empty')}</p>`;
const stat=(k,v,c='')=>`<div class="stat ${c}"><small>${t(k)}</small><b>${money(v)}</b></div>`;
const bar=(label,v,max,c=S.cur)=>`<div class="bar"><span>${esc(label)}</span><span>${money(v,c)}</span><progress value="${Math.max(0,v)}" max="${max||1}"></progress></div>`;
const group=(a,k)=>Object.entries(a.filter(x=>x.cur===S.cur).reduce((o,x)=>(o[x[k]]=(o[x[k]]||0)+x.amt,o),{}));

const V={
dash(M,s){const w=[],today=iso();
 if(s.remain<0)w.push(['wshort','red']);
 const spend=s.exp-s.paid,room=s.start+s.inc-s.paid-s.unpaid-s.target;
 if(today.startsWith(ym)&&spend>0&&spend/Math.max(room,1)>s.day/s.days+.1)w.push(['wfast','red']);
 if(s.target&&s.remain<s.target-s.saved)w.push(['wsave','yellow']);
 const due=M.com.filter(c=>!c.paid&&(new Date(c.date)-new Date(today))/864e5<=3);
 return `<section class="hero ${s.remain<0?'red':''}"><small>${t('safe')}</small><b>${money(s.safe)}</b>${btn('exp','',t('addexp'),'main')}</section>
 ${w.map(x=>`<p class="warn ${x[1]}">${t(x[0])}</p>`).join('')}${due.length?`<p class="warn yellow">${t('wdue')} ${due.map(c=>esc(c.name)).join(', ')}</p>`:''}
 <div class="grid">${stat('inc',s.inc)}${stat('exp',s.exp)}${stat('avail',s.avail,s.avail<0?'red':'green')}${stat('remain',s.remain,s.remain<0?'red':'green')}${stat('unpaid',s.unpaid,'yellow')}${stat('paid',s.paid,'green')}${stat('sav',s.saved)}${stat('target',s.target)}</div>
 ${btn('budget','',t('budget'))}${[...M.inc,...M.exp,...M.com].some(x=>x.cur!==S.cur)?`<p>${t('other')}</p>`:''}`},
inc(M){return btn('inc','',t('add'),'main')+list(M.inc.map(i=>row(i.name,`${esc(i.type)} · ${i.date}`,money(i.amt,i.cur),btn('inc',i.tid,t('edit'))+btn('delinc',i.tid,t('del')))))},
exp(M){return btn('exp','',t('add'),'main')+list([...M.exp].sort((a,b)=>b.date.localeCompare(a.date)).map(e=>row(e.name,`${esc(cat(e.cat))} · ${e.date} ${esc(e.note||'')}`,money(e.amt,e.cur),e.auto?t('paid'):btn('exp',e.id,t('edit'))+btn('delexp',e.id,t('del')))))},
com(M){return btn('com','',t('add'),'main')+list(M.com.map(c=>{const r=S.rcom.find(x=>x.id===c.tid);let info=`${c.date} · ${c.paid?t('paid')+' '+c.paid:t('unpaid')}`,more='';
 if(r&&r.total){const p=Core.loanPaid(S,r),rem=Math.max(0,r.total-p);info+=`<br>${t('total')}: ${money(r.total,r.cur)} · ${t('paid')}: ${money(p,r.cur)}<br>${t('balance')}: ${money(rem,r.cur)} · ${Math.ceil(rem/r.amt)} ${t('left')}`;if(rem)more=btn('extra',c.tid,t('extra'))}
 return row(c.name,info,money(c.amt,c.cur),(c.paid?btn('unpay',c.tid,t('undo')):btn('pay',c.tid,t('pay'),'main'))+more+(r?btn('com',c.tid,t('edit'))+btn('delcom',c.tid,t('del')):''),c.paid?'green':'yellow')}))},
sav(){return btn('goal','',t('add'),'main')+list(S.goals.map(g=>{const v=(g.init||0)+g.moves.reduce((a,m)=>a+m.amt,0);return row(g.name,`${g.date||''} · ${t('contrib')}: ${money(g.monthly||0,g.cur)}<progress value="${v}" max="${g.amt}"></progress>`,`${money(v,g.cur)} / ${money(g.amt,g.cur)}`,btn('move',g.id,t('move'),'main')+btn('goal',g.id,t('edit'))+btn('delgoal',g.id,t('del')))}))},
rep(M,s){const year=Object.keys(S.months).filter(k=>k.startsWith(ym.slice(0,4))&&k<=iso().slice(0,7)).sort(),ys=year.map(k=>[k,Core.totals(S,k,S.cur,iso())]);
 const sum=k=>ys.reduce((a,x)=>a+x[1][k],0);
 return `<div class="grid">${stat('inc',s.inc)}${stat('exp',s.exp)}${stat('paid',s.paid)}${stat('unpaid',s.unpaid)}${stat('sav',s.saved)}${stat('avail',s.avail)}</div>
 <h2>${t('cat')}</h2>${group(M.exp,'cat').map(([k,v])=>bar(cat(k),v,s.exp)).join('')}<h2>${t('inc')}</h2>${group(M.inc,'name').map(([k,v])=>bar(k,v,s.inc)).join('')}
 <h2>${t('yearly')} ${ym.slice(0,4)}</h2><div class="scroll"><table><tr><th></th><th>${t('inc')}</th><th>${t('exp')}</th><th>${t('sav')}</th><th>${t('avail')}</th></tr>${ys.map(([k,x])=>`<tr><th>${k}</th>${['inc','exp','saved','avail'].map(f=>`<td>${money(x[f])}</td>`).join('')}</tr>`).join('')}<tr><th>Σ</th><td>${money(sum('inc'))}</td><td>${money(sum('exp'))}</td><td>${money(sum('saved'))}</td><td></td></tr></table></div>${btn('csv','',t('csv'))}${native()?'':btn('print','',t('print'))}`},
set(){const sel=(a,opts,val)=>`<label>${t(a)}<select data-s="${a}">${opts.map(o=>`<option ${o===val?'selected':''}>${o}</option>`).join('')}</select></label>`;
 return sel('lang',L,S.lang)+sel('cur',CURS,S.cur)+btn('backup','',t('backup'))+`<label>${t('restore')}<input type="file" accept=".json" id="file"></label>`+btn('csv','',t('csv'))+btn('demo','',t('demo'))}
};
function render(){const d=document.documentElement;d.lang=S.lang;d.dir=S.lang==='ar'?'rtl':'ltr';
 const s=Core.totals(S,ym,S.cur,iso()),M=S.months[ym];
 $('#month').value=ym;$('h1').textContent=t(view);$('#app').innerHTML=V[view](M,s);
 $('nav').innerHTML=Object.keys(V).map(k=>btn('go',k,t(k),k===view?'on':'')).join('');store()}

function form(fields,vals,done){const d=$('dialog');
 d.innerHTML=`<form method="dialog">${fields.map(([k,type,req,opts])=>{const v=esc(vals[k]??'');return `<label>${t(k)}${type==='select'?`<select name="${k}">${opts.map(o=>`<option value="${o}" ${o===vals[k]?'selected':''}>${esc(k==='freq'?t(o):o)}</option>`).join('')}</select>`:`<input name="${k}" type="${type}" value="${v}" ${type==='number'?`step="0.01" ${k==='move'||k==='start'?'':'min="0"'}`:''} ${opts?'list="dl"':''} ${req?'required':''}>${opts?`<datalist id="dl">${opts.map(o=>`<option value="${esc(o)}">`).join('')}</datalist>`:''}`}</label>`}).join('')}<button class="main" value="ok">${t('save')}</button><button value="no" formnovalidate>${t('cancel')}</button></form>`;
 d.returnValue='';d.onclose=()=>{if(d.returnValue!=='ok')return;const o=Object.fromEntries(new FormData(d.querySelector('form')));
  for(const[k,type]of fields)if(type==='number')o[k]=+o[k]||0;done(o);render()};d.showModal()}
// rebuild current and later months after a template changes; paid items stay
function resync(id,key){const now=iso().slice(0,7);for(const[k,m]of Object.entries(S.months))if(k>=now||k===ym)m[key]=m[key].filter(x=>x.tid!==id||x.paid)}
const C=()=>['cur','select',0,CURS];
function template(kind,id){const isInc=kind==='inc',arr=isInc?S.rinc:S.rcom,old=arr.find(x=>x.id===id);
 const v=old?{...old,balance:old.total?Math.max(0,old.total-Core.loanPaid(S,old)):'',inst:''}:{cur:S.cur,freq:'monthly',date:ym===iso().slice(0,7)?iso():ym+'-01'};
 const f=[['name','text',1],['amt','number',1],C(),['date','date',1],['freq','select',0,FREQ],...(isInc?[['type','text',0,['Salary','Business','Freelance','Rental','Gift','Other']]]:[['end','date'],['total','number'],['balance','number'],['inst','number']]),['note','text']];
 form(f,v,o=>{if(o.inst)o.amt=o.inst;if(o.amt<=0)return alert(t('bad'));if(!isInc){const inApp=old?Core.loanPaid(S,old)-(old.before||0):0;o.before=o.total?Math.max(0,o.total-(old?o.balance:o.balance||o.total)-inApp):0;delete o.balance}
  const item={...old,...o,id:old?old.id:uid()};old?arr[arr.indexOf(old)]=item:arr.push(item);resync(item.id,isInc?'inc':'com')})}
const native=()=>window.Capacitor?.isNativePlatform?.();
async function download(name,text,type){
 if(native()){const{Filesystem,Share}=Capacitor.Plugins;try{const f=await Filesystem.writeFile({path:name,data:text,directory:'CACHE',encoding:'utf8'});await Share.share({title:name,files:[f.uri]})}catch(e){if(!/cancel/i.test(e.message))alert(e.message)}return}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click()}
const A={
go:id=>view=id,inc:id=>template('inc',id),com:id=>template('com',id),
delinc:id=>{S.rinc=S.rinc.filter(x=>x.id!==id);resync(id,'inc')},delcom:id=>{S.rcom=S.rcom.filter(x=>x.id!==id);resync(id,'com')},
pay:id=>Core.pay(S,ym,id,iso().startsWith(ym)?iso():S.months[ym].com.find(c=>c.tid===id).date),unpay:id=>Core.unpay(S,ym,id),
extra:id=>{const r=S.rcom.find(x=>x.id===id);form([['amt','number',1]],{},o=>{const a=Math.min(o.amt,r.total-Core.loanPaid(S,r));if(a>0){S.months[ym].exp.push({id:uid(),name:r.name+' +',amt:a,cur:r.cur,cat:'Bills',date:iso().startsWith(ym)?iso():ym+'-01',loan:id});resync(id,'com')}})},
exp:id=>{const M=S.months[ym],old=M.exp.find(e=>e.id===id);
 form([['amt','number',1],['name','text',1],['cat','text',1,[...new Set([...CATS,...Object.values(S.months).flatMap(m=>m.exp.map(e=>e.cat))])]],['date','date',1],C(),['note','text']],old||{cur:S.cur,cat:'Food',date:iso().startsWith(ym)?iso():ym+'-01'},o=>{if(o.amt<=0)return alert(t('bad'));if(old)M.exp=M.exp.filter(e=>e!==old);Core.ensure(S,o.date.slice(0,7)).exp.push({...old,...o,id:old?old.id:uid()});ym=o.date.slice(0,7)})},
delexp:id=>S.months[ym].exp=S.months[ym].exp.filter(e=>e.id!==id),
budget:()=>{const M=S.months[ym];form([['start','number'],['target','number']],{start:M.start[S.cur],target:M.target[S.cur]},o=>{M.start[S.cur]=o.start;M.target[S.cur]=o.target})},
goal:id=>{const old=S.goals.find(g=>g.id===id);form([['name','text',1],['amt','number',1],C(),['current','number'],['date','date'],['contrib','number']],old?{...old,current:old.init,contrib:old.monthly}:{cur:S.cur},o=>{if(o.amt<=0)return alert(t('bad'));const g={moves:[],...old,name:o.name,amt:o.amt,cur:o.cur,date:o.date,init:o.current,monthly:o.contrib,id:old?old.id:uid()};old?S.goals[S.goals.indexOf(old)]=g:S.goals.push(g)})},
move:id=>{const g=S.goals.find(x=>x.id===id);form([['move','number',1]],{move:g.monthly},o=>g.moves.push({date:iso().startsWith(ym)?iso():ym+'-01',amt:Math.max(o.move,-(g.init+g.moves.reduce((a,m)=>a+m.amt,0)))}))},
delgoal:id=>S.goals=S.goals.filter(g=>g.id!==id),
backup:()=>download('budget-backup-'+iso()+'.json',JSON.stringify(S),'application/json'),
csv:()=>{const q=v=>{let s=String(v??'');if(/^[=+\-@]/.test(s)&&isNaN(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'},r=[['month','kind','name','category','date','amount','currency','status']];
 for(const[k,m]of Object.entries(S.months).sort()){for(const i of m.inc)r.push([k,'income',i.name,i.type,i.date,i.amt,i.cur]);for(const e of m.exp)r.push([k,'expense',e.name,e.cat,e.date,e.amt,e.cur]);for(const c of m.com)r.push([k,'commitment',c.name,'',c.date,c.amt,c.cur,c.paid?'paid':'unpaid'])}
 for(const g of S.goals)for(const v of g.moves)r.push([v.date.slice(0,7),'saving',g.name,'',v.date,v.amt,g.cur]);
 download('budget.csv','\ufeff'+r.map(x=>x.map(q).join(',')).join('\n'),'text/csv')},
print:()=>window.print(),
demo:()=>{const{lang,cur}=S,d=ym+'-';S={...fresh(),lang,cur};
 S.rinc=[{id:'i1',name:'Salary',amt:3000,cur,type:'Salary',date:d+'01',freq:'monthly'},{id:'i2',name:'Freelance',amt:400,cur,type:'Freelance',date:d+'12',freq:'once'}];
 S.rcom=[{id:'c1',name:'Rent',amt:900,cur,date:d+'05',freq:'monthly'},{id:'c2',name:'Car loan',amt:250,cur,date:d+'20',freq:'monthly',total:9000,before:3000},{id:'c3',name:'Internet',amt:35,cur,date:d+'25',freq:'monthly'}];
 S.goals=[{id:'g1',name:'Emergency fund',amt:5000,cur,init:1200,monthly:200,moves:[]}];
 const M=Core.ensure(S,ym);M.target[cur]=300;Core.pay(S,ym,'c1',d+'05');M.exp.push({id:'e1',name:'Groceries',amt:120,cur,cat:'Food',date:d+'08'},{id:'e2',name:'Bus pass',amt:40,cur,cat:'Transport',date:d+'02'})}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;if((a.startsWith('del')||a==='demo')&&!confirm(t('sure')))return;A[a](b.dataset.id);if(!$('dialog').open)render()});
document.addEventListener('change',async e=>{const x=e.target;
 if(x.id==='month'&&x.value)ym=x.value;else if(x.dataset.s)S[x.dataset.s]=x.value;
 else if(x.id==='file'){try{const o=JSON.parse(await x.files[0].text());const ok=o&&L.includes(o.lang)&&CURS.includes(o.cur)&&[o.rinc,o.rcom,o.goals].every(Array.isArray)&&Object.entries(o.months).every(([k,m])=>/^\d{4}-\d\d$/.test(k)&&[m.inc,m.exp,m.com].every(a=>Array.isArray(a)&&a.every(i=>Number.isFinite(i.amt)&&/^\d{4}-\d\d-\d\d$/.test(i.date)&&CURS.includes(i.cur))));if(!ok)throw 0;if(!confirm(t('sure')))return;S=o}catch{return alert(t('bad'))}}else return;render()});
(async()=>{db=await idb();S=await new Promise(ok=>{const r=db.transaction('s').objectStore('s').get('state');r.onsuccess=()=>ok(r.result||fresh())});
 // create every month since the last visit so history has no gaps
 let k=Object.keys(S.months).filter(k=>k<ym).sort().pop();while(k&&k<ym){const[y,m]=k.split('-').map(Number);k=m===12?`${y+1}-01`:`${y}-${String(m+1).padStart(2,'0')}`;Core.ensure(S,k)}
 navigator.storage?.persist?.();render()})();
if('serviceWorker'in navigator&&!native())navigator.serviceWorker.register('sw.js');
