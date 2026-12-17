const C=require('./www/js/core.js'),a=require('assert');
const S={months:{},rinc:[{id:'i',name:'S',amt:1000,cur:'USD',date:'2026-12-01',freq:'monthly'}],rcom:[{id:'c',name:'Loan',amt:200,cur:'USD',date:'2026-12-31',freq:'monthly',total:500,before:0}],goals:[]};
C.ensure(S,'2026-12');a(C.pay(S,'2026-12','c','2026-12-10'));a(!C.pay(S,'2026-12','c','2026-12-10'));
let t=C.totals(S,'2026-12','USD','2026-12-17');a.equal(t.exp,200);a.equal(t.remain,800);
C.ensure(S,'2027-01');a(!S.months['2027-01'].com[0].paid);a.equal(S.months['2027-01'].com[0].date,'2027-01-31');
C.pay(S,'2027-01','c','2027-01-02');C.ensure(S,'2027-02');C.pay(S,'2027-02','c','2027-02-02');a.equal(S.months['2027-02'].exp[0].amt,100);
C.ensure(S,'2027-03');a.equal(S.months['2027-03'].com.length,0);a(S.months['2026-12'].com[0].paid);console.log('All tests passed')
