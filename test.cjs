const assert=require('node:assert/strict'),E=require('./engine.js');
const make=(ps,turn=0,ply=0,ring=0)=>({turn,ply,ring,over:false,winner:null,pieces:ps.map(([p,id,x,y,shield=false,spark=false,stun=false])=>({p,id,key:p+id,x,y,shield,spark,stun})),last:[],history:[]});
let s=make([[0,'P',1,2,false,true],[1,'O',2,2,true],[1,'R',4,4]]);
s=E.apply(s,{key:'0P',x:2,y:2});assert.equal(E.at(s,2,2).shield,false);assert.equal(E.at(s,1,2).id,'P');
s=make([[0,'R',1,2],[1,'O',2,2],[1,'P',0,0]]);s=E.apply(s,{key:'0R',x:2,y:2});assert.equal(E.at(s,4,2).id,'O');
s=make([[0,'R',2,2],[1,'P',3,2],[1,'O',0,0]]);s=E.apply(s,{key:'0R',x:3,y:2});assert.equal(s.pieces.some(p=>p.id==='P'),false);
s=make([[0,'P',1,2,false,true],[1,'O',2,2],[1,'R',4,4]]);s=E.apply(s,{key:'0P',x:2,y:2});assert.equal(E.at(s,3,2).stun,true);assert(!E.moves(s).some(m=>m.key==='1O'));
s=E.apply(s,E.moves(s)[0]);assert.equal(s.pieces.find(p=>p.key==='1O').stun,false);
s=make([[0,'N',1,2],[1,'O',2,2],[1,'R',3,2]]);s=E.apply(s,{key:'0N',x:2,y:2});assert.equal(E.at(s,3,2).id,'O');assert.equal(E.at(s,4,2).id,'R');
s=make([[0,'P',1,2],[1,'O',4,4]],0,11);s=E.apply(s,{key:'0P',x:2,y:2});assert.equal(s.ring,1);assert.equal(s.winner,0);
s=make([[0,'P',1,2],[1,'O',3,2]],0,23,1);s=E.apply(s,{key:'0P',x:2,y:2});assert.equal(s.winner,0);
assert.throws(()=>E.fresh(['O','O','P']));
s=make([[0,'N',1,2],[1,'P',2,2],[1,'O',3,2,true]]);s=E.apply(s,{key:'0N',x:2,y:2});assert.equal(E.at(s,3,2).shield,false);assert.equal(E.at(s,2,2).id,'P');
s=make([[0,'P',2,2,false,false,true],[1,'O',3,2]]);assert.deepEqual(E.moves(s),[{pass:true}]);s=E.apply(s,{pass:true});assert.equal(s.pieces[0].stun,false);
s=E.fresh();assert.throws(()=>E.apply(s,{key:'1P',x:2,y:1}));assert.throws(()=>E.apply(s,{key:'0P',x:2,y:0}));
let seed=4334;const rng=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/2**32};
function simulate(a,b,n){let count=[0,0,0],first=[0,0,0],length=0;for(let i=0;i<n;i++){let roster=E.units.filter((_,idx)=>idx!==i%4).map(x=>x.id),starter=i%2;let s=E.fresh(roster,starter);while(!s.over){let m=E.ai(s,s.turn===0?a:b,rng);assert(E.moves(s).some(x=>E.eq(x,m)));s=E.apply(s,m);assert.equal(new Set(s.pieces.map(p=>p.x+','+p.y)).size,s.pieces.length);assert(s.pieces.every(p=>E.inside(s,p.x,p.y)));assert(s.ply<=24)}count[s.winner===-1?2:s.winner]++;first[s.winner===-1?2:+(s.winner!==starter)]++;length+=s.ply}return {count,first,mean:length/n}}
console.log('Random mirrored',simulate('easy','easy',4000));console.log('Normal/Easy',simulate('normal','easy',500));console.log('Hard/Normal',simulate('hard','normal',180));console.log('PASS');
