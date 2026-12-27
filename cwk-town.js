/* Shared local-device rewards; no names, accounts or server requests. */
(()=>{'use strict';
const K='cwk-town-v1', LAYOUT='cwk-town-layout-v2', SOUND='cwk-sound-v1', defs=[
 ['math-mastery','Math Academy','🏫','Math Mastery Academy','Navy & gold school'],
 ['rescue-mrs-biko','Hero HQ','🦸','Rescue Mrs. Biko!','Hero headquarters'],
 ['code-quest','Robot Lab','🤖','Code Quest','Robotics laboratory'],
 ['tiny-home-tycoon','Neighborhood','🏡','Tiny Home Tycoon','Tiny home community'],
 ['drone-rescue-academy','Rescue Station','🚁','Drone Rescue Academy','Air rescue station'],
 ['hoodie-hustle','Design Studio','👕','Hoodie Hustle','Fashion workshop'],
 ['math-cafe','Town Café','☕','The Sweet Spot Café','Community café'],
 ['bridge-builders','River Bridge','🌉','Bridge Builders','Town crossing']
];
const extraDefs=[
 {id:'road',label:'Road',cost:1,requires:0,desc:'Connect your buildings.'},
 {id:'sidewalk',label:'Sidewalk',cost:1,requires:0,desc:'Make room for walkers.'},
 {id:'park',label:'Park & playground',cost:3,requires:1,desc:'Give your neighbors a place to play.'},
 {id:'solar',label:'Solar panels',cost:4,requires:2,desc:'Collect energy from sunlight.'},
 {id:'ev',label:'EV charging',cost:5,requires:3,desc:'Power electric vehicles.'},
 {id:'wind',label:'Wind turbine',cost:5,requires:4,desc:'Generate energy from wind.'}
];
const extraCosts=Object.fromEntries(extraDefs.map(e=>[e.id,e.cost]));
function read(k,def){try{return JSON.parse(localStorage.getItem(k))??def}catch{return def}}
function write(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}
function get(){let s=read(K,{});let layout=read(LAYOUT,s.layout??null);if(!layout||typeof layout!=='object'||Array.isArray(layout))layout=null;return {awards:s.awards&&typeof s.awards==='object'?s.awards:{},buildings:s.buildings&&typeof s.buildings==='object'?s.buildings:{},name:typeof s.name==='string'?s.name:'STEM Town',layout}}
function saveTown(s){const previous=read(K,{});if(!write(K,s))return false;if(s.layout&&!write(LAYOUT,s.layout)){write(K,previous);return false;}return true;}
function add(s,game,level,stars){let key=game+':'+level;s.awards[key]=Math.max(Number(s.awards[key])||0,Math.max(0,Math.min(3,Number(stars)||0)));}
function sync(s=get()){
 const importMap=(game,map)=>Object.entries(map||{}).forEach(([k,v])=>{if(Number(v)>0)add(s,game,k,v)});
 let math=read('math-mastery-academy-v1',{});(math.records||[]).forEach((r,i)=>{if(r.passed)add(s,'math-mastery',i+1,r.best===50?3:r.best>=48?2:1)});
 let rescue=read('stem-rescue-biko-v2',{});for(const mode of ['junior','elite'])Object.entries(rescue[mode]||{}).forEach(([k,v])=>{if(Number(v)>0)add(s,'rescue-mrs-biko',mode+'-'+k,v)});
 for(const grade of [3,4,5]){const hr=read('cwk-home-run-code-g'+grade+'-v1',{});if(hr.version===1&&hr.grade===grade){for(let i=0;i<7;i++){const v=hr.best?.[i];if(!Number.isInteger(v)||v<1||v>3)break;add(s,'home-run-code','grade-'+grade+'-'+(i+1),v);}}}
 let sports=read('cwk-code-score-v1',{});if(sports.version===1)for(const mode of ['soccer','basketball']){const map=sports.stars?.[mode]||{};for(let i=0;i<8;i++){if(!Number.isInteger(map[i])||map[i]<1||map[i]>3)break;add(s,'sports-code',mode+'-'+(i+1),map[i]);}}
 importMap('code-quest',read('cq-progress-v1',{}));importMap('drone-rescue-academy',read('drone-rescue-progress-v1',{}));
 Object.entries(read('tht-design-v1',{})).forEach(([k,v])=>{if(v?.approved)add(s,'tiny-home-tycoon',k,v.stars||1)});
 let sneaker=read('cwk:sneaker-mogul:beta:v1',{});if(sneaker.version===1&&Number.isInteger(sneaker.stage)&&sneaker.stage>=0&&sneaker.stage<=8){for(let i=1;i<=sneaker.stage;i++){const finalStars=i===8&&Number.isInteger(sneaker.stars)&&sneaker.stars>=1&&sneaker.stars<=3?sneaker.stars:1;add(s,'sneaker-mogul',i,finalStars);}}
 let hoodie=read('hoodie-hustle-v1',{});for(let i=1;i<=Math.min(8,Number(hoodie.stage)||0);i++)add(s,'hoodie-hustle',i,1);
 let cafe2=read('cwk-math-cafe-v2',{});if(cafe2.version===2){const cafeAwards=[5,1,2,3,4];(cafe2.passed||[]).forEach(i=>{if(cafeAwards[i])add(s,'math-cafe',cafeAwards[i],cafe2.stars?.[i]||1)})}else{let cafe=read('cwk-math-cafe-v1',{});(cafe.passed||[]).forEach(i=>add(s,'math-cafe',i+1,cafe.stars?.[i]||1));}
 let empire=read('cwk-cafe-empire-v1',{});if(empire.version===1)importMap('math-cafe',empire.milestones);
 let bridge=read('cwk-bridge-v1',[]),bridgeStars=read('cwk-bridge-stars-v1',{});if(Array.isArray(bridge))bridge.forEach(i=>add(s,'bridge-builders',i+1,bridgeStars[i]||1));
 write(K,s);return s;
}
function totals(s){const stars=Object.values(s.awards).reduce((a,b)=>a+(Number(b)||0),0);let spent=Object.values(s.buildings).reduce((a,b)=>a+(Number(b)||0)*5,0)+Object.values(s.layout||{}).reduce((a,id)=>a+(extraCosts[id]||0),0);return {stars,coins:Math.max(0,stars*3-spent),spent}}
const enabled=()=>read(SOUND,false)===true;let a;
function play(){if(!enabled())return;try{a??=new Audio('./success.mp3');a.volume=.35;a.currentTime=0;a.play().catch(()=>{})}catch{}}
function celebrate(){play();if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const n=document.createElement('div');n.className='cwk-celebrate';n.setAttribute('aria-hidden','true');n.textContent='✦  ✧  ✦';document.body.append(n);setTimeout(()=>n.remove(),850)}
function update(){let el=document.querySelector('#cwk-wallet');if(el)el.textContent='🪙 '+totals(sync()).coins+' town coins';let b=document.querySelector('#cwk-mute');if(b){b.textContent=enabled()?'🔊 Sound on':'🔇 Sound off';b.setAttribute('aria-pressed',String(enabled()))}}
function award(game,level,stars){const s=sync();add(s,game,level,stars);write(K,s);update();celebrate()}
const api={defs,extraDefs,extraCosts,read,write,get,sync,totals,award,celebrate,enabled,update,saveTown};window.CWK=api;
document.addEventListener('DOMContentLoaded',()=>{if(!document.body||document.body.dataset.noTownBar)return;const bar=document.createElement('div');bar.className='cwk-townbar';const game=document.createElement('a');game.href='./';game.textContent='← All games';const town=document.createElement('a');town.href='./town.html';town.textContent='🏘 My STEM Town';const wallet=document.createElement('span');wallet.id='cwk-wallet';const mute=document.createElement('button');mute.type='button';mute.id='cwk-mute';mute.onclick=()=>{write(SOUND,!enabled());update();if(enabled())play()};bar.append(game,town,wallet,mute);document.body.prepend(bar);update();window.addEventListener('storage',update);window.addEventListener('pageshow',update)});
})();

