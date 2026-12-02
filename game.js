const slug=s=>String(s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const px=(k,id,o)=>o||IMGDIR[k]+id+IMGEXT;
const bgOf=(k,id)=>{let it,cl;try{if(k==='classes')it=CLASSES[id],cl=it;else if(k==='cards')it=CARDS[id],cl=CLASSES[it.c];else if(k==='relics')it=RELICS[id],cl=CLASSES[it.cls];else if(k==='potions')it=POTIONS[id];else if(k==='events')it=EVENTS.find(e=>slug(e.t)===id)}catch(_){}return String((it&&it.bg)||(cl&&cl.bg)||'').replace(/[";<>]/g,'')},pic=(k,id,o,c)=>`<span class="pic ${c||''}" style="${bgOf(k,id)?'background-color:'+bgOf(k,id)+';':''}background-image:url('${encodeURI(px(k,id,o)).replace(/'/g,'%27')}')"></span>`;
const ico=k=>pic('status',k,null,'ic');
const $=document.getElementById('app'),show=h=>$.innerHTML=h,toast=m=>{const t=document.getElementById('t');t.innerHTML=m;t.style.opacity=1;setTimeout(()=>t.style.opacity=0,2000)};
const sh=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.random()*i|0;i--;[a[i],a[j]]=[a[j],a[i]]}return a},rnd=a=>a[Math.random()*a.length|0];
const KW={unp:'Unplayable',inn:'Innate',ret:'Retain',eth:'Ethereal',eternal:'Eternal',ex:'Exhaust'};
const CN=L=>[].concat(L).map(x=>CARDS[x]?CARDS[x].n:x).join(', ');
// DAMAGE ON CARDS: while your hand is drawn, DC = {a: you, o: the enemy}. Damage numbers on cards then include everything that changes a hit (Strength, Sap, Mark, Inspiration, your Weak, the enemy's Vulnerable, Forge bonuses). Enemy Block is NOT counted.
let DC=null;
const SMUL=s=>Math.max(0,1+(CFG.strPct||0)*(s||0)); // Strength = +CFG.strPct (10%) damage per point, on the card's base damage (Mark and Inspiration stay flat)
const hitD=(bs,c)=>{const a=c.a,o=c.o;let d=Math.round(bs*SMUL(a.str||0))+(o.mk||0)+(a.ins||0);if(a.weak)d*=.75;if(o.vuln)d*=1.5;return Math.max(0,d|0)}; // same formula the engine uses for every hit
const dmgNum=(f,c)=>{const n=f.hits||1,per=c?hitD((f.dmg||0)+(f.fbonus?Math.floor((c.a.fo||0)*f.fbonus):0),c):f.dmg;return n>1?`${per} x${n} (${per*n})`:`${per}`};
const dmgLine=(f,c,h)=>{const s=dmgNum(f,c);return `Deal ${c&&h?'<strong>'+s+'</strong>':s} damage`};
const desc=(f,h,c=DC)=>{const W=(c,s)=>h?
  `<span class=${c}>${s}</span>`:
  s,K=a=>a.filter(k=>f[k]).map(k=>h?`<span class=kw>${KW[k]}</span>`:KW[k]).join(h?'':'. '),n=f.nrg,i=(e,t)=>h?ico(e)+' '+t:t,SN={str:['str','Strength'],blk:['blk','Block'],vuln:['vuln','Vulnerable'],weak:['weak','Weak'],poi:['poi','Poison']},RD=r=>{const L=[].concat(r.from||[]),k=r.n||1,sp=L.length&&L.every(x=>CARDS[x]&&CARDS[x].c==='spell'),wp=L.length&&L.every(x=>CARDS[x]&&CARDS[x].fx.wpn),t=`Create ${k} random ${r.uniq?'different ':''}${sp?'spell':wp?'weapon':'card'}${k>1?'s':''} ${{p:'in draw pile',t:'on top of draw pile',d:'in discard pile'}[r.to]||'in hand'}`;return h?`<span class=m title="${esc('Could be: '+CN(L))}">${i('rand',t)}</span>`:t},X=(o,me)=>o?Object.keys(SN).filter(k=>o[k]).map(k=>{const g=k==='str'||k==='blk';return W(me?g?'m':'l':g?'l':'e',i(SN[k][0],`${me?'You':'Enemy'} ${(g?'gain':'get')+(me?'':'s')} ${o[k]} ${SN[k][1]}`))}):[];
 return [K(['unp','inn','ret','eth','eternal']),f.dmg&&W('e',i('dmg',dmgLine(f,c,h))),f.blk&&W('m',i('blk',`You gain ${f.blk} Block`)),f.str&&W('m',i('str',`You gain ${f.str} Strength`)),f.vuln&&W('e',i('vuln',`Enemy gets ${f.vuln} Vulnerable`)),f.weak&&W('e',i('weak',`Enemy gets ${f.weak} Weak`)),f.poi&&W('e',i('poi',`Enemy gets ${f.poi} Poison`)),f.heal&&W('m',i('heal',`You heal ${f.heal}`)),f.draw&&W('m',i('draw',`You draw ${f.draw}`)),n>0&&W('m',i('nrg',`You gain ${n} Energy`)),n<0&&W('l',i('nrg',`You lose ${-n} Energy`)),f.lose&&W('l',i('lose',`You lose ${f.lose} HP`)),f.nx&&W('n',i('nx','Next turn: '+desc(f.nx,0,null))),f.gpot&&W('m',i('create','Gain a random potion')),f.disc&&W('l',i('disc',`Discard ${f.disc} card${f.disc>1?'s':''}`)),f.add&&W('m',i('create','Create in hand: '+CN(f.add))),f.addp&&W('m',i('create','Shuffle into draw pile: '+CN(f.addp))),f.addt&&W('m',i('create','Put on top of draw pile: '+CN(f.addt))),f.addd&&W('m',i('create','Add to discard pile: '+CN(f.addd))),...[].concat(f.rand||[]).map(RD),f.foe&&f.foe.nrg&&W(f.foe.nrg<0?'e':'l',i('nrg',f.foe.nrg<0?`Enemy loses ${-f.foe.nrg} Energy next turn`:`Enemy gains ${f.foe.nrg} Energy next turn`)),...X(f.me,1),...X(f.foe,0),f.sly&&W('n',i('sly','Sly: '+desc(f.sly,0,c))),f.eot&&W('l',i('eot','End of turn, if in hand: '+desc(f.eot,0,null))),f.gold&&W(f.gold>0?'m':'l',i('gold',(f.gold>0?'You gain ':'You lose ')+Math.abs(f.gold)+' gold')),f.debt&&W('l',i('gold','You pay '+f.debt+' gold (any you cannot pay is taken as max HP)')),f.od&&W('n',i('draw','When drawn: '+desc(f.od,0,null))),f.odx&&W('n',i('disc','Exhausts when drawn')),f.ifhits&&W('n',i('hit',`If you have hit ${f.ifhits.n}+ times this turn: `+desc(f.ifhits.fx,0,c))),f.peek&&W('n',i('peek','See your opponent\'s next 5 cards')),f.forge&&W('m',i('forge',`Forge ${f.forge}`)),f.fdmg&&W('e',i('forge',c?`Deal ${h?'<strong>':''}${hitD(Math.floor((c.a.fo||0)*f.fdmg),c)}${h?'</strong>':''} damage (${f.fdmg>1?f.fdmg+'x ':''}your Forge)`:`Deal ${f.fdmg>1?f.fdmg+'x ':''}your Forge as damage`)),f.fblk&&W('m',i('forge',`Gain ${f.fblk>1?f.fblk+'x ':''}your Forge as Block`)),f.fspend&&W('l',i('forge','Spend all your Forge')),f.ifforge&&W('n',i('forge',`If you have ${f.ifforge.n}+ Forge${f.ifforge.spend?' (spend '+f.ifforge.spend+')':''}: `+desc(f.ifforge.fx,0,c))),f.sap&&W('e',i('sap',`Enemy loses ${f.sap} Strength`)),f.mark&&W('e',i('mark',`Mark: the enemy takes +${f.mark} damage from every hit and poison tick for ${f.markt>50?'the whole fight':(f.markt||3)+' turns'}`)),f.ins&&W('m',i('ins',`Your next attack deals +${f.ins} damage per hit`)),f.bdmg&&W('e',i('blk',c?`Deal ${h?'<strong>':''}${hitD(Math.floor((c.a.blk||0)*f.bdmg),c)}${h?'</strong>':''} damage (${f.bdmg>1?f.bdmg+'x ':''}your Block)`:`Deal damage equal to ${f.bdmg>1?f.bdmg+'x ':''}your Block`)),f.aura&&W('m',i('aura',desc(f.aura,0,null).split('. ').map(x=>x+' each turn').join('. '))),f.und&&W('m',i('und','Once this fight, survive lethal damage at 1 HP')),f.keepblk&&W('m',i('blk','Your Block is not removed next turn')),f.ifhurt&&W('n',i('lose','If you are at or below half HP: '+desc(f.ifhurt,0,c))),f.dump&&W('l',i('dump','End of turn: every other card in your hand is exhausted, except cards with Retain')),f.dx&&W('n',i('disc','Exhausts when discarded')),f.mhp&&W('m',i('hp',`Your max HP increases by ${f.mhp} for the rest of the match`)),f.rew&&W('m',i('create','If you win this fight: choose an extra card reward')),f.rare&&W('m',i('rand',`Create ${f.rare} random rare card${f.rare>1?'s':''} from your class in hand`)),f.forget&&W('l',i('lose',`After this fight, ${f.forget} random card${f.forget>1?'s':''} are permanently removed from your deck`)),f.nonrg&&W('l',i('nrg','For the rest of the fight you cannot gain Energy from cards, relics or potions')),f.broke&&W('l',i('gold','You lose all your gold')),f.clear&&W('n',i('disc','Remove all your buffs and all enemy debuffs')),f.fates&&W('m',i('und','Reaction: stop ONE enemy card or when-drawn / end-of-turn effect. Exhausts both')),K(['ex'])].filter(Boolean).join(h?'<br>':'. ')};
const rdesc=(r,h)=>[r.hp&&`+${r.hp} max HP`,r.pots&&`+${r.pots} potion slots`,r.open&&'Battle start: '+desc(r.open,h),r.turn&&'Each turn: '+desc(r.turn,h),r.hit&&'Each time you hit: '+desc(r.hit,h),r.hitn&&`Once per turn, after ${r.hitn.n} hits: `+desc(r.hitn.fx,h)].filter(Boolean).join(h?'<br>':'. ');
const art=(a,c)=>pic('cards',c.id,a);
const cpor=(k,z=64)=>`<div class=por style="--k:${CLASSES[k].col};width:${z}px;height:${z}px">${pic('classes',k,CLASSES[k].img)}</div>`;
const PTI=c=>{const i=Object.keys(CLASSES).indexOf(c.c);return i<0?'':' pt'+(i%7)},ccol=c=>c.t==='c'?'#0a0a0a':c.c==='any'?'#8a8a8a':c.c==='spell'?'#8e6bd8':CLASSES[c.c].col,cnm=c=>c.c==='any'?'Colorless':c.c==='spell'?'Spell':CLASSES[c.c].name;
const tx=c=>typeof c.d==='string'?c.d.replace(/\{dmg\}/g,()=>dmgNum(c.fx,DC)):c.d; // custom text: {dmg} = this card's damage (live in battle)
const ch=(id,oc,x='',dim)=>{const c=CARDS[id],k=ccol(c);return `<div class="c ${c.t}${PTI(c)}${c.c==='spell'?' sp':''}${dim?' x':''}${(tx(c)||desc(c.fx,0)).length>90?' lg':''}" style="--k:${k};--rc:${['#aaa','#bbb','#4aa8ff','#e8b53a'][c.r+1]}" ${oc?`data-c="${oc}"`:''}><b>${c.fx.unp?'X':c.cost}</b><div class=top><div class=art>${art(c.img,c)}</div><h4>${c.n}</h4></div><i>${{a:'Attack',s:'Skill',p:'Power',c:'Curse'}[c.t]} · ${cnm(c)}</i><p>${tx(c)||desc(c.fx,1)}${c.t==='p'&&!c.fx.ex?'<span class=kw>Exhaust</span>':''}</p>${x}</div>`};

/* ---------------- battle engine ---------------- */
const potIds=()=>Object.keys(POTIONS).filter(k=>POTIONS[k].p>0); // price 0 = never in shops/rewards/random events
const potCap=rl=>3+(rl||Me.relics).reduce((s,x)=>s+((RELICS[x]&&RELICS[x].pots)||0),0);
const maxHp=b=>Math.max(1,CLASSES[b.cls].hp+(b.mhp||0)+b.relics.reduce((s,r)=>s+(RELICS[r].hp||0),0));
const mk=b=>({b,hp:maxHp(b),max:maxHp(b),blk:0,str:0,vuln:0,weak:0,poi:0,nrg:0,h:[],dr:sh(b.deck),di:[],nx:{},xc:0,hc:0,gold:b.gold==null?300:b.gold,gd:0,md:0,pq:[],xl:[],au:[],fo:0,pots:[...b.pots]});
let PN=(()=>{try{return localStorage.getItem('sd-name')||''}catch(_){return ''}})();
const nm=(S,i)=>S.p[i].b.name||CLASSES[S.p[i].b.cls].name,opn=()=>G?esc(G.p[1-ME].b.name||'Opponent'):'Opponent';
function dr(p,n){for(let k=0;k<n;k++){if(!p.dr.length){p.dr=sh(p.di);p.di=[]}if(!p.dr.length)break;const id=p.dr.pop();p.h.push(id);if(CARDS[id]&&CARDS[id].fx.od)p.pq.push(id)}}
const fatesIdx=p=>p.h.findIndex(id=>CARDS[id].fx.fates);
function askFates(S,i,info){if(fatesIdx(S.p[i])<0)return false;S.rx={i,...info};E(S,{t:'ask',i,id:info.id,kind:info.kind,ms:0});return true}
function odDone(S,i,id,force){const p=S.p[i];if(force||CARDS[id].fx.odx){const k=p.h.indexOf(id);if(k>=0){p.h.splice(k,1);p.xl.push(id);if(force)p.xc++}}}
function pqf(S,i){const p=S.p[i];if(S.rx)return;while(p.pq.length){const id=p.pq.shift(),x=CARDS[id].fx;E(S,{t:'drawn',i,id,ms:FXT.card});if(askFates(S,i,{kind:'od',id}))return;ap(S,i,x.od);odDone(S,i,id)}}
function land(S,i,id){const p=S.p[i],c=CARDS[id];if(!c.fx.ex&&c.t!=='p')p.di.push(id);else{p.xc++;p.xl.push(id)}}
function react(S,j,yes){const r=S.rx;if(!r||r.i!==j||S.over!==null)return;S.rx=null;const p=S.p[j],fx=CARDS[r.id].fx;let fi=yes?fatesIdx(p):-1;
 if(fi>=0){const fid=p.h.splice(fi,1)[0];p.xl.push(fid);p.xc++;E(S,{t:'stop',i:j,id:r.id,ms:FXT.card});
  if(r.kind==='card'){S.p[r.by].xl.push(r.id);S.p[r.by].xc++}else if(r.kind==='od')odDone(S,j,r.id,1);else{const k=p.h.indexOf(r.id);if(k>=0){p.h.splice(k,1);p.xl.push(r.id);p.xc++}}}
 else if(r.kind==='card'){ap(S,r.by,fx);land(S,r.by,r.id)}
 else if(r.kind==='od'){ap(S,j,fx.od);odDone(S,j,r.id)}
 else{E(S,{t:'eot',i:j,id:r.id,ms:500});ap(S,j,fx.eot)}
 if(S.rx)return fin(S);if(r.kind==='od')pqf(S,j);if(S.rx)return fin(S);if(S.ep)return eotRun(S);chk(S);fin(S)}
function chk(S){S.p.forEach((p,k)=>{if(S.over===null&&p.hp<=0&&p.und>0){p.und--;p.hp=1;E(S,{t:'note',i:k,w:'Relentless!',c:'#e8b53a',ms:FXT.hit})}});const[a,b]=S.p;if(S.over===null&&(a.hp<=0||b.hp<=0))S.over=a.hp>0?0:b.hp>0?1:1-S.t}
/* animation timing in ms: pause after a card appears / between each hit / after side effects / on turn change */
const FXT={card:800,hit:520,fx:560,turn:800};
/* every action records events (with a hp/block snapshot); both players replay them so hits land one at a time */
const snap=S=>S.p.map(p=>({hp:p.hp,blk:p.blk,str:p.str,vuln:p.vuln,weak:p.weak,poi:p.poi,nrg:p.nrg,hn:p.h.length}));
const E=(S,e)=>S.evl.push({...e,s:snap(S)}),fin=S=>{S.ev={id:++S.eid,l:S.evl};S.evl=[]};
function ap(S,i,f){const a=S.p[i],o=S.p[1-i],n=f.dmg?f.hits||1:0;
 const hs=Array(n).fill((f.dmg||0)+(f.fbonus?Math.floor((a.fo||0)*f.fbonus):0));if(f.bdmg)hs.push(Math.floor(a.blk*f.bdmg));if(f.fdmg)hs.push(Math.floor((a.fo||0)*f.fdmg));for(const bs of hs){if(o.hp<=0)break;let d=Math.round(bs*SMUL(a.str))+(o.mk||0)+(a.ins||0);if(a.weak)d*=.75;if(o.vuln)d*=1.5;d=Math.max(0,d|0);const b=Math.min(o.blk,d);o.blk-=b;o.hp-=d-b;E(S,{t:'hit',to:1-i,d:d-b,b,ms:FXT.hit});a.hc=(a.hc||0)+1;a.b.relics.forEach(rl=>{const x=RELICS[rl];if(x.hit){const y={...x.hit};delete y.dmg;delete y.hits;ap(S,i,y)}if(x.hitn&&a.hc===x.hitn.n)ap(S,i,x.hitn.fx)})}if(hs.length)a.ins=0;
 const hl=f.heal?Math.min(a.max,a.hp+f.heal)-a.hp:0,dc=a.h.length;
 a.blk+=(f.blk||0)+(f.fblk?Math.floor((a.fo||0)*f.fblk):0);a.str+=f.str||0;a.nrg+=(a.ne&&f.nrg>0)?0:(f.nrg||0);a.hp=Math.min(a.max,a.hp+(f.heal||0))-(f.lose||0);
 o.vuln+=f.vuln||0;o.weak+=f.weak||0;o.poi+=f.poi||0;if(f.sap)o.str-=f.sap;if(f.mark){o.mk=(o.mk||0)+f.mark;o.mkt=Math.max(o.mkt||0,f.markt||3)}if(f.ins)a.ins=(a.ins||0)+f.ins;if(f.und)a.und=(a.und||0)+f.und;if(f.keepblk)a.kb=1;if(f.nonrg)a.ne=1;if(f.fspend)a.fo=0;if(f.forge){a.fo=(a.fo||0)+f.forge;E(S,{t:'note',i,w:'+'+f.forge+' Forge',c:'#e8924a',ms:FXT.hit})}if(f.rew)a.rw=(a.rw||0)+f.rew;if(f.forget)a.fg=(a.fg||0)+f.forget;
 if(f.mhp){a.max+=f.mhp;a.hp+=f.mhp;a.md=(a.md||0)-f.mhp;E(S,{t:'note',i,w:'+'+f.mhp+' max HP',c:'#47c97e',ms:FXT.hit})}
 if(f.clear){if(a.str>0)a.str=0;a.blk=0;a.ins=0;a.und=0;a.kb=0;a.au=[];o.vuln=0;o.weak=0;o.poi=0;o.mk=0;o.mkt=0;o.ts=0;E(S,{t:'note',i,w:'Reset!',c:'#cfc6e8',ms:FXT.hit})}if(f.aura)a.au=(a.au||[]).concat([f.aura]);if(f.gpot&&a.pots.length<potCap(a.b.relics)){a.pots.push(rnd(potIds()));E(S,{t:'note',i,w:'+ Potion',c:'#c9a227',ms:FXT.hit})}f.draw&&dr(a,f.draw);pqf(S,i);if(f.peek)a.pk=S.n;if(f.gold){a.gold+=f.gold;a.gd+=f.gold;E(S,{t:'note',i,w:(f.gold>0?'+':'')+f.gold+' gold',c:'#e6c05a',ms:FXT.hit})}if(f.broke){const g=a.gold;a.gold=0;a.gd-=g;E(S,{t:'note',i,w:'Ruined! -'+g+' gold',c:'#ff5a44',ms:FXT.hit})}if(f.debt){const pay=Math.min(a.gold,f.debt),lack=f.debt-pay;a.gold-=pay;a.gd-=pay;if(pay)E(S,{t:'note',i,w:'-'+pay+' gold',c:'#ff9a44',ms:FXT.hit});if(lack){const m=Math.max(0,Math.min(lack,a.max-1));a.max-=m;a.md+=m;a.hp=Math.min(a.hp,a.max);E(S,{t:'note',i,w:'-'+m+' max HP',c:'#ff5a44',ms:FXT.hit})}}const made=[],gv=(L,w)=>[].concat(L||[]).filter(x=>CARDS[x]).forEach(x=>{made.push(x);w==='h'&&a.h.length<10?a.h.push(x):w==='p'?(a.dr.push(x),a.dr=sh(a.dr)):w==='t'?a.dr.push(x):a.di.push(x)});gv(f.add,'h');gv(f.addp,'p');gv(f.addt,'t');gv(f.addd,'d');if(f.forge&&![...a.h,...a.dr,...a.di,...a.xl].includes('fblade')){gv(['fblade'],'h');E(S,{t:'note',i,w:'Forged Blade!',c:'#e8924a',ms:FXT.hit})}
 [].concat(f.rand||[]).forEach(r=>{const L=[].concat(r.from||[]).filter(x=>CARDS[x]),k=r.n||1;if(L.length)gv(r.uniq?sh(L).slice(0,k):Array.from({length:k},()=>rnd(L)),r.to||'h')});
 if(f.rare){let L=Object.values(CARDS).filter(c=>c.r===2&&c.c===a.b.cls).map(c=>c.id);if(!L.length)L=pool(a.b.cls).filter(c=>c.r===2).map(c=>c.id);if(!L.length)L=Object.values(CARDS).filter(c=>c.r===2).map(c=>c.id);if(L.length)gv(Array.from({length:f.rare},()=>rnd(L)),'h')}
 if(f.nx)for(const q in f.nx)if(typeof f.nx[q]==='number')a.nx[q]=(a.nx[q]||0)+f.nx[q];
 const T=(p,x)=>{for(const k of['str','blk','vuln','weak','poi'])p[k]+=x[k]||0};f.me&&T(a,f.me);f.foe&&T(o,f.foe);if(f.foe&&f.foe.nrg)o.nx.nrg=(o.nx.nrg||0)+f.foe.nrg;if(f.disc&&a.h.length)S.pd={i,n:Math.min(f.disc,a.h.length)};
 if(f.blk||f.str||f.vuln||f.weak||f.poi||f.heal||f.lose||f.draw||f.nrg||f.nx||f.me||f.foe||f.disc||f.add||f.addp||f.addt||f.addd||f.rand||f.sap||f.mark||f.ins||f.und||f.keepblk||f.bdmg||f.aura||f.rare||f.clear||f.forge||f.fdmg||f.fblk||f.fspend)E(S,{t:'fx',i,f:{...f},hl,dw:a.h.length-dc,made,ms:FXT.fx});if(f.ifhits&&(a.hc||0)>=f.ifhits.n)ap(S,i,f.ifhits.fx);if(f.ifhurt&&a.hp<=a.max/2)ap(S,i,f.ifhurt);if(f.ifforge&&(a.fo||0)>=f.ifforge.n){ap(S,i,f.ifforge.fx);if(f.ifforge.spend)a.fo=Math.max(0,a.fo-f.ifforge.spend)}}
function turn(S,i){const p=S.p[i];p.hc=0;p.vuln&&p.vuln--;p.weak&&p.weak--;if(p.mkt&&--p.mkt<=0){p.mk=0;p.mkt=0}E(S,{t:'turn',i,n:S.n,ms:FXT.turn});
 if(p.poi){const t=p.poi+(p.mk||0),b=Math.min(p.blk,t),d=t-b;p.blk-=b;p.hp-=d;p.poi--;E(S,{t:'dot',to:i,d,w:'Poison',ms:FXT.hit})} // poison now hits Block first, then your Block wears off
 if(p.kb)p.kb=0;else p.blk=0;
 if(S.n>12){const d=(S.n-12)*2;p.hp-=d;E(S,{t:'dot',to:i,d,w:'Fatigue',ms:FXT.hit})} // fatigue so duels always end
 p.nrg=3;p.b.relics.forEach(r=>{const x=RELICS[r];if(x.turn){E(S,{t:'relic',i,n:x.n,ms:300});ap(S,i,x.turn)}});(p.au||[]).forEach(x=>{E(S,{t:'relic',i,n:'Aura',ms:300});ap(S,i,x)});const q=p.nx;p.nx={};ap(S,i,q);p.nrg=Math.max(0,p.nrg);let xt=0;if(p.fst){p.fst=0;p.nrg++;xt=1;E(S,{t:'note',i,w:'Second player: +1 Energy, +1 card',c:'#6fb3ff',ms:FXT.hit})} // the player who goes second gets a small first-turn boost
 dr(p,5+xt);pqf(S,i);E(S,{t:'sync',ms:0});chk(S)}
function init(B,id){const S={id,p:[mk(B[0]),mk(B[1])],t:0,n:1,over:null,evl:[],eid:0,last:null};
 S.p[1].fst=1;S.p.forEach(p=>p.dr.sort((x,y)=>!!CARDS[x].fx.inn-!!CARDS[y].fx.inn));[0,1].forEach(i=>S.p[i].b.relics.forEach(r=>{const x=RELICS[r];if(x.open){E(S,{t:'relic',i,n:x.n,ms:300});ap(S,i,x.open)}}));turn(S,0);fin(S);return S}
function play(S,i,k){const p=S.p[i],id=p.h[k],c=CARDS[id];if(S.over!==null||S.t!==i||!c||c.cost>p.nrg||S.pd||S.rx||c.fx.unp)return;
 p.nrg-=c.cost;p.h.splice(k,1);S.last={i,k:'c',id};E(S,{t:'card',i,id,ms:FXT.card});if(askFates(S,1-i,{kind:'card',id,by:i}))return fin(S);ap(S,i,c.fx);land(S,i,id);chk(S);fin(S)}
function endT(S,i){if(S.over!==null||S.t!==i||S.pd||S.rx)return;const p=S.p[i];p.ts=0;strFade(S,i);S.ep={i,l:[...p.h],k:0};eotRun(S)}
/* Strength (and Sap, which is negative Strength) drifts back toward 0 by CFG.strDecay at the end of each of the owner's turns */
function strFade(S,i){const p=S.p[i],d=CFG.strDecay||0;if(!d||!p.str)return;const s=Math.min(d,Math.abs(p.str))*Math.sign(p.str);p.str-=s;E(S,{t:'note',i,w:'Str '+(s>0?'-':'+')+Math.abs(s),c:'#e8b53a',ms:FXT.hit})}
function eotRun(S){const e=S.ep,i=e.i,p=S.p[i];while(e.k<e.l.length){const id=e.l[e.k++],x=CARDS[id].fx.eot;if(!x||!p.h.includes(id))continue;if(askFates(S,i,{kind:'eot',id}))return fin(S);E(S,{t:'eot',i,id,ms:500});ap(S,i,x);if(S.rx)return fin(S)}S.ep=null;chk(S);if(S.over!==null)return fin(S);const dmp=p.h.some(id=>CARDS[id].fx.dump),kp=[],gone=[];p.h.forEach(id=>{const x=CARDS[id].fx;if(x.dump||x.ret)kp.push(id);else if(!dmp&&!x.eth)gone.push(id);else p.xl.push(id)});p.di.push(...gone);p.h=kp;S.t=1-i;if(i)S.n++;turn(S,S.t);fin(S)}
function pot(S,i,k){const p=S.p[i],id=p.pots[k],q=POTIONS[id];if(S.over!==null||S.t!==i||!q||S.pd||S.rx)return;S.last={i,k:'p',id};E(S,{t:'pot',i,id,ms:FXT.card});ap(S,i,q.fx);p.pots.splice(k,1);chk(S);fin(S)}
function disc(S,i,k){const p=S.p[i],d=S.pd;if(S.over!==null||!d||S.rx||d.i!==i||k<0||k>=p.h.length)return;const id=p.h.splice(k,1)[0],c=CARDS[id];if(!c.fx.dx)p.di.push(id);else p.xl.push(id);S.last={i,k:'d',id};
 E(S,{t:'disc',i,id,sly:c.fx.sly?1:0,ms:FXT.card*.7|0});if(--d.n<=0||!p.h.length)S.pd=null;if(c.fx.sly)ap(S,i,c.fx.sly);chk(S);fin(S)}

/* ---------------- player build / shop ---------------- */
let Me,wins=[0,0],shop,G,ME=0,bot=false,R=null,host=true,started=false,doneId=-1,B=[],rid=0,rw,Q=[],busy=0,DISP=null,STAGE=null,FEED=[],cur=null,lastEid=-1,curId=-1,botT,pend=0,SPD=1,popNew=0,HK="",FH="",lastSay=0;
const pool=cls=>Object.values(CARDS).filter(c=>c.r>=0&&(c.c==='any'||c.c===cls));
function pick(cls,w){const r=Math.random()*100,rar=r<w[0]?0:r<w[0]+w[1]?1:2,l=pool(cls).filter(c=>c.r===rar);return rnd(l.length?l:pool(cls)).id}
const rpool=()=>Object.keys(RELICS).filter(k=>RELICS[k].p&&(RELICS[k].cls==='any'||RELICS[k].cls===Me.cls)&&!Me.relics.includes(k));
const price=(t,id)=>t==='c'?CFG.cardPrice[CARDS[id].r]:t==='r'?RELICS[id].p:POTIONS[id].p;
const build=()=>({name:Me.name,cls:Me.cls,deck:[...Me.deck],relics:[...Me.relics],pots:[...Me.pots],mhp:Me.mhp,gold:Me.gold});
function clean(b){const c=CLASSES[b.cls]?b.cls:'knight';return{name:String(b.name||'').slice(0,16),cls:c,deck:(b.deck||[]).filter(x=>CARDS[x]).slice(0,80),relics:(b.relics||[]).filter(x=>RELICS[x]).slice(0,20),pots:(b.pots||[]).filter(x=>POTIONS[x]).slice(0,potCap((b.relics||[]).filter(x=>RELICS[x]))),mhp:Math.max(-40,Math.min(80,+b.mhp||0)),gold:Math.max(0,Math.min(1e6,+b.gold||0))}}
function botBuild(){const cls=rnd(Object.keys(CLASSES)),c=CLASSES[cls],deck=c.deck.split(' ');for(let i=0;i<6;i++)deck.push(botPick(cls,CFG.shopW));
 const rs=Object.keys(RELICS).filter(k=>RELICS[k].p&&(RELICS[k].cls==='any'||RELICS[k].cls===cls)),a=rnd(rs),b2=rnd(rs);return{cls,deck,relics:[c.relic,RELICS[a].p>=RELICS[b2].p?a:b2],pots:[],mhp:0,purse:300}}
function pickClass(){show(`<div class=sign><h1>Shops &amp; Showdowns</h1><div class=sub>The inn where every hand is a duel</div></div>
 <div class=namebar><label class=nplate>Your name <input id=pn maxlength=16 placeholder=Player value="${esc(PN)}" style="width:170px"></label><div class=ds>First to ${CFG.win} wins takes the pot. Pick a deck from the shelf.</div></div>
 <div class=cwrap><button class=arr id=cprev data-c="clsNav(-1)" aria-label="Previous classes">&#8249;</button><div class=shelf id=shelf></div><button class=arr id=cnext data-c="clsNav(1)" aria-label="Next classes">&#8250;</button></div><div class=cdots id=cdots></div>`);drawShelf()}
/* class picker shows a few decks at a time; arrows / dots / arrow keys move through the rest */
let CLS_I=0;
const clsN=()=>innerWidth<700?1:innerWidth<1000?2:3,
 deckHTML=([k,c])=>`<div class=deckbox style="--k:${c.col}" data-c="chooseClass('${k}')"><div class=dcards><i></i><i></i><div class=dtop>${cpor(k,66)}</div></div><div class=dfront><div class=plate>${c.name}</div><div class=dstat>HP ${c.hp}</div><div class=drelic>${rbig(c.relic)}<span><b>${RELICS[c.relic].n}</b><br><small>${rdesc(RELICS[c.relic],1)}</small></span></div><button>Take this deck</button></div></div>`;
function drawShelf(){if(!q('shelf'))return;const all=Object.entries(CLASSES),N=clsN(),n=all.length;CLS_I=Math.max(0,Math.min(CLS_I,n-N));
 const s=q('shelf');s.style.setProperty('--n',N);s.innerHTML=all.slice(CLS_I,CLS_I+N).map(deckHTML).join('');
 q('cprev').disabled=CLS_I<=0;q('cnext').disabled=CLS_I>=n-N;
 const pages=Math.ceil(n/N),cur=Math.min(pages-1,Math.round(CLS_I/N));q('cdots').innerHTML=`<span class=cnt>${CLS_I+1}-${Math.min(n,CLS_I+N)} of ${n}</span>`+Array.from({length:pages},(_,p)=>`<button class="dot${p===cur?' on':''}" data-c="clsGo(${p})" aria-label="Page ${p+1}"></button>`).join('')}
function clsNav(d){const nm=q('pn');if(nm)PN=nm.value;CLS_I+=d*clsN();drawShelf()}
function clsGo(p){CLS_I=p*clsN();drawShelf()}
addEventListener('keydown',e=>{if(q('shelf')&&!/INPUT|TEXTAREA/.test((e.target||{}).tagName||'')){if(e.key==='ArrowRight')clsNav(1);if(e.key==='ArrowLeft')clsNav(-1)}});
addEventListener('resize',drawShelf);
function chooseClass(k){started=false;bot=false;wins=[0,0];Me={name:(()=>{const v=(q('pn')?q('pn').value:PN).trim().slice(0,16)||'Player';PN=v;try{localStorage.setItem('sd-name',v)}catch(_){}return v})(),cls:k,deck:CLASSES[k].deck.split(' '),relics:[CLASSES[k].relic],pots:[],gold:CFG.gold,mhp:0,rm:0,seen:[]};
 show(`<div style="display:flex;gap:12px;align-items:center">${cpor(k,80)}<h2>${CLASSES[k].name}</h2></div><div class=pn><button data-c="startBot()">Play vs Bot</button></div>
 <div class=pn><b>Online</b> (both players open this page link)<p><button data-c="hostGame()">Host a match</button></p><p>or enter a code: <input id=cd maxlength=4> <button data-c="joinGame()">Join</button></p><div id=ol></div></div><button class=g data-c="pickClass()">Back</button>`)}
function begin(){if(started)return;started=true;wins=[0,0];genShop();shopUI()}
function quit(){if(bot||host){G.over=1-ME;sync()}else toast("Only the host can end the match")}
let botB=null;
/* ---------------- bot encounters: after every duel the bot takes ONE encounter and always picks an option that gives something ---------------- */
function botOptScore(f){if(f.next)return null; // the bot can't walk through follow-up screens (puzzle events use bot:{} below)
 const rl=(f.roll||[]).map(r=>botOptScore(r.fx||{})),B=botB,room=Math.max(0,CFG.evHpCap-(B.eg||0)),cards=f.card?(f.card===1?[1]:[].concat(f.card)):[],goodCard=cards.some(x=>x===1||(CARDS[x]&&CARDS[x].t!=='c'));
 if(!(f.gold>0||(f.mhp>0&&room>0)||f.relic||f.pot||f.rm||f.sub||f.rcard||f.choose||goodCard||rl.some(x=>x!==null)))return null; // gives nothing -> never picked
 if(f.gold<0&&(B.purse||0)<-f.gold)return null; // can't afford it
 let s=(f.gold||0)*.08+(f.mhp>0?Math.min(f.mhp,room)*3:(f.mhp||0)*3)+(f.relic?40:0)+(f.pot?12:0)+(f.rm?8:0)+(f.sub?14:0)+(f.rcard?16:0)+(f.choose?22:0)-(f.curse?15:0);
 cards.forEach(x=>s+=x===1?14:CARDS[x]?(CARDS[x].t==='c'?-15:14):0);if(rl.length)s+=rl.reduce((t,x)=>t+(x===null?-6:x),0)/rl.length; // a roll is worth its average outcome
 return s}
function botApply(f){const B=botB;B.purse=(B.purse||0)+(f.gold||0);
 if(f.mhp>0){B.eg=B.eg||0;const g=Math.min(f.mhp,Math.max(0,CFG.evHpCap-B.eg));B.eg+=g;B.mhp=(B.mhp||0)+g}else B.mhp=(B.mhp||0)+(f.mhp||0);
 const best=(L,s)=>L.reduce((a,b)=>s(b)>s(a)?b:a);
 if(f.sub){const L=sh(Object.keys(CARDS).filter(id=>CARDS[id].c===f.sub&&CARDS[id].r>=0)).slice(0,f.n||3);if(L.length)B.deck.push(best(L,bCardScore))}
 if(f.rcard)B.deck.push(rnd(f.rcard));
 if(f.relic){const r=RELICS[f.relic]?f.relic:rnd(Object.keys(RELICS).filter(k=>RELICS[k].p&&(RELICS[k].cls==='any'||RELICS[k].cls===B.cls)&&!B.relics.includes(k)));if(r&&!B.relics.includes(r))B.relics.push(r)}
 if(f.pot)B.evPots.push(POTIONS[f.pot]?f.pot:rnd(potIds()));
 if(f.curse)B.deck.push(rnd(CURSES));
 if(f.card)B.deck.push(...(f.card===1?[botPick(B.cls,CFG.rewW)]:[].concat(f.card).filter(x=>CARDS[x])));
 let L=[].concat(f.choose||[]).filter(x=>CARDS[x]||RELICS[x]||POTIONS[x]);if(f.of&&f.of<L.length)L=sh(L).slice(0,f.of);
 if(L.length){const t=best(L,x=>CARDS[x]?bCardScore(x):RELICS[x]?50:10);if(CARDS[t])B.deck.push(t);else if(RELICS[t]){if(!B.relics.includes(t))B.relics.push(t)}else B.evPots.push(t)}
 if(f.roll){const r=rnd(f.roll);B.rollSay=r.say||'';botApply(r.fx||{})}
 if(f.rm){const k=B.deck.findIndex(id=>CARDS[id].t==='c'&&!CARDS[id].fx.eternal),s=k>=0?k:B.deck.indexOf('strike'),d=s>=0?s:B.deck.indexOf('defend');if(d>=0)B.deck.splice(d,1)}}
function botEncounter(){const B=botB,seen=B.seen=B.seen||[];B.evPots=[];B.enc='';B.purse=(B.purse||0)+100;
 for(let t=0;t<12;t++){const pl=EVENTS.filter(x=>!(x.once&&seen.includes(x.t)));if(!pl.length)return;const e=rnd(pl);
  if(e.bot){if(e.once)seen.push(e.t);const w=Math.random()<e.bot.p;botApply(w?e.bot.win:e.bot.lose);B.enc=B.name.replace(' (Bot)','')+' took on '+e.t+(w?' and solved it (won a relic)':' and got it wrong (cursed)');return} // puzzle encounters: the bot solves them with chance p
  let ix=e.o.map((_,k)=>k).filter(k=>e.o[k][1].sub!==B.cls);if(e.show&&e.show<ix.length)ix=sh(ix).slice(0,e.show);
  const sc=ix.map(k=>({k,s:botOptScore(e.o[k][1])})).filter(x=>x.s!==null).sort((a,b)=>b.s-a.s);
  if(!sc.length)continue; // every option of this encounter would give nothing: draw another one
  if(e.once)seen.push(e.t);const o=e.o[rnd(sc.filter(x=>x.s>=sc[0].s-2)).k];B.rollSay='';botApply(o[1]);const tag=s=>String(s).replace(/<[^>]*>/g,'');B.enc=B.name.replace(' (Bot)','')+' visited '+e.t+': '+tag(o[0])+(B.rollSay?' -> '+tag(B.rollSay):'');return}}
function botNext(){let pots=[];if(!botB){botB=botBuild();botB.name=rnd(['Grimble','Vex','Morrigan','Bonk','Sir Reginald','Zara'])+' (Bot)';botEncounter();pots=[...botB.evPots]}else{for(let i=0;i<2;i++)botB.deck.push(botPick(botB.cls,CFG.shopW));
 if(botB.deck.length>13){const si=botB.deck.indexOf('strike');if(si>=0)botB.deck.splice(si,1)} // thins out starter Strikes like a human would
 botEncounter(); // the bot takes one encounter every duel (max HP only comes from encounters, capped like for players)
 if(Math.random()<.5){const rs=Object.keys(RELICS).filter(k=>RELICS[k].p&&(RELICS[k].cls==='any'||RELICS[k].cls===botB.cls)&&!botB.relics.includes(k));if(rs.length){const a=rnd(rs),b2=rnd(rs);botB.relics.push(RELICS[a].p>=RELICS[b2].p?a:b2)}}
 const ps=Object.keys(POTIONS).filter(k=>POTIONS[k].p);pots=[rnd(ps)];if(Math.random()<.4)pots.push(rnd(ps));pots=[...pots,...botB.evPots].slice(0,3)}
 return{...botB,deck:[...botB.deck],relics:[...botB.relics],pots}}
function startBot(){bot=true;botB=null;begin()}
function pickIn(cls,w,only){const P=pool(cls).filter(c=>!only||c.c===cls),r=Math.random()*100,rar=r<w[0]?0:r<w[0]+w[1]?1:2,l=P.filter(c=>c.r===rar);return rnd(l.length?l:P).id}
function genShop(){const ids=Array.from({length:CFG.shopSize},()=>pick(Me.cls,CFG.shopW)),mine=()=>ids.filter(x=>CARDS[x].c===Me.cls).length;
 while(mine()<CFG.shopClassMin){const free=ids.map((x,k)=>CARDS[x].c===Me.cls?-1:k).filter(k=>k>=0);if(!free.length)break;ids[rnd(free)]=pickIn(Me.cls,CFG.shopW,1)}
 shop={c:ids,r:sh(rpool()).slice(0,3),p:sh(potIds()).slice(0,3)}}
function shopUI(){const m=Me,it=(t,id,k,inner,lbl)=>id?`<div class="it${m.gold<price(t,id)?' poor':''}" data-c="buy('${t}',${k})">${inner}<button class=buy>${lbl} · ${price(t,id)}g</button></div>`:'<div class="it sold">SOLD</div>',rc=CFG.remove+25*m.rm;
 show(`<div class=shop><div class=topbar>${wins[0]+wins[1]?'':'<button class=g data-c="pickClass()">&larr; Change deck</button>'}<h2>The Tavern</h2><div class=pot>${m.gold} gold</div><div class=score>Wins ${wins[0]} - ${wins[1]}</div><button class=go data-c="ready()">Ready: Showdown!</button></div>
 <h3 class=sec>Cards on the table</h3><div class="row cards7">${shop.c.map((id,k)=>it('c',id,k,id&&ch(id),'Buy')).join('')}</div>
 <div class=slow>
  <div><h3 class=sec>Chips for sale</h3><div class="row">${shop.r.map((id,k)=>it('r',id,k,!id?'':`<div class="pn chipcard">${rbig(id)}<b>${RELICS[id].n}</b><br><small>${rdesc(RELICS[id],1)}</small></div>`,'Buy chip')).join('')}</div></div>
  <div><h3 class=sec>The bar</h3><div class="pn menu"><div class=mtitle>Tonight's drinks</div><div class=row>${shop.p.map((id,k)=>it('p',id,k,!id?'':`<div class=mitem>${drinkHTML(id)}<b>${POTIONS[id].n}</b><small>${desc(POTIONS[id].fx,1)}</small></div>`,'Order')).join('')}</div></div></div>
  <div><h3 class=sec>The house</h3><div class="pn house"><button data-c="pull()">Random draw: pick 1 of 3 (${CFG.pull}g)</button><button data-c="event_()">Back-room encounter (${CFG.event}g)</button><button data-c="rmUI(${rc})">Fold a card: delete (${rc}g)</button><button class=g data-c="deckUI()">View deck (${m.deck.length})</button></div>
   <div class="pn stash"><div class=srow><b>Your chips (${m.relics.length})</b><button class=sarr id=sa_r0 data-c="stashGo('r',-1)">&#8249;</button><div class=sview id=sv_r></div><button class=sarr id=sa_r1 data-c="stashGo('r',1)">&#8250;</button></div><div class=srow><b>Your drinks (${m.pots.length}/${potCap()})</b><button class=sarr id=sa_p0 data-c="stashGo('p',-1)">&#8249;</button><div class=sview id=sv_p></div><button class=sarr id=sa_p1 data-c="stashGo('p',1)">&#8250;</button></div></div></div>
 </div></div>`);stashDraw();fitShop()}
/* the shop measures itself and scales down just enough to fit the window height (never scrolls) */
function fitShop(){const s=document.querySelector('.shop');if(!s||!s.querySelector('.cards7')||innerWidth<900)return;s.style.transform='none';s.style.marginBottom='';const top=s.getBoundingClientRect().top+scrollY,h=s.getBoundingClientRect().height,z=Math.min(1,(innerHeight-top-40)/h);if(z<1){s.style.transform=`scale(${z.toFixed(3)})`;s.style.marginBottom=(-h*(1-z)).toFixed(1)+'px'}}
addEventListener('resize',fitShop);
/* chips + drinks in the shop: always ONE row; arrows page through them when there are more than fit */
const STASH={r:0,p:0};
function stashDraw(){[['r',Me.relics,relIcon,38],['p',Array.from({length:Math.max(potCap(),Me.pots.length)},(_,k)=>Me.pots[k]||''),p=>p?potIcon(p):'<span class=pslot title="Empty potion slot"></span>',40]].forEach(([k,list,f,iw])=>{const v=q('sv_'+k);if(!v)return;const cap=Math.max(1,Math.floor(v.clientWidth/iw)),pages=Math.max(1,Math.ceil(list.length/cap));STASH[k]=Math.max(0,Math.min(STASH[k],pages-1));
 v.innerHTML=list.length?list.slice(STASH[k]*cap,STASH[k]*cap+cap).map(f).join(''):'<small>none</small>';
 const more=pages>1;[0,1].forEach(d=>{const a=q('sa_'+k+d);a.style.visibility=more?'visible':'hidden';a.disabled=d?STASH[k]>=pages-1:STASH[k]<=0})})}
function stashGo(k,d){STASH[k]+=d;stashDraw()}
addEventListener('resize',()=>stashDraw());
function buy(t,k){const id=shop[t][k];if(!id)return;const p=price(t,id);if(Me.gold<p)return toast('Not enough gold');if(t==='p'&&Me.pots.length>=potCap())return toast('Potion slots full ('+potCap()+')');
 Me.gold-=p;toast("Bought "+(t==="c"?CARDS[id].n:t==="r"?RELICS[id].n:POTIONS[id].n));t==='c'?Me.deck.push(id):t==='r'?Me.relics.push(id):Me.pots.push(id);shop[t][k]=null;shopUI()}
let PULL=null;
function pull(){if(Me.gold<CFG.pull)return toast('Not enough gold');Me.gold-=CFG.pull;const ids=[pickIn(Me.cls,CFG.pullW,1)];for(let n=0;ids.length<3&&n<60;n++){const x=pick(Me.cls,CFG.pullW);if(!ids.includes(x))ids.push(x)}PULL=sh(ids);pullUI()}
function pullUI(){shopUI();const z=Math.max(.5,Math.min(1.15,(innerHeight-250)/262));q('app').insertAdjacentHTML('beforeend',`<div class=ovl id=pullov><div class=ovbox style="--oz:${z}"><h2>Random draw</h2><p>Pick 1 of 3 cards to add to your deck.</p><div class=row>${PULL.map((id,k)=>`<div class=it>${ch(id,`pullTake(${k})`)}<button class=buy data-c="pullTake(${k})">Take it</button></div>`).join('')}</div></div></div>`)}
function pullTake(k){if(!PULL)return;const id=PULL[k];PULL=null;Me.deck.push(id);toast('Took '+CARDS[id].n);shopUI()}
function deckUI(){show(`<h2>Your deck (${Me.deck.length})</h2><div class=row>${Me.deck.map(id=>ch(id)).join('')}</div><p><button data-c="shopUI()">Back</button></p>`)}
function rmUI(cost){if(Me.gold<cost)return toast('Not enough gold');show(`<h2>Delete a card ${cost?`(${cost}g)`:'(free)'}</h2><div class=row>${Me.deck.map((id,k)=>CARDS[id].fx.eternal?ch(id,'','',1):ch(id,`rm(${k},${cost})`)).join('')}</div><p><button class=g data-c="shopUI()">Cancel</button></p>`)}
function rm(k,cost){if(CARDS[Me.deck[k]].fx.eternal)return toast('Eternal cards cannot be removed');if(Me.deck.length<=5)return toast('Keep at least 5 cards');Me.gold-=cost;if(cost)Me.rm++;Me.deck.splice(k,1);shopUI()}
function event_(){if(Me.gold<CFG.event)return toast('Not enough gold');const seen=Me.seen=Me.seen||[],pl=EVENTS.filter(x=>!(x.once&&seen.includes(x.t)));if(!pl.length)return toast('No encounters left');Me.gold-=CFG.event;const e0=rnd(pl);if(e0.once)seen.push(e0.t);evScreen(e0.gen?{...e0,...e0.gen()}:e0)} // gen:() => ({x,o}) builds a fresh, randomized version of the encounter every time it appears
function evScreen(e){window.EV=e;const ix=e.o.map((_,k)=>k).filter(k=>e.o[k][1].sub!==Me.cls),vis=e.show&&e.show<ix.length?sh(ix).slice(0,e.show).sort((x,y)=>x-y):ix;show(`<div class=pn>${pic('events',slug(e.t),e.img,'ev')}<h2>${e.t}</h2><p>${e.x}</p>${vis.map(k=>{const o=e.o[k];return `<p><button ${o[1].gold<0&&Me.gold<-o[1].gold?'disabled':''} data-c="evPick(${k})">${o[0]}</button></p>`}).join('')}</div>`)}
function evTake(id){if(CARDS[id])Me.deck.push(id);else if(RELICS[id]){if(!Me.relics.includes(id))Me.relics.push(id)}else if(POTIONS[id]){if(Me.pots.length<potCap())Me.pots.push(id);else toast('Potion slots full')}toast('Took '+(CARDS[id]?CARDS[id].n:RELICS[id]?RELICS[id].n:POTIONS[id].n));shopUI()}
function evChoose(L){show(`<div class=pn>${pic('events',slug(EV.t),EV.img,'ev')}<h2>${EV.t}</h2><p>Choose one:</p><div class=row>${L.map(id=>CARDS[id]?ch(id,`evTake('${id}')`):RELICS[id]?`<div class=pn style="width:170px;cursor:pointer" data-c="evTake('${id}')">${rbig(id)}<b>${RELICS[id].n}</b><br><small>${rdesc(RELICS[id],1)}</small></div>`:`<div class=pn style="width:150px;cursor:pointer" data-c="evTake('${id}')">${drinkHTML(id)}<b>${POTIONS[id].n}</b><br><small>${desc(POTIONS[id].fx,1)}</small></div>`).join('')}</div><p><button class=g data-c="shopUI()">Skip</button></p></div>`)}
function evPick(k){evApply(EV.o[k][1])}
function evApply(f){Me.gold+=f.gold||0;if(f.mhp>0){const room=Math.max(0,(CFG.evHpCap||99)-(Me.eg||0)),gn=Math.min(f.mhp,room);Me.eg=(Me.eg||0)+gn;Me.mhp+=gn;if(gn<f.mhp)toast(gn?'Max HP bonus capped: only +'+gn:'Max HP bonus capped: no more from encounters')}else Me.mhp+=f.mhp||0;
 if(f.next)return evScreen({...EV,show:0,...f.next}); // next:{x,o,show} = open a follow-up screen (the effects of this option are applied first)
 if(f.roll){const r=rnd(f.roll);return evScreen({...EV,show:0,x:r.say||'',o:[['Continue',r.fx||{}]]})} // roll:[{say,fx},...] = one random outcome (repeat an entry to make it more likely)
 if(f.sub)return evChoose(sh(Object.keys(CARDS).filter(id=>CARDS[id].c===f.sub&&CARDS[id].r>=0)).slice(0,f.n||3)); // Subclass: 3 random cards from that class
 if(f.rcard){const c=rnd(f.rcard);Me.deck.push(c);toast('Learned '+CARDS[c].n)} // rcard:[ids] = add ONE random card from that list to your deck

 if(f.relic){const r=RELICS[f.relic]?f.relic:rnd(rpool());if(r&&!Me.relics.includes(r)){Me.relics.push(r);toast('Got '+rn(r))}}
 if(f.pot&&Me.pots.length<potCap())Me.pots.push(POTIONS[f.pot]?f.pot:rnd(potIds()));
 if(f.curse){const c=rnd(CURSES);Me.deck.push(c);toast('Cursed with '+CARDS[c].n)}
 if(f.card){const L=f.card===1?[pick(Me.cls,CFG.rewW)]:[].concat(f.card).filter(x=>CARDS[x]);Me.deck.push(...L);if(L.length)toast('Learned '+L.map(x=>CARDS[x].n).join(', '))}
 let L=[].concat(f.choose||[]).filter(x=>CARDS[x]||RELICS[x]||POTIONS[x]);if(f.of&&f.of<L.length)L=sh(L).slice(0,f.of);if(L.length)return evChoose(L);
 f.rm?rmUI(0):shopUI()}

/* ---------------- flow / networking ---------------- */
function ready(){const b=build();show('<h2>Waiting for opponent…</h2>');
 if(bot){B=[b,botNext()];go()}else if(host){B[0]=b;tryStart()}else R.emit('m',{t:'rd',b})}
function tryStart(){if(B[0]&&B[1])go()}
function go(){G=init(B,++rid);B=[];ME=0;sync()}
function sync(){if(R&&host)R.emit('m',{t:'st',S:G});ingest()}
function doAct(i,a,k){if(a==='play')play(G,i,k);else if(a==='end')endT(G,i);else if(a==='disc')disc(G,i,k);else if(a==='rx')react(G,i,k);else pot(G,i,k);sync()}
const canAct=()=>G&&G.t===ME&&G.over===null&&!busy&&!pend&&doneId!==G.id,rxMine=()=>G&&G.rx&&G.rx.i===ME&&G.over===null&&!busy&&!pend&&doneId!==G.id;
function act(a,k){if(a==='rx'?!rxMine():!canAct())return;if(!bot&&!host){pend=1;setTimeout(()=>pend=0,2500);return R.emit('m',{t:'act',a,k})}doAct(ME,a,k)}
/* ---------------- online play (PeerJS: direct browser-to-browser, no server of your own) ---------------- */
let PEER=null,C=null;
const SHIM={emit:(t,d)=>{if(C&&C.open)C.send(d)}};
function link(c,asHost){C=c;R=SHIM;host=asHost;ME=asHost?0:1;c.on('data',msg);c.on('close',()=>toast('Opponent disconnected'));c.on('error',()=>toast('Connection error'))}
function msg(d){if(!d)return;
 if(d.t==='hi'&&host){R.emit('m',{t:'wel'});begin()}
 else if(d.t==='wel'&&!host)begin()
 else if(d.t==='rd'&&host){B[1]=clean(d.b);tryStart()}
 else if(d.t==='act'&&host)doAct(1,d.a,d.k)
 else if(d.t==='chat'&&typeof d.x==='string')addChat(1-ME,d.x.slice(0,80))
 else if(d.t==='st'&&!host){G=d.S;ME=1;ingest()}}
function hostGame(){if(!window.Peer)return toast('PeerJS failed to load (check your internet)');const code=Math.random().toString(36).slice(2,6);PEER=new Peer('sd-'+code);
 PEER.on('open',()=>{document.getElementById('ol').innerHTML=`<p>Share this code: <b style="font-size:24px">${code}</b><br>Waiting for a player to join…</p>`});
 PEER.on('connection',c=>{c.on('open',()=>link(c,true))});PEER.on('error',e=>toast('Connection error: '+e.type))}
function joinGame(){const c=document.getElementById('cd').value.trim().toLowerCase();if(c.length<4)return toast('Enter the 4-letter code');if(!window.Peer)return toast('PeerJS failed to load (check your internet)');
 document.getElementById('ol').textContent='Connecting…';PEER=new Peer();PEER.on('error',e=>{document.getElementById('ol').textContent='Could not connect ('+e.type+'). Check the code and that the host is waiting.'});
 PEER.on('open',()=>{const k=PEER.connect('sd-'+c,{reliable:true});k.on('open',()=>{link(k,false);k.send({t:'hi'})})})}
const BS=f=>(f.foe?(f.foe.vuln||0)*3+(f.foe.weak||0)*3+(f.foe.poi||0)*2-(f.foe.str||0)*4.5-(f.foe.blk||0)*.5:0)+(f.me?(f.me.str||0)*3.5+(f.me.blk||0)*.5-(f.me.vuln||0)*3-(f.me.weak||0)*3-(f.me.poi||0)*2:0)-(f.disc||0)*1.5+(f.sly?1:0);
/* ---------------- bot brain ----------------
   The bot looks at everything in its hand, finds the best SET of cards it can afford this turn (damage vs Block vs setup), plays them in a sensible order,
   uses potions, and understands unplayable cards (keeps the good ones, dumps the bad ones) and Sly cards (discards them on purpose). */
const bAcc=()=>({base:0,hits:0,flat:0,blk:0,v:0,vl:0,kb:0,disc:0,lose:0});
// add the value of one effect block f to acc. w = weight (delayed / conditional effects count less)
// how much one point of Forge is worth to the bot: more when its deck has Forge payoffs (Forged Blade is always one); dummy states (deck building) use a fixed 2.5
function forgeVal(P){const d=(P.b&&P.b.deck)||[];if(!d.length)return 2.5;const pf=d.filter(id=>{const x=CARDS[id]&&CARDS[id].fx;return x&&(x.fbonus||x.fdmg||x.fblk||x.ifforge)}).length;return 1+Math.min(pf,4)*.6}
function bFx(f,P,O,S,w,acc,dep){
 if(!f||dep>2)return acc;
 const n=f.hits||1,dm=(f.dmg||0)+(f.fbonus?Math.floor((P.fo||0)*f.fbonus):0),g=(x,m)=>(x||0)*m*w,hasDraw=(P.dr||[]).length+(P.di||[]).length>0;
 if(f.dmg){acc.base+=dm*n*w;acc.hits+=n*w}
 if(f.bdmg)acc.flat+=(P.blk||0)*f.bdmg*w;
 if(f.fdmg)acc.flat+=Math.floor((P.fo||0)*f.fdmg)*w;
 acc.blk+=((f.blk||0)+(f.fblk?Math.floor((P.fo||0)*f.fblk):0))*w;
 if(f.keepblk)acc.kb=1;
 if(f.vuln){if(w>=1)acc.vl=1;acc.v+=g(f.vuln,O.vuln>=2?.8:1.5)}
 acc.v+=g(f.weak,O.weak>=2?1.5:3)+g(f.poi,2.2)+g(f.str,3.5)+g(f.sap,3.5)+g(f.ins,2.5)+g(f.nrg,3.5)+g(f.draw,hasDraw?2.3:0.3)+g(f.mhp,3)+g(f.gpot,2.5)+g(f.und,8)+g(f.mark,(f.markt>=99?7:5))+g(f.peek,.5)+g(f.gold,.02)+g(f.rew,4);
 if(f.heal){const e=Math.max(0,Math.min(f.heal,(P.max||0)-(P.hp||0)));acc.v+=e*((P.hp<P.max*.4)?1.4:1)*w}
 if(f.lose){acc.v-=g(f.lose,1.1);acc.lose+=f.lose*w}
 if(f.broke)acc.v-=10*w;if(f.forget)acc.v-=g(f.forget,10);if(f.nonrg)acc.v-=12*w;if(f.debt)acc.v-=g(f.debt,.8);
 if(f.forge)acc.v+=g(f.forge,forgeVal(P));if(f.fspend)acc.v-=g(P.fo||0,forgeVal(P)); // spending Forge resets it to 0: that loss is a real cost
 if(f.foe){const x=f.foe;acc.v+=g(x.vuln,2)+g(x.weak,3)+g(x.poi,2.2)-g(x.str,3.5)-g(x.nrg,3.5)-g(x.blk,.5)}
 if(f.me){const x=f.me;acc.v+=g(x.str,3.5)+g(x.blk,.6)-g(x.vuln,3)-g(x.weak,3)-g(x.poi,2)}
 if(f.nx){const x=f.nx;acc.v+=g(x.nrg,3.5)+g(x.blk,.6)+g(x.draw,2.2)+g(x.dmg,.9)+g(x.vuln,2)}
 [].concat(f.add||[]).forEach(id=>{const c=CARDS[id];if(c&&!c.fx.unp&&c.t!=='c')acc.v+=Math.max(0,bSingle(S,P,O,id))*.7*w;else acc.v-=1});
 acc.v+=([].concat(f.addp||[]).length+[].concat(f.addt||[]).length+[].concat(f.addd||[]).length)*.8*w;
 [].concat(f.rand||[]).forEach(r=>acc.v+=(r.n||1)*3.2*w);
 if(f.disc)acc.disc+=f.disc;
 if(f.aura)bFx(f.aura,P,O,S,w*Math.max(2,5-.35*S.n),acc,dep+1);
 if(f.ifforge&&(P.fo||0)+(f.forge||0)>=f.ifforge.n)bFx(f.ifforge.fx,P,O,S,w,acc,dep+1);
 if(f.ifhurt&&P.hp<=P.max/2)bFx(f.ifhurt,P,O,S,w,acc,dep+1);
 if(f.ifhits&&n>=f.ifhits.n)bFx(f.ifhits.fx,P,O,S,w,acc,dep+1);
 return acc}
// how much damage the opponent can roughly deal per turn (from their deck, strength and my debuffs)
function bThreat(P,O){const d=((O.b&&O.b.deck)||[]).map(id=>CARDS[id]).filter(c=>c&&c.t!=='c');let t=0;
 d.forEach(c=>{const f=c.fx;if(f.dmg)t+=(Math.round(((f.dmg||0)+(f.fbonus?(O.fo||0)*f.fbonus:0))*SMUL(O.str))+(P.mk||0))*(f.hits||1);if(f.fdmg)t+=(O.fo||0)*f.fdmg;if(f.poi)t+=f.poi*.8});
 let th=(d.length?t/d.length:6)*5*.85;if(O.weak>0)th*=.75;if(P.vuln>0)th*=1.5;return Math.max(6,th)}
// value of a finished set of effects: damage (vs the enemy's Block and Vulnerable), Block (vs the incoming threat) and everything else
function bTotal(acc,P,O,th){const raw=Math.round((acc.base+acc.flat)*SMUL(P.str))+acc.hits*(O.mk||0)+(P.ins||0)*Math.min(acc.hits,4),eff=Math.floor(raw*(P.weak>0?.75:1)*((O.vuln>0||acc.vl)?1.5:1)),
 dv=Math.max(0,eff-O.blk)+Math.min(eff,O.blk)*.2,need=Math.max(0,th-P.blk),use=Math.min(acc.blk,need),
 bv=use*(P.hp+P.blk<=th*1.3?1.6:1.1)+(acc.blk-use)*(acc.kb?.45:.15);return{val:acc.v+dv+bv,eff}}
// value of an end-of-turn effect sitting in your hand (positive = good for you)
function bEot(x,P,O,S){if(!x)return 0;const a=bFx(x,P,O,S,1,bAcc(),1);return a.v+a.blk*.7+(a.base+a.flat)*.7-(x.addt?4:0)}
// value of playing one card on its own
function bSingle(S,P,O,id){const c=CARDS[id],f=c.fx,a=bFx(f,P,O,S,1,bAcc(),0);let v=bTotal(a,P,O,bThreat(P,O)).val-c.cost*.6+.5;
 if(f.eot)v-=bEot(f.eot,P,O,S)*.6; // playing it keeps its (bad) end-of-turn effect from firing
 return v}
// value of KEEPING a card in hand: the lowest value is discarded first
function bKeep(S,P,O,id){const c=CARDS[id],f=c.fx;
 if(f.unp){ // unplayable: good ones (Fates, Nat 20, Knight...) are kept, bad ones are dumped, dead ones are harmless filler
  if(f.fates)return 100;
  if(f.dump)return -80;
  if(f.eot){const e=bEot(f.eot,P,O,S);return e>=0?10+e:e-(f.dx?8:0)} // dx = discarding it exhausts it for good: great for a bad card
  return -3}
 let v=bSingle(S,P,O,id);
 if(f.sly){const a=bFx(f.sly,P,O,S,1,bAcc(),1);v-=bTotal(a,P,O,bThreat(P,O)).val+4.5} // Sly: the effect is free when discarded (playing costs energy), so these go first
 if(c.cost>P.nrg)v-=1;return v}
function bDiscard(S,i){const P=S.p[i],O=S.p[1-i];let b=0,bs=1e9;P.h.forEach((id,k)=>{const v=bKeep(S,P,O,id);if(v<bs){bs=v;b=k}});return b}
// choose the next card to play this turn (-1 = end the turn)
function bPlan(S,i){const P=S.p[i],O=S.p[1-i],th=bThreat(P,O),cand=[];
 P.h.forEach((id,k)=>{const c=CARDS[id];if(c&&!c.fx.unp)cand.push(k)});
 const kv=P.h.map(id=>bKeep(S,P,O,id)),byKeep=P.h.map((_,k)=>k).sort((a,b)=>kv[a]-kv[b]),
  info=cand.slice(0,12).map(k=>{const c=CARDS[P.h[k]],a=bFx(c.fx,P,O,S,1,bAcc(),0);if(c.fx.eot)a.v-=bEot(c.fx.eot,P,O,S)*.6;return{k,c,a,cost:c.cost,nrg:(c.fx.nrg||0),fg:c.fx.forge||0,fpd:(c.fx.fbonus||0)*(c.fx.hits||1)+(c.fx.fdmg||0),fpb:c.fx.fblk||0}}),m=info.length;
 // exhaust + damage cards that cost energy are one-shot resources: pass 1 plans WITHOUT them, pass 2 adds them only with leftover energy (or if they give lethal)
 const XD=info.reduce((s,x,j)=>s|((x.c.fx.ex&&(x.c.fx.dmg||x.c.fx.bdmg||x.c.fx.fdmg)&&x.cost>0)?1<<j:0),0);
 const srch=(excl,req)=>{let best=0,bm=0;
 for(let mask=1;mask<(1<<m);mask++){if(mask&excl)continue;let cost=0,gain=0,acc=bAcc(),n=0,sel=new Set();
  for(let j=0;j<m;j++)if(mask>>j&1){const x=info[j];cost+=x.cost;gain+=x.nrg;sel.add(x.k);n++;
   const a=x.a;acc.base+=a.base;acc.hits+=a.hits;acc.flat+=a.flat;acc.blk+=a.blk;acc.v+=a.v-x.cost*.6+.5;acc.vl|=a.vl;acc.kb|=a.kb;acc.disc+=a.disc;acc.lose+=a.lose}
  // Forge gained by one card of the set also boosts the Forge-scaled cards played after it (a card's own Forge gain comes after its own hit)
  let FG=0;for(let j=0;j<m;j++)if(mask>>j&1)FG+=info[j].fg;
  if(FG)for(let j=0;j<m;j++)if(mask>>j&1){const x=info[j],e=FG-x.fg;if(e>0){acc.base+=e*x.fpd;acc.blk+=e*x.fpb}}
  if(cost>P.nrg+gain||cost>P.nrg+(gain>0?gain:0))continue;
  if(acc.disc){let d=acc.disc,s=0;for(const k of byKeep){if(!d)break;if(sel.has(k))continue;s-=kv[k];d--}acc.v+=s}
  const r=bTotal(acc,P,O,th),lethal=r.eff>=O.hp+O.blk;
  if(acc.lose>=P.hp-1&&!lethal)continue;
  if(req&&!lethal&&(mask&req)!==req)continue;
  const val=r.val+(lethal?500:0);if(val>best){best=val;bm=mask}}
 return bm};
 let bm=srch(XD,0);if(XD)bm=srch(0,bm);
 if(!bm)return -1;
 const pr=x=>{const f=x.c.fx;return f.nrg||f.draw?0:f.disc?1:(f.str||f.vuln||f.weak||f.mark||f.ins||f.aura||f.forge)&&!f.dmg?2:f.dmg||f.bdmg||f.fdmg?3:4},
  pick2=info.filter((x,j)=>bm>>j&1).sort((a,b)=>pr(a)-pr(b)||((b.c.fx.dmg||0)*(b.c.fx.hits||1))-((a.c.fx.dmg||0)*(a.c.fx.hits||1)));
 return pick2[0].k}
// potions: heal when hurt, block when a big hit is coming, spend buffs/attacks early, nothing is carried unused
function bPotion(S,i){const P=S.p[i],O=S.p[1-i];if(!P.pots.length)return false;const th=bThreat(P,O),deficit=P.max-P.hp;
 for(let k=0;k<P.pots.length;k++){const q=POTIONS[P.pots[k]];if(!q)continue;const f=q.fx;let use;
  const dm=((f.dmg||0)+(O.mk||0))*(f.hits||1)*(O.vuln>0?1.5:1);
  if(dm&&dm>=O.hp+O.blk)use=true;
  else if(f.mhp)use=S.n>=2;
  else if(f.heal)use=deficit>=f.heal*.8||(P.hp<=P.max*.35&&deficit>5);
  else if(f.nrg||f.draw)use=P.h.some(id=>{const c=CARDS[id];return !c.fx.unp&&c.cost>P.nrg&&c.cost<=P.nrg+(f.nrg||0)});
  else if(f.blk&&!f.dmg&&!f.str)use=P.blk<th*.6&&S.n>=2;
  else use=S.n>=2;
  if(S.n>=6)use=true;
  if(use){pot(S,i,k);return true}}
 return false}
// The Fates: stop the cards and effects that would really hurt (always when it would be lethal)
function bReact(S,i){const r=S.rx,c=CARDS[r.id],P=S.p[i],O=S.p[1-i],f=(r.kind==='card'?c.fx:r.kind==='od'?c.fx.od:c.fx.eot)||{};
 if(r.kind==='card'){const n=f.hits||1,per=Math.round(((f.dmg||0)+(f.fbonus?Math.floor((O.fo||0)*f.fbonus):0))*SMUL(O.str))+(P.mk||0),fo=f.foe||{};
  let d=(f.dmg?per*n:0)+(f.bdmg?(O.blk||0)*f.bdmg:0)+(f.fdmg?Math.floor((O.fo||0)*f.fdmg):0);if(O.weak>0)d*=.75;if(P.vuln>0||f.vuln)d*=1.5;d=Math.floor(d);
  if(d>=P.hp+P.blk)return 1;
  return Math.max(0,d-P.blk)+(f.poi||0)*2+(f.vuln||0)*3+(f.weak||0)*3+(f.str||0)*5+(fo.vuln||0)*3+(fo.weak||0)*3+(fo.poi||0)*2-(fo.nrg||0)*4>=14?1:0}
 const a=bFx(f,P,O,S,1,bAcc(),0);return (a.v+a.blk*.8<=-8||a.lose>=P.hp-1)?1:0}
// deck building: of 3 random cards the bot takes the one with the best value for its energy cost
function bCardScore(id){const P={hp:55,max:80,blk:0,str:0,vuln:0,weak:0,poi:0,fo:2,ins:0,mk:0,dr:[1],di:[],h:[],b:{deck:[]}},O={hp:70,blk:0,str:0,vuln:0,weak:0,poi:0,mk:0,fo:0,b:{deck:[]}};return bSingle({n:3},P,O,id)/(CARDS[id].cost+.8)}
function botPick(cls,w){let best=null,bs=-1e9;for(let t=0;t<3;t++){const id=pick(cls,w),s=bCardScore(id);if(s>bs){bs=s;best=id}}return best}

function botMove(){if(G.over!==null||busy)return;
 if(G.rx){if(G.rx.i!==1)return;react(G,1,bReact(G,1));return sync()}
 if(G.t!==1)return;
 if(G.pd&&G.pd.i===1){disc(G,1,bDiscard(G,1));return sync()}
 if(bPotion(G,1))return sync();
 const k=bPlan(G,1);k<0?endT(G,1):play(G,1,k);sync()}

/* ---------------- battle UI ---------------- */
const q=id=>document.getElementById(id),esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function ingest(){pend=0;if(G.id!==curId){curId=G.id;lastEid=-1;Q=[];cur=null;STAGE=null;FEED=[{k:'sys',x:'Duel '+(wins[0]+wins[1]+1)+' begins'}]}
 if(G.ev&&G.ev.id>lastEid){lastEid=G.ev.id;Q.push(...G.ev.l)}if(!busy)Q.length?step():idle()}
function step(){const e=Q.shift();if(!e){busy=0;DISP=null;return idle()}busy=1;playEv(e);DISP=e.s;paint();setTimeout(step,e.ms*SPD)}
function idle(){paint();if(G.over!==null){if(doneId!==G.id)setTimeout(()=>{if(doneId!==G.id&&!busy){doneId=G.id;result()}},900*SPD);return}
 clearTimeout(botT);if(bot&&(G.t===1||(G.rx&&G.rx.i===1)))botT=setTimeout(botMove,700*SPD)}
function fl(id,x,c){const p=q(id);if(!p)return;const r=p.getBoundingClientRect(),d=document.createElement('div');d.className='fl';d.textContent=x;d.style.cssText=`left:${r.left+r.width*(.25+Math.random()*.5)}px;top:${r.top+r.height/2}px;color:${c}`;document.body.appendChild(d);setTimeout(()=>d.remove(),1300)}
function shake(id){const p=q(id);if(p){p.classList.remove('hit');void p.offsetWidth;p.classList.add('hit')}}
function banner(x){const b=document.createElement('div');b.className='bn';b.textContent=x;document.body.appendChild(b);setTimeout(()=>b.remove(),1200)}
const mkc=(w,rel)=>{cur={k:'a',who:w,rel,h:[],b:0,n:[]};FEED.push(cur)};
function playEv(e){const my=i=>i===ME,nx=i=>my(i)?'you':'the opponent';
 if(e.t==='card'||e.t==='pot'){STAGE={i:e.i,k:e.t,id:e.id};popNew=1;mkc(e.i);cur.id=e.id;cur.pot=e.t==='pot'}
 else if(e.t==='disc'){STAGE={i:e.i,k:'dis',id:e.id};popNew=1;const c=CARDS[e.id];if(e.sly)mkc(e.i,'Sly · '+c.n);else FEED.push({k:'sys',x:`${my(e.i)?'You':opn()} discarded ${c.n}`})}
 else if(e.t==='drawn'){STAGE={i:e.i,k:'card',id:e.id};popNew=1;const dc=CARDS[e.id];mkc(e.i,'Drew '+dc.n);cur.id=e.id;if(dc.fx.od)cur.n.push('<span class=ds>'+desc(dc.fx.od,0)+'</span>')}
 else if(e.t==='ask')FEED.push({k:'sys',x:`${my(e.i)?'You':opn()} may stop ${CARDS[e.id].n} with The Fates…`})
 else if(e.t==='stop'){banner('The Fates!');FEED.push({k:'sys',x:`${my(e.i)?'You':opn()} used The Fates: ${CARDS[e.id].n} was stopped`})}
 else if(e.t==='eot')mkc(e.i,'End of turn: '+CARDS[e.id].n)
 else if(e.t==='relic')mkc(e.i,e.n)
 else if(e.t==='turn'){cur=null;banner(my(e.i)?'Your turn':opn()+"'s turn");if(!e.i)FEED.push({k:'sys',x:'Round '+e.n})}
 else if(e.t==='note'){fl(my(e.i)?'pm':'pf',e.w,e.c)}
 else if(e.t==='hit'||e.t==='dot'){const t=my(e.to)?'pm':'pf';fl(t,e.d?'-'+e.d:'Blocked',e.d?'#ff5a44':'#8ab');shake(t);
  if(e.t==='hit'){if(!cur)mkc(1-e.to,'Effect');cur.h.push(e.d);cur.b+=e.b;
   if(bot){if(e.to===1&&e.d>=15&&Math.random()<.6)FEED.push({k:'chat',who:1,x:rnd(['Ouch!','That stung.','Lucky hit.'])});if(e.to===0&&e.d>=15&&Math.random()<.6)FEED.push({k:'chat',who:1,x:rnd(['Feel that?','Not bad, huh?'])})}}
  else FEED.push({k:'sys',x:`${e.w} deals ${e.d} to ${nx(e.to)}`})}
 else if(e.t==='fx'){const t=my(e.i)?'pm':'pf',o=my(e.i)?'pf':'pm',f=e.f;if(!cur)mkc(e.i,'Effect');
  [[f.blk,'Block +'+f.blk,'#6fb3ff',t],[f.str,'Str +'+f.str,'#e8b53a',t],[e.hl,'Heal +'+e.hl,'#47c97e',t],[f.lose,'HP -'+f.lose,'#e0902a',t],[e.dw,'Cards +'+e.dw,'#cfc6e8',t],[f.nrg,'Energy '+(f.nrg>0?'+':'')+f.nrg,'#ffd75a',t],[f.vuln,'Vuln '+f.vuln,'#ff7a5a',o],[f.weak,'Weak '+f.weak,'#ff7a5a',o],[f.poi,'Poison +'+f.poi,'#9be05a',o]].forEach(([v,x,c,g])=>{if(v){fl(g,x,c);cur.n.push(x)}});
  if(f.nx)cur.n.push('next turn: '+desc(f.nx,0));const SI={str:'Str',blk:'Block',vuln:'Vuln',weak:'Weak',poi:'Poison',nrg:'Energy'};[[f.me,t,'you '],[f.foe,o,'foe ']].forEach(([m,g,w])=>m&&Object.entries(m).forEach(([k,v])=>{if(v){const x=SI[k]+' '+(v>0?'+':'')+v;fl(g,x,k==='str'||k==='blk'?'#6fb3ff':'#ff7a5a');cur.n.push(w+x)}}));if(f.disc)cur.n.push('discard '+f.disc);if(e.made&&e.made.length)cur.n.push('created '+CN(e.made))}}
/* wording shown when a potion is used: pick with txt:1/2/3 on the potion in data.js (see POTION_TXT) */
const potSay=(id,who)=>(POTION_TXT[(POTIONS[id]||{}).txt]||POTION_TXT[1]).replace('{you}',who===ME?'You':opn()).replace('{foe}',who===ME?opn():'you');
const kcol=ccol,potCard=id=>{const p=POTIONS[id];return `<div class="drinkcard">${drinkHTML(id)}<h4>${p.n}</h4><p>${desc(p.fx,1)}</p></div>`};
const drinkHTML=(id,sm)=>`<div class="drink${sm?' sm':''}">${pic('potions',id,POTIONS[id].img)}</div>`;
function stage(){const s=STAGE;if(!s)return '<div class=stg><small>Played cards appear here for both players</small></div>';const h=`<div class="stg ${s.i===ME?'me':'op'}"><div class=pl>${s.k==='pot'?potSay(s.id,s.i):(s.i===ME?'You':opn())+' '+(s.k==='dis'?'discarded':'played')}</div><div class="sc${popNew?' pop':''}">${s.k==='pot'?potCard(s.id):ch(s.id)}</div></div>`;popNew=0;return h}
function feedHTML(){return FEED.slice(-80).map(m=>{if(m.k==='sys')return `<div class=sy>${m.x}</div>`;const w=m.who===ME?'me':'op',n=m.who===ME?'You':opn();
 if(m.k==='chat')return `<div class="bb ch ${w}"><small>${n}</small>${esc(m.x)}</div>`;
 const t=m.rel?`<b>${m.rel}</b>`:`<span class=chip style="--k:${m.pot?'#c9a227':kcol(CARDS[m.id])}">${m.pot?POTIONS[m.id].n:CARDS[m.id].n}</span>`,sm=m.h.reduce((a,b)=>a+b,0);
 return `<div class="bb ${w}"><small>${m.pot?potSay(m.id,m.who):n+(m.rel?'':' played')}</small>${t}${m.h.length?` hits ${m.h.join('+')}${m.h.length>1?'='+sm:''}${m.b?` <em>(${m.b} blocked)</em>`:''}`:''}${m.n.length?'<br>'+m.n.join(' · '):''}</div>`}).join('')}
function drawFeed(){const f=q('fd');if(!f)return;const h=feedHTML();if(h!==FH){FH=h;f.innerHTML=h;f.scrollTop=f.scrollHeight}}
function addChat(w,x){FEED.push({k:'chat',who:w,x});drawFeed()}
function say(x){const i=q('ci');x=(x||(i&&i.value)||'').trim().slice(0,80);if(!x||!R||Date.now()-lastSay<600)return;lastSay=Date.now();if(i)i.value='';R.emit('m',{t:'chat',x});addChat(ME,x)}
function spd(){SPD=SPD===1?.45:1;paint()}
function shell(){HK='';FH='';show(`<div class=bt><div class=bm><div class="pn foe" id=pf></div><div id=sg></div><div class=pn id=pm></div><div class=row id=hd></div><p id=ct></p></div><aside class="pn fd sb"><h3>Battle log</h3><div id=fd></div>${R?`<div class=cin><input id=ci maxlength=80 placeholder="Chat with your opponent…" style="flex:1;width:auto"><button data-c="say()">Send</button></div><div class=em>${['GG','Nice!','Oops','Wow','Good luck'].map(x=>`<button class=g data-c="say('${x}')">${x}</button>`).join('')}</div>`:''}</aside></div>`);
 const ci=q('ci');ci&&ci.addEventListener('keydown',e=>{if(e.key==='Enter')say()})}
const relIcon=r=>`<span class="tipb rbtn">${pic('relics',r,RELICS[r].img,'ri')}<span class=tipx><b>${RELICS[r].n}</b><br>${rdesc(RELICS[r],1)}</span></span>`,potIcon=p=>`<span class="tipb rbtn">${drinkHTML(p,1)}<span class=tipx><b>${POTIONS[p].n}</b><br>${desc(POTIONS[p].fx,1)}</span></span>`;
/* potions in battle: image-only buttons in your own panel (away from End turn / Deck / Forfeit); hover shows name + effect */
function potBelt(S){const P=S.p[ME];if(!P.pots.length)return '';const on=canAct()&&!S.rx&&!(S.pd&&S.pd.i===ME);return `<div class=belt>${P.pots.map((p,k)=>`<button class="pbtn tipb" ${on?'':'disabled'} data-c="act('pot',${k})">${drinkHTML(p)}<span class=tipx><b>${POTIONS[p].n}</b><br>${desc(POTIONS[p].fx,1)}</span></button>`).join('')}</div>`}
/* an aura shown as just what it gives: icon + number per effect */
function auraChips(a){const K=['blk','heal','dmg','draw','nrg','str','forge','poi','vuln','weak','sap','mark','ins','gold'],o=[];[a,a.me,a.foe].forEach(f=>f&&K.forEach(k=>f[k]&&o.push(ico(k)+' '+f[k])));return o.join(' ')||ico('aura')}
function side(p,mine,S){const k=p.b.cls,nx=Object.keys(p.nx||{}).length,T=(c,t,x)=>x?`<span class="tag tipb">${c}<span class=tipx>${t}</span></span>`:'',U=(c,t)=>`<span class=tipb>${c}<span class=tipx>${t}</span></span> `;return `<div style="display:flex;gap:12px;align-items:center">${cpor(k)}<div style="flex:1;min-width:0"><div class=pl1><b>${esc(p.b.name||'Player')}${mine?' (you)':''} · ${CLASSES[k].name}</b>${S.t===(mine?ME:1-ME)?'<span class=trn>(turn)</span>':''}<div class=bar><div style="width:${Math.max(0,p.hp/p.max*100)}%"></div></div></div><div class=pl2>${U(ico('hp')+' '+Math.max(0,p.hp)+'/'+p.max,'Health: at 0 you lose the duel')}${p.blk?U(ico('blk')+' '+p.blk,'Block: soaks up damage before your health, wears off at the start of your next turn'):''}${T(ico('str')+' '+p.str,'Strength: '+(p.str<0?'':'+')+Math.round(CFG.strPct*100)+'% damage on every hit, per point',p.str)}${T(ico('hit')+' '+p.hc,'Hits made this turn',p.hc)}${T(ico('vuln')+' '+p.vuln,'Takes 50% more damage',p.vuln)}${T(ico('weak')+' '+p.weak,'Deals 25% less damage',p.weak)}${T(ico('poi')+' '+p.poi,'Poison: damage at turn start (Block absorbs it), then it drops by 1',p.poi)}${T(ico('mark')+' '+p.mk,'Takes +'+p.mk+' damage from every hit and poison tick',p.mk)}${T(ico('ins')+' '+p.ins,'Next attack deals +'+p.ins+' damage per hit',p.ins)}${T(ico('forge')+' '+(p.fo||0),'Forge: your Forged Blade permanently deals this much extra damage for the rest of the fight (it never decays). Some cards also use it.',p.fo)}${T(ico('und')+' '+p.und,'Undying: survive lethal damage once, at 1 HP',p.und)}${T(ico('nrg')+' 0','Cannot gain Energy from cards, relics or potions',p.ne)}${(p.au||[]).map(a=>T(auraChips(a),'Each turn: '+desc(a,1,null),1)).join('')} ${mine?`<span class="orb tipb">${p.nrg}<span class=tipx>Energy: spend it to play cards. It refills every turn</span></span>`:U(ico('draw')+' '+(p.hn??p.h.length),'Cards in their hand')}${T(ico('dump')+' '+p.xc,'Cards removed from play for the rest of this fight',p.xc)}${nx?`<span class="tag n">Next turn: ${desc(p.nx,0)}</span>`:''}<span class=pitems>${p.b.relics.map(relIcon).join('')}${mine?potBelt(S):''}</span></div></div></div>`}
function peek(S){const P=S.p[ME],O=S.p[1-ME];if(P.pk!==S.n||S.t!==ME)return '';const L=O.dr.slice(-5).reverse();return `<div style="margin-top:6px"><b>Their next hand:</b><div class="row pk">${L.map(id=>ch(id)).join('')||'<i>unknown</i>'}</div>${O.dr.length<5?' <small>(their deck will reshuffle, the rest is unknown)</small>':''}</div>`}
function rxText(S){const r=S.rx;if(!r)return '';const c=CARDS[r.id],f=(r.kind==='card'?c.fx:r.kind==='od'?c.fx.od:c.fx.eot)||{};
 if(r.i!==ME)return `<b>${esc(nm(S,r.i))} may use The Fates to stop ${c.n}…</b> `;
 return `<span class="pn act" style="display:inline-block;margin:4px 0"><b>The Fates:</b> ${r.kind==='card'?esc(nm(S,r.by))+' played':r.kind==='od'?'drawn':'end of turn'} <b>${c.n}</b> (${desc(f,1)})<br><button data-c="act('rx',1)">Stop it (exhausts both)</button> <button class=g data-c="act('rx',0)">Let it happen</button></span> `}
/* squeeze the hand into one row: overlap cards just enough to fit the width available */
function fitHand(){const h=q('hd');if(!h||innerWidth<700)return;const n=h.children.length;if(n<2)return;const z=parseFloat(getComputedStyle(h).getPropertyValue('--z'))||1,w=176*z,avail=h.clientWidth-60,ov=Math.min(w*.6,Math.max(8*z,(n*w-avail)/n));h.style.setProperty('--ov',(ov/2/z)+'px')}
addEventListener('resize',fitHand);
function paint(){if(doneId===G.id)return;if(!q('pf'))shell();const S=G,P=S.p[ME],my=canAct()&&!S.rx,pd=my&&S.pd&&S.pd.i===ME,v=i=>DISP?{...S.p[i],...DISP[i]}:S.p[i];
 q('pf').innerHTML=side(v(1-ME),0,S)+peek(S);q('pm').innerHTML=side(v(ME),1,S);q('pf').classList.toggle('act',S.t!==ME);q('pm').classList.toggle('act',S.t===ME);q('sg').innerHTML=stage()+(S.rx?`<div style="text-align:center">${rxText(S)}</div>`:'');
 const O2=S.p[1-ME],hk=P.h.join()+'|'+P.nrg+'|'+my+'|'+S.t+'|'+pd+'|'+[P.str,P.ts,P.weak,P.ins,P.fo,P.blk,O2.vuln,O2.mk].join();if(hk!==HK){HK=hk;DC={a:P,o:O2};q('hd').innerHTML=P.h.map((id,k)=>ch(id,pd?`act('disc',${k})`:my?`act('play',${k})`:'','',!pd&&(S.t!==ME||CARDS[id].cost>P.nrg||CARDS[id].fx.unp))).join('');DC=null;fitHand()}
 q('ct').innerHTML=`${pd?`<b style="color:var(--ac)">Choose ${S.pd.n} card${S.pd.n>1?'s':''} to discard</b> `:S.pd?'<b>'+opn()+' is choosing a discard…</b> ':''} <button ${my&&!pd?'':'disabled'} class="${my&&!pd&&!P.h.some(id=>CARDS[id].cost<=P.nrg&&!CARDS[id].fx.unp)?'pulse':''}" data-c="act('end')">End turn (E)</button> <button class=g data-c="deckView('dr')">Deck</button> <button class=g data-c="spd()">${SPD<1?'Fast':'Normal'}</button> <button class=g data-c="quit()">Forfeit</button> <small>Draw ${P.dr.length} · Discard ${P.di.length} · Exhausted ${P.xc} · keys 1-9 play</small>`;drawFeed()}
document.addEventListener('keydown',e=>{if(!G||!q('pf')||e.target.tagName==='INPUT'||!canAct())return;
 if(G.pd){if(/^[1-9]$/.test(e.key)&&G.p[ME].h[e.key-1])act('disc',e.key-1);return}
 if(e.key==='e'||e.key==='E'||e.key===' '){e.preventDefault();act('end')}else if(/^[1-9]$/.test(e.key)){const P=G.p[ME],c=CARDS[P.h[e.key-1]];if(c&&c.cost<=P.nrg&&!c.fx.unp)act('play',e.key-1)}});
function result(){const win=G.over===ME;wins[win?0:1]++;Me.pots=[...G.p[ME].pots];Me.gold=Math.max(0,Me.gold+(G.p[ME].gd||0));Me.mhp-=G.p[ME].md||0;const g=CFG.rewGold+(win?CFG.winBonus:0);Me.gold+=g;
 if(wins[0]>=CFG.win||wins[1]>=CFG.win){const w=wins[0]>=CFG.win;return show(`<h1>${w?'You win the match!':'You lost the match'}</h1><p>Final score ${wins[0]}–${wins[1]}</p><button data-c="reload()">Play again</button>`)}
 rw={win,g,s:[{c:Array.from({length:3},()=>pick(Me.cls,CFG.rewW)),got:0}],r:win?[]:sh(rpool()).slice(0,3),gotR:0,pot:'',lost:[]};
 if(win)for(let n=0;n<(G.p[ME].rw||0);n++)rw.s.push({c:Array.from({length:3},()=>pick(Me.cls,CFG.pullW)),got:0,x:1});
 for(let n=0;n<(G.p[ME].fg||0)&&Me.deck.length>5;n++){const el=Me.deck.map((x,k)=>k).filter(k=>!CARDS[Me.deck[k]].fx.eternal);if(!el.length)break;rw.lost.push(Me.deck.splice(el[Math.random()*el.length|0],1)[0])}
 if(Me.pots.length<potCap()&&Math.random()<.5){const p=rnd(potIds());Me.pots.push(p);rw.pot=POTIONS[p].n}rewUI()}
function rewUI(){show(`<div class=rew id=rew><h1>${rw.win?'Victory':'Defeat'} · Score ${wins[0]}–${wins[1]}</h1><p>+${rw.g} gold${rw.win?' (winner bonus!)':''}${rw.pot?` · found ${rw.pot}`:''}</p>
 ${rw.lost&&rw.lost.length?`<p class=l><b>The Idiot:</b> you forgot ${CN(rw.lost)} (removed from your deck).</p>`:''}${rw.s.map((s,j)=>`<h3>${s.x?'Comet: take an extra card':'Take a card'} ${s.got?'(taken)':''}</h3><div class=row>${s.c.map((id,k)=>ch(id,s.got?'':`rwC(${j},${k})`,'',s.got)).join('')}</div>`).join('')}
 ${rw.win?'':`<h3>Loser bonus: take a relic ${rw.gotR?'(taken)':''}</h3><div class="row rrow">${rw.r.map((id,k)=>`<div class="pn rchoice" data-c="${rw.gotR?'':`rwR(${k})`}">${rbig(id)}<b>${RELICS[id].n}</b><br><small>${rdesc(RELICS[id],1)}</small></div>`).join('')||'No relics left!'}</div>`}
 <p><button data-c="nextRound()">Back to the tavern</button></p></div>`);fitRew()}
/* size the reward cards so the whole screen fits without scrolling */
function fitRew(){const e=q('rew');if(!e||!rw)return;const rows=rw.s.length,z=Math.max(.42,Math.min(1.1,(innerHeight-30-130-rows*40-(rw.win?0:190)-64)/(rows*262)));e.style.setProperty('--rz',innerWidth<900?1:z)}
addEventListener('resize',fitRew);
function rwC(j,k){const s=rw.s[j];if(!s||s.got)return;Me.deck.push(s.c[k]);s.got=1;rewUI()}
function rwR(k){Me.relics.push(rw.r[k]);rw.gotR=1;rewUI()}
function nextRound(){genShop();shopUI()}
function reload(){location.reload()}
document.addEventListener('click',e=>{const t=e.target.closest('[data-c]');if(!t||t.disabled)return;const m=/^(\w+)\((.*)\)$/.exec(t.dataset.c);if(!m||typeof window[m[1]]!=='function')return;let a=[];try{a=JSON.parse('['+m[2].replace(/'/g,'"')+']')}catch(_){}try{window[m[1]](...a)}catch(err){toast("Error: "+err.message)}});
// shrink card text until it fits its box (runs on every card that appears)
let fitT=0;function fitCards(){document.querySelectorAll('.c p').forEach(p=>{if(p.dataset.f||!p.clientHeight)return;p.dataset.f=1;let s=parseFloat(getComputedStyle(p).fontSize);while(p.scrollHeight>p.clientHeight+1&&s>6){s-=.5;p.style.fontSize=s+'px'}})}
new MutationObserver(()=>{cancelAnimationFrame(fitT);fitT=requestAnimationFrame(fitCards)}).observe(document.body,{childList:true,subtree:true});

// ---- deck viewer (battle): draw pile, discard, exhausted, starting deck. Order is hidden.
let DK=0;
function deckView(t){const S=G;if(!S||doneId===S.id)return;const P=S.p[ME];DK=t||DK||'dr';let o=document.getElementById('dk');if(!o){o=document.createElement('div');o.id='dk';document.body.appendChild(o)}
 const L={dr:P.dr,di:P.di,xl:P.xl||[],all:P.b.deck},nm={dr:'Draw pile',di:'Discard pile',xl:'Exhausted',all:'Starting deck'};
 const grp=a=>{const m={};a.forEach(id=>m[id]=(m[id]||0)+1);return Object.entries(m).sort((x,y)=>CARDS[x[0]].n.localeCompare(CARDS[y[0]].n))};
 o.innerHTML=`<div class=dkb><div class=row style="align-items:center">${Object.keys(L).map(k=>`<button class="${k===DK?'':'g'}" data-c="deckView('${k}')">${nm[k]} (${L[k].length})</button>`).join('')}<button class=g data-c="deckClose()" style="margin-left:auto">Close</button></div><p><small>Card order is hidden. You hold ${P.h.length} cards in hand. Click a tab again to refresh.</small></p><div class=row>${grp(L[DK]).map(([id,n])=>ch(id,'',n>1?`<span class=cnt>×${n}</span>`:'')).join('')||'<p>Nothing here.</p>'}</div></div>`;o.style.display='block'}
function deckClose(){const o=document.getElementById('dk');if(o)o.style.display='none'}
pickClass();

/* card text auto-fit: shrink the art strip first (never below --artmin, so art always shows), then the font a little */
function fitCards(all){document.querySelectorAll(all?'.c':'.c:not([data-f])').forEach(c=>{const p=c.querySelector('p'),t=c.querySelector('.top');if(!p||!t||!c.offsetHeight)return;c.dataset.f=1;p.style.fontSize='';t.style.height='';
 const cs=getComputedStyle(c),art=parseFloat(cs.getPropertyValue('--art'))||t.offsetHeight,min=parseFloat(cs.getPropertyValue('--artmin'))||art*.7,f0=parseFloat(getComputedStyle(p).fontSize),fmin=Math.max(f0*.78,7),over=()=>p.scrollHeight>p.clientHeight+1;
 let h=art,f=f0;while(over()&&h>min){h=Math.max(min,h-6);t.style.height=h+'px'}while(over()&&f>fmin){f-=.5;p.style.fontSize=f+'px'}const min2=min*.8;while(over()&&h>min2){h=Math.max(min2,h-4);t.style.height=h+'px'}})}
let fitQ=0;new MutationObserver(()=>{if(!fitQ)fitQ=requestAnimationFrame(()=>{fitQ=0;fitCards()})}).observe(document.body,{childList:true,subtree:true});
addEventListener('resize',()=>fitCards(1));document.fonts&&document.fonts.ready.then(()=>fitCards(1));
