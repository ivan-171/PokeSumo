(function(root,factory){const e=factory();if(typeof module==='object')module.exports=e;else root.Sumo=e})(globalThis,()=>{
const units=[
{id:'O',name:'Onix',power:'Roca firme',desc:'Bloquea el primer empujón que recibe.'},
{id:'P',name:'Pikachu',power:'Chispa',desc:'Su primer empujón aturde al rival durante su siguiente turno.'},
{id:'R',name:'Rapidash',power:'Embestida',desc:'Empuja hasta dos casillas si el camino está libre.'},
{id:'N',name:'Snorlax',power:'Avalancha',desc:'Puede desplazar una fila de rivales a la vez.'}
],byId=Object.fromEntries(units.map(u=>[u.id,u]));
const dirs=[[0,-1],[1,0],[0,1],[-1,0]],at=(s,x,y)=>s.pieces.find(p=>p.x===x&&p.y===y),inside=(s,x,y)=>x>=s.ring&&x<5-s.ring&&y>=s.ring&&y<5-s.ring;
function fresh(roster=['O','P','R'],first=0){if(roster.length!==3||new Set(roster).size!==3||!roster.every(id=>byId[id]))throw Error('Equipo inválido');return {turn:first,ply:0,ring:0,over:false,winner:null,pieces:[0,1].flatMap(p=>roster.map((id,i)=>({key:p+id,id,p,x:i+1,y:p===0?4:0,shield:id==='O',spark:id==='P',stun:false}))),last:[],history:[]}}
function checkMove(s,p,dx,dy){if(p.p!==s.turn||p.stun)return false;const x=p.x+dx,y=p.y+dy;if(!inside(s,x,y))return false;const target=at(s,x,y);if(!target)return true;if(target.p===p.p)return false;
// Shield absorbs a shove regardless of whether a wall is behind it.
if(target.shield)return true;
let nx=x+dx,ny=y+dy;if(p.id==='N'){while(inside(s,nx,ny)){const q=at(s,nx,ny);if(!q)return true;if(q.p===p.p)return false;if(q.shield)return true;nx+=dx;ny+=dy}return true}
return !inside(s,nx,ny)||!at(s,nx,ny)}
function moves(s){if(s.over)return [];let out=[];for(const p of s.pieces)for(const [dx,dy] of dirs)if(checkMove(s,p,dx,dy))out.push({key:p.key,x:p.x+dx,y:p.y+dy});return out.length?out:[{pass:true}]}
const eq=(a,b)=>a?.pass?!!b?.pass:a?.key===b?.key&&a?.x===b?.x&&a?.y===b?.y;
function apply(s,m){if(!moves(s).some(a=>eq(a,m)))throw Error('Jugada ilegal');const t={...s,pieces:s.pieces.map(p=>({...p})),last:[],history:[...s.history,m]},side=s.turn;
const say=x=>t.last.push(x);function kick(q){t.pieces=t.pieces.filter(k=>k!==q);say(byId[q.id].name+' salió de la arena.')}
function shift(q,dx,dy,distance){for(let i=0;i<distance;i++){let x=q.x+dx,y=q.y+dy;if(!inside(t,x,y)){kick(q);return}if(at(t,x,y))return;q.x=x;q.y=y}}
if(m.pass)say('Sin acciones disponibles. Pasa el turno.');else{
let p=t.pieces.find(q=>q.key===m.key),dx=m.x-p.x,dy=m.y-p.y,target=at(t,m.x,m.y);if(!target){p.x=m.x;p.y=m.y;say(byId[p.id].name+' avanzó.')}else{
let chain=[target];if(p.id==='N'){let x=target.x+dx,y=target.y+dy,q;while(inside(t,x,y)&&(q=at(t,x,y))&&q.p!==p.p){chain.push(q);if(q.shield)break;x+=dx;y+=dy}}
let shield=chain.find(q=>q.shield);if(shield){shield.shield=false;say('Onix resistió el golpe. Su escudo se agotó.')}else{
for(let j=chain.length-1;j>=0;j--)shift(chain[j],dx,dy,p.id==='R'?2:1);
p.x=m.x;p.y=m.y;say(byId[p.id].name+' empujó a '+byId[target.id].name+'.');
if(p.spark&&t.pieces.includes(target)){p.spark=false;target.stun=true;say('¡Chispa! '+byId[target.id].name+' no podrá moverse en su turno.')}
}}}
for(const p of t.pieces)if(p.p===side)p.stun=false;
t.ply++;t.turn=1-side;
function finish(){let a=t.pieces.filter(q=>q.p===0).length,b=t.pieces.filter(q=>q.p===1).length;if(!a||!b){t.over=true;t.winner=a===b?-1:a?0:1;return true}return false}
if(!finish()&&[12,24].includes(t.ply)){const prior=[0,1].map(side=>t.pieces.filter(q=>q.p===side).length);t.ring++;say(t.ring===1?'¡La arena se reduce!':'¡Último círculo!');for(const p of [...t.pieces])if(!inside(t,p.x,p.y))kick(p);finish();if(t.over&&t.winner===-1&&prior[0]!==prior[1]){t.winner=prior[0]>prior[1]?0:1;say('Desempate: más luchadores antes del cierre.')}}
return t}
function evaluate(s,p){if(s.over)return s.winner===-1?0:s.winner===p?1000-s.ply:-1000+s.ply;
const closing=12-(s.ply%12);let values=[0,0];for(const q of s.pieces){let d=Math.abs(2-q.x)+Math.abs(2-q.y),edge=Math.min(q.x-s.ring,4-s.ring-q.x,q.y-s.ring,4-s.ring-q.y);
values[q.p]+=30+(q.shield?3:0)+(q.spark?2:0)-(q.stun?3:0)-d*(closing<=4?3:1.5)+edge*2;
for(const [dx,dy] of dirs){let e=at(s,q.x+dx,q.y+dy);if(e&&e.p!==q.p){let nx=q.x+2*dx,ny=q.y+2*dy;if(!inside(s,nx,ny)&&!e.shield)values[q.p]+=5;else if(!at(s,nx,ny))values[q.p]+=1;}}
}return values[p]-values[1-p]}
function ai(s,level='normal',rng=Math.random){const opts=moves(s);if(!opts.length)return null;const pick=a=>a[Math.floor(rng()*a.length)];if(level==='easy'||(level==='normal'&&rng()<.28))return pick(opts);const p=s.turn;
function search(t,depth,alpha,beta){if(!depth||t.over)return evaluate(t,p);const branches=moves(t).map(m=>apply(t,m));const max=t.turn===p;branches.sort((a,b)=>(evaluate(b,p)-evaluate(a,p))*(max?1:-1));let best=max?-Infinity:Infinity;
for(const b of branches){const v=search(b,depth-1,alpha,beta);if(max){best=Math.max(best,v);alpha=Math.max(alpha,best)}else{best=Math.min(best,v);beta=Math.min(beta,best)}if(alpha>=beta)break}return best}
let best=-Infinity,choice=opts[0];for(const m of opts){const v=search(apply(s,m),level==='hard'?2:0,-Infinity,Infinity)+rng()*.05;if(v>best){best=v;choice=m}}return choice}
return {units,byId,fresh,moves,apply,inside,at,eq,evaluate,ai};
});
