const Core={
 occ(t,ym){const s=t.date.slice(0,7);if(ym<s||(t.end&&ym>t.end.slice(0,7)))return 0;
  if(t.freq==='monthly')return 1;if(t.freq==='yearly')return ym.slice(5)===s.slice(5)?1:0;
  if(t.freq==='weekly'){const[y,m]=ym.split('-').map(Number);let n=0;for(let d=1;d<=new Date(y,m,0).getDate();d++){const k=ym+'-'+String(d).padStart(2,'0');if(k>=t.date&&(!t.end||k<=t.end)&&new Date(y,m-1,d).getDay()===new Date(t.date+'T00:00').getDay())n++}return n}
  return ym===s?1:0},
 loanPaid(S,t){let p=t.before||0;for(const m of Object.values(S.months))for(const e of m.exp)if(e.loan===t.id)p+=e.amt;return p},
 ensure(S,ym){const M=S.months[ym]||(S.months[ym]={start:{},target:{},inc:[],exp:[],com:[]});
  for(const[list,key]of[[S.rinc,'inc'],[S.rcom,'com']])for(const t of list){const n=this.occ(t,ym);if(!n||M[key].some(x=>x.tid===t.id))continue;
   let amt=t.amt*n;if(t.total){amt=Math.min(amt,t.total-this.loanPaid(S,t));if(amt<=0)continue}
   const day=Math.min(+t.date.slice(8),new Date(+ym.slice(0,4),+ym.slice(5),0).getDate());
   M[key].push({tid:t.id,name:t.name+(n>1?' ×'+n:''),amt,cur:t.cur,date:ym+'-'+String(day).padStart(2,'0'),type:t.type})}
  return M},
 pay(S,ym,tid,date){const M=S.months[ym],c=M.com.find(x=>x.tid===tid);if(!c||c.paid)return false;const t=S.rcom.find(x=>x.id===tid);
  if(t&&t.total){c.amt=Math.min(c.amt,t.total-this.loanPaid(S,t));if(c.amt<=0)return false}
  c.paid=date;M.exp.push({id:'pay-'+tid+ym,name:c.name,amt:c.amt,cur:c.cur,cat:'Bills',date,loan:tid,auto:1});return true},
 unpay(S,ym,tid){const M=S.months[ym];delete M.com.find(x=>x.tid===tid).paid;M.exp=M.exp.filter(e=>e.id!=='pay-'+tid+ym)},
 totals(S,ym,cur,today){const M=this.ensure(S,ym),sum=a=>Math.round(a.filter(x=>x.cur===cur).reduce((s,x)=>s+x.amt,0)*100)/100;
  const inc=sum(M.inc),exp=sum(M.exp),paid=sum(M.com.filter(c=>c.paid)),unpaid=sum(M.com.filter(c=>!c.paid));
  const saved=sum(S.goals.flatMap(g=>g.moves.filter(v=>v.date.startsWith(ym)).map(v=>({amt:v.amt,cur:g.cur}))));
  const start=M.start[cur]||0,target=M.target[cur]||0,avail=start+inc-exp-saved,remain=avail-unpaid;
  const days=new Date(+ym.slice(0,4),+ym.slice(5),0).getDate(),day=today.startsWith(ym)?+today.slice(8):today.slice(0,7)>ym?days:0;
  const left=today.startsWith(ym)?days-day+1:day?0:days;
  return{inc,exp,paid,unpaid,saved,start,target,avail,remain,days,day,safe:left?Math.max(0,remain-Math.max(0,target-saved))/left:0}}
};
if(typeof module!=='undefined')module.exports=Core;
