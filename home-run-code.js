/* Home Run Code — original grade-banded arithmetic & defensive programming. */
const HRC=(()=>{
'use strict';
const grades=[3,4,5], careers=['Rookie','Starting Player','All-Star','Team Captain','MVP','League Champion','Hall of Famer'];
const hits=['','Single','Double','Triple','HOME RUN'];
const caps=[10,10,10,10,10,10,10],innings=[1,1,1,2,2,2,3];
const bases=['First','Second','Third','Home'],dirs={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
const rnd=(a,b,r=Math.random)=>a+Math.floor(r()*(b-a+1));
function exact(dmin,dmax,nmin,nmax,r){const d=rnd(dmin,dmax,r),lo=Math.ceil(nmin/d),hi=Math.floor(nmax/d);const q=rnd(lo,hi,r);return [d*q,d,q]}
function question(grade,tier,r=Math.random){
  let a,b,op,answer,scale=1,topic,display;
  const pick=rnd(0,2,r);
  function times(x,y){a=x;b=y;op='×';answer=a*b;topic='Multiplication'}
  function div(dmin,dmax,nmin,nmax){[a,b,answer]=exact(dmin,dmax,nmin,nmax,r);op='÷';topic='Exact division'}
  function factDiv(min){const d=rnd(min,10,r),q=rnd(min,10,r);a=d*q;b=d;answer=q;op='÷';topic='Exact division'}
  function sum(x,y,minus=false){a=minus?Math.max(x,y):x;b=minus?Math.min(x,y):y;op=minus?'−':'+';answer=minus?a-b:a+b;topic=minus?'Subtraction':'Addition'}
  if(grade===3){
    if(tier===1){if(pick===0)times(rnd(2,10,r),rnd(2,10,r));else if(pick===1)factDiv(2);else sum(rnd(23,199,r),rnd(21,99,r),r()<.5)}
    if(tier===2){if(pick===0)times(rnd(6,10,r),rnd(5,10,r));else if(pick===1)factDiv(3);else sum(rnd(110,499,r),rnd(101,399,r),r()<.5)}
    if(tier===3){if(pick===0)times(rnd(7,10,r),rnd(7,10,r));else if(pick===1)factDiv(4);else sum(rnd(250,580,r),rnd(110,420,r),r()<.5)}
    if(tier===4){if(pick===0){const x=rnd(4,9,r),y=rnd(4,9,r),z=rnd(5,25,r);display=x+' × '+y+' + '+z;answer=x*y+z;topic='Two-step problem'}else if(pick===1)factDiv(5);else sum(rnd(415,599,r),rnd(113,399,r),r()<.5)}
  }else if(grade===4){
    if(tier===1){if(pick===0)times(rnd(24,99,r),rnd(4,9,r));else if(pick===1)div(3,9,102,999);else sum(rnd(1120,9899,r),rnd(350,899,r),r()<.5)}
    if(tier===2){if(pick===0)times(rnd(110,899,r),rnd(3,9,r));else if(pick===1)div(4,9,220,999);else times(rnd(13,49,r),rnd(12,49,r))}
    if(tier===3){if(pick===0)times(rnd(23,89,r),rnd(13,79,r));else if(pick===1)div(4,9,350,999);else sum(rnd(10110,87599,r),rnd(1310,7199,r),true)}
    if(tier===4){if(pick===0)times(rnd(32,99,r),rnd(27,99,r));else if(pick===1)div(3,9,1002,9999);else {const x=rnd(13,35,r),y=rnd(11,25,r),z=rnd(100,299,r);display=x+' × '+y+' + '+z;answer=x*y+z;topic='Two-step problem'}}
  }else{
    if(tier===1){if(pick===0)times(rnd(112,999,r),rnd(12,29,r));else if(pick===1)div(3,9,120,999);else{scale=100;sum(rnd(321,9989,r),rnd(111,5399,r),r()<.5)}}
    if(tier===2){if(pick===0)times(rnd(113,899,r),rnd(12,69,r));else if(pick===1)div(12,39,160,999);else{scale=100;sum(rnd(2571,19989,r),rnd(1321,9999,r),r()<.5)}}
    if(tier===3){if(pick===0)times(rnd(123,999,r),rnd(35,98,r));else if(pick===1)div(12,59,400,999);else div(12,79,1020,9999)}
    if(tier===4){if(pick===0)times(rnd(321,999,r),rnd(32,99,r));else if(pick===1)div(13,89,1200,9999);else{const x=rnd(12,99,r),y=rnd(12,39,r),z=rnd(140,799,r);display=x+' × '+y+' − '+z;answer=x*y-z;if(answer<0){display=x+' × '+y+' + '+z;answer=x*y+z}topic='Two-step problem'}}
  }
  if(scale===100){topic='Decimal '+topic.toLowerCase();display=(a/scale).toFixed(2)+' '+op+' '+(b/scale).toFixed(2);answer/=scale}
  return{display:display||a+' '+op+' '+b,answer,scale,topic,tier,op:op||'mixed',a,b};
}
function tierFor(p,level){const cycle=[1,2,1,3,2,4,1,3,2,4];let t=cycle[(p+level*2)%cycle.length];if(level>=3&&t===1)t=2;if(level>=5&&t===2&&p%2===0)t=3;return t}
function newQuestion(grade,m,r=Math.random){let q;const tier=tierFor(m.pitches,m.level);for(let i=0;i<30;i++){q=question(grade,tier,r);if(!m.seen.includes(q.display))break}m.seen.push(q.display);return q}
function gradeAnswer(q,value){const v=Number(value);if(String(value).trim()===''||!Number.isFinite(v))return 'invalid';const delta=Math.abs(v-q.answer);if(delta<1e-8)return 'hit';if(delta<=1/q.scale+1e-8)return 'foul';return 'strike'}
function fresh(grade){return{version:1,grade,sport:'softball',avatar:0,team:'STEM Stars',color:'navy',jersey:'7',best:{},match:null}}
function unlocked(d,n){return Number.isInteger(n)&&n>=0&&n<careers.length&&Array.from({length:n},(_,i)=>d.best[i]>0).every(Boolean)}
function highest(d){let i=careers.findIndex((_,n)=>!d.best[n]);return i<0?6:i}
function newMatch(grade,level,r=Math.random){
 const m={grade,level,inning:1,maxInnings:innings[level],cap:caps[level],phase:'batting',pitches:0,inningPitches:0,correct:0,outs:0,strikes:0,runs:0,opponent:0,hits:0,atBats:0,hitCounts:[0,0,0,0,0],runners:[false,false,false],seen:[],defenseSolved:0,defenseFailures:0,defensePenalties:0,code:[],last:null,question:null};
 m.question=newQuestion(grade,m,r);return m;
}
function advanceRunners(before,tier){
 let runs=0,after=[false,false,false];const moves=[];
 for(let i=2;i>=0;i--)if(before[i]){const from=i+1,to=from+tier;moves.push({from,to:Math.min(4,to)});if(to>=4)runs++;else after[to-1]=true}
 moves.push({from:0,to:tier});if(tier>=4)runs++;else after[tier-1]=true;
 return {runs,after,moves};
}
function pitch(m,value,r=Math.random){
 if(m.phase!=='batting')return null;const q=m.question,type=gradeAnswer(q,value);if(type==='invalid')return null;
 m.pitches++;m.inningPitches++;let runs=0,moves=[],label;
 if(type==='hit'){
  m.correct++;m.hits++;m.atBats++;m.hitCounts[q.tier]++;m.strikes=0;const a=advanceRunners(m.runners,q.tier);m.runners=a.after;runs=a.runs;m.runs+=runs;moves=a.moves;label=hits[q.tier]+'!'+(runs?' '+runs+' run'+(runs===1?'':'s')+' scored.':'');
 }else if(type==='foul'){m.strikes=Math.min(2,m.strikes+1);label='Foul ball! So close. Correct answer: '+q.answer+'.'}
 else{m.strikes++;label='Strike! Correct answer: '+q.answer+'.';if(m.strikes===3){m.outs++;m.atBats++;m.strikes=0;label='Strike three — batter out. Correct answer: '+q.answer+'.'}}
 const end=m.outs>=3||m.inningPitches>=m.cap;
 m.last={type,label,q:q.display,answer:q.answer,tier:q.tier,runs,moves,end};
 if(end){m.phase='defense';m.question=null;m.code=[];m.defensePenalties=0}else m.question=newQuestion(m.grade,m,r);
 return m.last;
}
const scenarios=[
 {start:[0,4],ball:[2,2],targets:[0],cones:[]},
 {start:[4,4],ball:[2,1],targets:[1],cones:[[3,3]]},
 {start:[0,0],ball:[3,2],targets:[2],cones:[[1,0],[1,1],[2,2]]},
 {start:[4,0],ball:[1,3],targets:[0],cones:[[2,0],[2,1],[2,2]]},
 {start:[0,4],ball:[3,1],targets:[0,1],cones:[[1,3],[2,3],[2,2]]},
 {start:[4,4],ball:[0,1],targets:[1,2],cones:[[2,1],[2,2],[2,3]]},
 {start:[0,0],ball:[4,3],targets:[2,3],cones:[[2,0],[2,1],[2,2],[2,3]]},
 {start:[4,0],ball:[1,4],targets:[0,3],cones:[[3,1],[3,2],[3,3]]}
];
function scenario(m){let s=scenarios[(m.level+Math.max(0,m.inning-1))%scenarios.length];if(m.level<4&&s.targets.length>1)s={...s,targets:[s.targets[0]]};if(m.level>=4&&s.targets.length===1)s={...s,targets:[s.targets[0],(s.targets[0]+1)%4]};return s}
const same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
function defensiveCase(s,code,target){
 let pos=[...s.start],collected=same(pos,s.ball);const trace=[{pos:[...pos],collected,event:'start'}];
 const fail=(message,index)=>({ok:false,message,index,trace});
 for(let i=0;i<code.length;i++){const b=code[i];
  if(b.type==='move'){let d=dirs[b.dir];if(!d)return fail('Unknown direction.',i);for(let j=0;j<b.count;j++){const next=[pos[0]+d[0],pos[1]+d[1]];if(next.some(v=>v<0||v>4))return fail('Block '+(i+1)+' moves off the field.',i);if(s.cones.some(c=>same(c,next)))return fail('Block '+(i+1)+' runs into a training cone.',i);pos=next;if(same(pos,s.ball))collected=true;trace.push({pos:[...pos],collected,event:'move',index:i})}}
  else if(b.type==='throw'||b.type==='if'){
   if(b.type==='if'&&b.condition!==target){trace.push({pos:[...pos],collected,event:'skip',index:i});continue}
   if(!collected)return fail('Collect the ball before making a throw.',i);
   if(b.base!==target)return fail('The runner is headed to '+bases[target]+', but your code threw to '+bases[b.base]+'.',i);
   trace.push({pos:[...pos],collected,event:'throw',index:i,base:b.base});return{ok:true,trace,message:'Out at '+bases[target]+'!'};
  }else return fail('Unknown command.',i)
 }
 return fail('Your code ended before throwing the ball to '+bases[target]+'.',code.length)
}
function defensive(s,code){const cases=[];for(const target of s.targets){const c=defensiveCase(s,code,target);cases.push({target,...c});if(!c.ok)return{ok:false,cases,message:c.message}}return{ok:true,cases,message:'Successful defensive play!'}}
function sanitizeCode(p,conditional){return(Array.isArray(p)?p:[]).slice(0,28).flatMap(b=>b?.type==='move'&&dirs[b.dir]?[{type:'move',dir:b.dir,count:Math.max(1,Math.min(4,Number(b.count)||1))}]:b?.type==='throw'&&Number.isInteger(b.base)&&b.base>=0&&b.base<4?[{type:'throw',base:b.base}]:conditional&&b?.type==='if'&&Number.isInteger(b.condition)&&b.condition>=0&&b.condition<4&&Number.isInteger(b.base)&&b.base>=0&&b.base<4?[{type:'if',condition:b.condition,base:b.base}]:[])}
function defenseFailure(m){m.defenseFailures++;if(m.defensePenalties<3){m.opponent++;m.defensePenalties++}}
function nextInning(m,r=Math.random){m.defenseSolved++;if(m.inning>=m.maxInnings){m.phase='final';return}m.inning++;m.inningPitches=0;m.outs=0;m.strikes=0;m.runners=[false,false,false];m.phase='batting';m.code=[];m.last=null;m.question=newQuestion(m.grade,m,r)}
function result(m){const accuracy=m.pitches?m.correct/m.pitches:0,win=m.runs>m.opponent,passed=m.phase==='final'&&accuracy>=.9&&m.defenseSolved===m.maxInnings&&win;return{accuracy,win,passed,stars:passed?(accuracy===1&&m.defenseFailures===0?3:accuracy>=.95?2:1):0}}
function award(d,m){const r=result(m);if(!r.passed||!unlocked(d,m.level))return {...r,improved:false};const old=d.best[m.level]||0;d.best[m.level]=Math.max(old,r.stars);return{...r,improved:r.stars>old,best:d.best[m.level]}}
function restore(raw,grade){const d=fresh(grade);if(!raw||raw.version!==1||raw.grade!==grade)return d;d.sport=['softball','baseball'].includes(raw.sport)?raw.sport:d.sport;d.avatar=Number.isInteger(raw.avatar)&&raw.avatar>=0&&raw.avatar<6?raw.avatar:0;d.team=typeof raw.team==='string'?raw.team.slice(0,24):d.team;d.color=['navy','teal','purple','red'].includes(raw.color)?raw.color:'navy';for(let i=0;i<7;i++){const n=raw.best?.[i];if(Number.isInteger(n)&&n>=1&&n<=3&&unlocked(d,i))d.best[i]=n}d.jersey=raw.jersey==='14'&&d.best[2]?'14':['7','9','22'].includes(raw.jersey)?raw.jersey:'7';const m=raw.match;if(m&&m.grade===grade&&unlocked(d,m.level)&&['batting','defense','final'].includes(m.phase)&&Number.isInteger(m.pitches)&&m.pitches>=0&&m.pitches<=30&&Array.isArray(m.seen)&&Array.isArray(m.runners)&&m.runners.length===3&&Array.isArray(m.hitCounts)&&m.hitCounts.length===5&&(m.phase!=='batting'||m.question&&Number.isFinite(m.question.answer))){m.code=sanitizeCode(m.code,m.level>=4);d.match=m}return d}
return{grades,careers,hits,bases,dirs,innings,caps,question,tierFor,newQuestion,gradeAnswer,fresh,unlocked,highest,newMatch,advanceRunners,pitch,scenario,defensive,defensiveCase,sanitizeCode,defenseFailure,nextInning,result,award,restore};
})();
if(typeof module!=='undefined')module.exports=HRC;
;(()=>{
'use strict';
const E=HRC,$=id=>document.getElementById(id),grade=Number(new URLSearchParams(location.search).get('grade'));
if(!E.grades.includes(grade)){$('lobby').hidden=false;return}
$('game').hidden=false;const key='cwk-home-run-code-g'+grade+'-v1';
let d;try{d=E.restore(JSON.parse(localStorage.getItem(key)),grade)}catch{d=E.fresh(grade)}
let selected=d.match?.level??E.highest(d),m=d.match,busy=false,showing=!!m,storageOK=true;
const skins=['#a56442','#bf865b','#e0a879','#784728','#b1764c','#edb68a'];
const names=['Avery','Jordan','Cameron','Riley','Kai','Morgan'],colors={navy:'#193c71',teal:'#187e79',purple:'#6b3894',red:'#ba4b4a'},arc=[[50,85.5],[78,51],[50,16.5],[22,51],[50,85.5]],baseGrid=[[4,2],[2,0],[0,2],[2,4]],arrows={up:'↑',right:'→',down:'↓',left:'←'};
const wait=ms=>new Promise(r=>setTimeout(r,window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?10:ms));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const accuracy=()=>m.pitches?m.correct/m.pitches:0;
const pct=n=>Math.round(n*100)+'%';
function save(){d.match=m;try{localStorage.setItem(key,JSON.stringify(d))}catch{storageOK=false}}
function feedback(msg,type=''){const el=$('feedback');el.className='feedback '+type;el.textContent=msg+(!storageOK?' Progress cannot be saved in this browser.':'')}
function token(where,extra,number=d.jersey){return '<div class="athlete-token '+extra+'" style="left:'+where[0]+'%;top:'+where[1]+'%;--skin:'+skins[d.avatar]+';--kit:'+colors[d.color]+'"><span class="head"></span><span class="body">'+esc(number)+'</span></div>'}
function place(el,x,y){el.style.left=x+'%';el.style.top=y+'%'}
function renderSetup(){
 $('game').dataset.sport=d.sport;
 $('gradeLabel').textContent='GRADE '+grade+' LEAGUE';$('leagueLabel').textContent='Grade assigned · automatic pitches';
 if(document.activeElement!==$('teamName'))$('teamName').value=d.team;
 $('teamName').disabled=busy;$('sports').innerHTML=['softball','baseball'].map(s=>'<button type="button" data-sport="'+s+'" aria-pressed="'+(d.sport===s)+'" '+(busy?'disabled':'')+'>'+(s==='softball'?'🥎 Softball':'⚾ Baseball')+'</button>').join('');
 $('colors').innerHTML=Object.entries(colors).map(([c,v])=>'<button type="button" data-color="'+c+'" style="background:'+v+'" aria-label="'+c+' uniform" aria-pressed="'+(d.color===c)+'" '+(busy?'disabled':'')+'></button>').join('');
 $('avatars').innerHTML=names.map((n,i)=>'<button type="button" class="avatar-btn" data-avatar="'+i+'" aria-label="Choose '+n+'" aria-pressed="'+(d.avatar===i)+'" '+(busy?'disabled':'')+'><span class="avatar-img" style="--ax:'+((i%3)*50)+'%;--ay:'+(i>=3?100:0)+'%"></span></button>').join('');
 $('jersey').innerHTML=['7','9','22','14'].map(n=>'<option value="'+n+'" '+(d.jersey===n?'selected ':'')+(n==='14'&&!d.best[2]?'disabled':'')+'>'+(n==='14'?'#14 · All-Star special'+(!d.best[2]?' (locked)':''):'#'+n)+'</option>').join('');
 $('jersey').disabled=busy;$('jerseyNote').textContent=d.best[2]?'#14 is yours! An All-Star jersey for a special champion.':'Complete the All-Star career to unlock jersey #14.';
}
function renderLeague(){
 const n=Object.keys(d.best).length,stars=Object.values(d.best).reduce((a,b)=>a+b,0);
 $('careerProgress').textContent=n+' of 7 careers completed · 90% accuracy required';$('starTotal').textContent='★ '+stars+' / 21';
 $('levels').innerHTML=E.careers.map((name,i)=>{const open=E.unlocked(d,i),v=d.best[i]||0;return '<button class="level-btn '+(selected===i?'active ':'')+(v?'passed':'')+'" data-level="'+i+'" '+(!open||busy?'disabled':'')+' aria-label="'+name+(open?v?', '+v+' stars':', unlocked':', locked')+'"><b>'+String(i+1).padStart(2,'0')+'</b><small>'+name+'</small><small>'+(v?'★'.repeat(v):open?'Play':'🔒')+'</small></button>'}).join('');
 $('levelNote').textContent=selected>=4?'Advanced scouting: test conditional defense in two situations.':'Build a defensive sequence after each batting half.';
 $('startTitle').textContent=E.careers[selected]+' game';$('startDesc').textContent=E.innings[selected]+' inning'+(E.innings[selected]>1?'s':'')+' · '+E.caps[selected]+' pitches maximum per batting half · Grade '+grade;
 $('startMatch').textContent=m&&m.level===selected&&m.phase!=='final'?'Resume game →':'Start game →';$('startMatch').disabled=busy;
 $('trophies').innerHTML=E.careers.map((name,i)=>'<div class="trophy '+(d.best[i]?'earned':'')+'"><span>'+(d.best[i]?i===6?'👑':'🏆':'🔒')+'</span><b>'+name+'</b><small>'+(d.best[i]?'★'.repeat(d.best[i]):'Locked')+'</small></div>').join('');
}
function renderBatField(){
 $('batter').style.setProperty('--skin',skins[d.avatar]);$('batter').style.setProperty('--kit',colors[d.color]);$('batterNum').textContent=d.jersey;
 $('batter').classList.remove('swing');$('runnerLayer').innerHTML=m.runners.map((on,i)=>on?token(arc[i+1],'runner','•'):'').join('');
 const ball=$('pitchBall');ball.className='pitch-ball '+d.sport;ball.style.opacity='1';place(ball,50,47);
 $('fieldEffect').textContent='';$('fieldEffect').classList.remove('pop');
 $('field').setAttribute('aria-label',(d.sport==='softball'?'Softball':'Baseball')+' field. Runners on '+(m.runners.map((x,i)=>x?E.bases[i]:'').filter(Boolean).join(', ')||'no bases')+'.');
}
function stat(n,label){return '<div><span>'+label+'</span><b>'+n+'</b></div>'}
function renderStats(){
 $('gameStage').textContent=m.phase==='batting'?'Batting half':m.phase==='defense'?'Defensive half':'Final score';
 $('matchTitle').textContent=E.careers[m.level];$('inning').textContent='Inning '+m.inning+' / '+m.maxInnings;
 $('teamScoreLabel').textContent=d.team||'Your team';$('runs').textContent=m.runs;$('opponent').textContent=m.opponent;$('outs').textContent=m.outs;$('strikes').textContent=m.strikes;
 $('accuracy').textContent=m.pitches?pct(accuracy()):'—';$('pitchCount').textContent=m.inningPitches+' / '+m.cap;
 $('sportLabel').textContent=d.sport==='softball'?'🥎 Softball':'⚾ Baseball';$('statistics').innerHTML=stat(m.hits,'Hits')+stat(m.hitCounts[1],'Singles')+stat(m.hitCounts[2],'Doubles')+stat(m.hitCounts[3],'Triples')+stat(m.hitCounts[4],'Home runs')+stat(m.atBats?(m.hits/m.atBats).toFixed(3):'—','Batting avg')+stat(m.pitches,'Total pitches')+stat(m.correct,'Correct answers')+stat(m.defenseSolved,'Defensive plays')+stat(m.defenseFailures,'Debug retries');
}
function renderPitch(){
 const q=m.question;$('question').textContent=q.display+' = ?';$('pitchTopic').textContent='Pitch '+(m.inningPitches+1)+' of '+m.cap+' · '+q.topic;$('hitType').textContent=E.hits[q.tier];$('answer').value='';$('answer').disabled=busy;$('hitBtn').disabled=busy;
 $('foulHelp').textContent=q.scale===100?'Within 0.01 of the answer = foul. Other incorrect answers = strike.':'One whole number away = foul. Other incorrect answers = strike.';
 $('fieldTitle').textContent='At the plate';$('fieldCaption').textContent='Correct answer: '+E.hits[q.tier]+' · '+(m.runners.some(Boolean)?m.runners.map((v,i)=>v?E.bases[i]:'').filter(Boolean).join(', ')+' occupied':'Bases empty');
}
function renderDefField(s,target){const ballIcon=d.sport==='softball'?'🥎':'⚾';const def=$('defenseField');def.innerHTML=Array.from({length:25},(_,i)=>{let x=i%5,y=Math.floor(i/5),cone=s.cones.some(v=>v[0]===x&&v[1]===y),ball=s.ball[0]===x&&s.ball[1]===y,start=s.start[0]===x&&s.start[1]===y,base=baseGrid.findIndex(v=>v[0]===x&&v[1]===y);return '<div class="def-cell '+(cone?'cone':'')+'" data-cell="'+x+','+y+'">'+(base>=0?'<span class="def-base '+(base===target?'target-base':'')+'">'+['1ST','2ND','3RD','HOME'][base]+'</span>':'')+(cone?'🔶':ball?'<span class="ball-mark">'+ballIcon+'</span><b>BALL</b>':start?'<b>START</b>':'')+'</div>'}).join('')+token([(s.start[0]+.5)*20,(s.start[1]+.5)*20],'def-player')+'<div class="throw-ball" hidden>'+ballIcon+'</div><span class="def-label">Runner → '+E.bases[target]+'</span>';def.setAttribute('aria-label','5 by 5 defense grid. Athlete column '+(s.start[0]+1)+', row '+(s.start[1]+1)+'. Ball column '+(s.ball[0]+1)+', row '+(s.ball[1]+1)+'. Runner toward '+E.bases[target]+'.')}
function optionList(n){return E.bases.map((b,i)=>'<option value="'+i+'" '+(n===i?'selected':'')+'>'+b+'</option>').join('')}
function renderCode(){
 const code=m.code,s=E.scenario(m);
 $('palette').innerHTML=Object.keys(E.dirs).map(dir=>'<button type="button" data-add="'+dir+'" '+(busy||code.length>=28?'disabled':'')+'>'+arrows[dir]+' '+dir[0].toUpperCase()+dir.slice(1)+'</button>').join('')+'<button type="button" class="throw" data-add="throw" '+(busy||code.length>=28?'disabled':'')+'>Throw to base</button>'+(s.targets.length>1?'<button type="button" class="condition" data-add="if" '+(busy||code.length>=28?'disabled':'')+'>IF runner → throw</button>':'');
 $('program').innerHTML=code.length?code.map((b,i)=>'<div class="code-block '+b.type+'" data-row="'+i+'"><span>'+(i+1)+'.</span>'+(b.type==='move'?'<span class="block-label">'+arrows[b.dir]+' '+b.dir+'</span>× <select data-i="'+i+'" data-field="count" aria-label="Repeat block '+(i+1)+'" '+(busy?'disabled':'')+'>'+[1,2,3,4].map(n=>'<option value="'+n+'" '+(b.count===n?'selected':'')+'>'+n+'</option>').join('')+'</select>':b.type==='throw'?'<span class="block-label">Throw →</span><select data-i="'+i+'" data-field="base" aria-label="Throw to base" '+(busy?'disabled':'')+'>'+optionList(b.base)+'</select>':'<span>IF runner →</span><select data-i="'+i+'" data-field="condition" aria-label="Runner destination" '+(busy?'disabled':'')+'>'+optionList(b.condition)+'</select><span>then throw →</span><select data-i="'+i+'" data-field="base" aria-label="Conditional throw destination" '+(busy?'disabled':'')+'>'+optionList(b.base)+'</select>')+'<div class="block-tools"><button type="button" data-op="up" data-i="'+i+'" aria-label="Move block earlier" '+(busy||i===0?'disabled':'')+'>↑</button><button type="button" data-op="down" data-i="'+i+'" aria-label="Move block later" '+(busy||i===code.length-1?'disabled':'')+'>↓</button><button type="button" class="remove" data-op="remove" data-i="'+i+'" aria-label="Remove block" '+(busy?'disabled':'')+'>×</button></div></div>').join(''):'<div class="empty">Add direction and throw blocks to build your defensive play.</div>';
 $('runCode').disabled=busy||!m.code.length;$('runCode').textContent=busy?'Running code…':'▶ Run defense';$('clearCode').disabled=busy||!m.code.length;
}
function renderDefense(){
 const s=E.scenario(m),targets=s.targets.map(i=>E.bases[i]);
 $('fieldTitle').textContent='Defensive coding grid';$('defenseCase').textContent=s.targets.length===2?'Two situations':'One situation';
 $('defenseObjective').textContent='Collect the ground ball, then '+(targets.length===1?'throw to '+targets[0]+'.':'write one program that works when the runner goes to '+targets.join(' OR ')+'.');
 $('codeHint').textContent='Avoid orange cones. Start at your athlete, move onto the ball. '+(targets.length===2?'After collecting, use two IF blocks: one condition for each runner destination. A nonmatching IF skips its throw.':'Finish with a Throw block set to '+targets[0]+'.');
 $('fieldCaption').textContent='Orange cones block movement. The ball is collected when you land on its square. Each failed code attempt gives the opponent a run (up to three per inning).';
 renderDefField(s,s.targets[0]);renderCode();
}
function grant(){
 const r=E.award(d,m);save();if(r.improved)try{window.CWK?.award('home-run-code','grade-'+grade+'-'+(m.level+1),r.best)}catch{}return r;
}
function renderFinal(){
 const r=grant();renderLeague();renderSetup();
 $('fieldTitle').textContent='Final diamond';$('fieldCaption').textContent='Game over · '+m.defenseSolved+' of '+m.maxInnings+' defensive halves completed.';
 $('finalTitle').textContent=r.passed?E.careers[m.level]+' complete!':'Keep training!';
 $('finalStars').textContent=r.stars?'★'.repeat(r.stars)+'☆'.repeat(3-r.stars):'☆☆☆';
 const ff=(a,b)=>'<div><span>'+a+'</span><b>'+b+'</b></div>';
 $('finalStats').innerHTML='<div class="final-stats">'+ff('Score',m.runs+' — '+m.opponent)+ff('Correct pitches',m.correct+' / '+m.pitches)+ff('Math accuracy',pct(r.accuracy))+ff('Defensive plays',m.defenseSolved+' / '+m.maxInnings)+ff('Debug retries',m.defenseFailures)+'</div>';
 $('finalMessage').textContent=r.passed?(m.level===2?'Jersey #14 unlocked! ':'')+'Career passed. '+(m.level===6?'You are a Hall of Famer!':'The next career is unlocked.'):'To pass, reach 90% math accuracy, complete every defense, and win the game. Try again with fresh pitches.';
 $('finalButtons').innerHTML=(r.passed&&m.level<6?'<button class="primary" data-final="next" type="button">Next career →</button>':'')+'<button class="primary" data-final="replay" type="button">Play again</button><button class="small-btn" data-final="career" type="button">Back to career</button>';
 feedback(r.passed?'Great game! Your best stars and rewards are saved.':'Review the box score and try another game.',r.passed?'good':'warn');
}
function render(){
 renderSetup();renderLeague();$('startPanel').hidden=showing;$('matchPanel').hidden=!showing;
 if(!showing||!m)return;
 renderStats();$('battingPanel').hidden=m.phase!=='batting';$('defensePanel').hidden=m.phase!=='defense';$('finalPanel').hidden=m.phase!=='final';$('field').hidden=m.phase==='defense';$('defenseField').hidden=m.phase!=='defense';$('leaveMatch').disabled=busy;
 if(m.phase==='batting'){renderBatField();renderPitch();feedback(m.last?.label||'Ready for the first pitch!',m.last?.type==='hit'?'good':m.last?.type==='strike'?'bad':m.last?.type==='foul'?'warn':'')}
 else if(m.phase==='defense'){renderDefense();feedback('Now code your defensive play. You can debug and try again.')}
 else {renderBatField();renderFinal()}
}
function start(level){
 if(!E.unlocked(d,level)||busy)return;
 if(m&&m.phase!=='final'&&m.level!==level&&!confirm('Starting a different career will replace your unfinished game. Continue?'))return;
 selected=level;
 if(!m||m.level!==level||m.phase==='final')m=E.newMatch(grade,level);
 showing=true;save();render();$('matchPanel').scrollIntoView({behavior:'smooth',block:'start'});
}
function setBusy(v){busy=v;renderSetup();renderLeague();$('leaveMatch').disabled=v;$('answer').disabled=v;$('hitBtn').disabled=v;if(m?.phase==='defense')renderCode()}
function effect(text){const el=$('fieldEffect');el.textContent=text;el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop')}
async function animatePitch(event){
 const ball=$('pitchBall');place(ball,49,83);await wait(285);
 if(event.type==='hit'||event.type==='foul'){
  $('batter').classList.add('swing');
  const spots=[[0,0],[70,31],[18,24],[70,8],[50,-7]];
  let p=event.type==='foul'?[97,75]:spots[event.tier];place(ball,...p);effect(event.type==='foul'?'FOUL':E.hits[event.tier].toUpperCase());await wait(320);
  if(event.type==='hit'){
   $('runnerLayer').innerHTML=event.moves.map((r,i)=>token(arc[r.from],'runner',r.from===0?d.jersey:'•')).join('');
   const els=Array.from($('runnerLayer').children);await wait(25);
   await Promise.all(event.moves.map(async(r,i)=>{for(let b=r.from+1;b<=r.to;b++){place(els[i],...arc[b]);await wait(265)}if(r.to===4)els[i].style.opacity='0'}));
   if(event.runs)effect('+'+event.runs+' RUN'+(event.runs>1?'S':''));
   try{window.CWK?.celebrate()}catch{}
  }
 }else{effect(event.label.startsWith('Strike three')?'OUT':'STRIKE');await wait(400)}
 ball.style.opacity='0';await wait(230);
}
async function submit(e){
 e.preventDefault();if(busy||!m||m.phase!=='batting')return;
 const val=$('answer').value.trim(),q=m.question,number=Number(val);
 if(!val||!Number.isFinite(number)||(q.scale===1&&!Number.isInteger(number))||(q.scale===100&&Math.abs(number*100-Math.round(number*100))>1e-7)){feedback(q.scale===1?'Enter a whole-number answer.':'Enter a number with up to two decimal places.','warn');return}
 const event=E.pitch(m,val);if(!event)return;
 save();setBusy(true);try{feedback(event.label,event.type==='hit'?'good':event.type==='foul'?'warn':'bad');await animatePitch(event)}finally{busy=false;render();if(m.phase==='batting'){$('answer').focus()}else feedback(event.label+' '+(m.outs>=3?'Three outs.':'Ten pitches complete.')+' Time to code the defense.',event.type==='hit'?'good':'warn')}
}
function editCode(){save();renderCode();renderDefField(E.scenario(m),E.scenario(m).targets[0]);feedback('Playbook updated. Run the code to test your play.')}
async function runDefense(){
 if(busy||m.phase!=='defense'||!m.code.length)return;
 const s=E.scenario(m),r=E.defensive(s,m.code);
 setBusy(true);
 if(!r.ok){E.defenseFailure(m);save();renderStats()}
 try{
  for(const c of r.cases){
   renderDefField(s,c.target);$('defenseCase').textContent='Runner → '+E.bases[c.target];feedback('Testing your code for '+E.bases[c.target]+' base.');
   const player=$('defenseField').querySelector('.def-player'),ball=$('defenseField').querySelector('.throw-ball');
   for(const t of c.trace){
    $('program').querySelectorAll('.code-block').forEach(el=>el.classList.remove('running','failed'));if(t.index!==undefined)$('program').querySelector('[data-row="'+t.index+'"]')?.classList.add('running');
    if(t.event==='move'){place(player,(t.pos[0]+.5)*20,(t.pos[1]+.5)*20);if(t.collected){$('defenseField').querySelector('.ball-mark')?.remove();ball.hidden=false;place(ball,(t.pos[0]+.65)*20,(t.pos[1]+.65)*20)}await wait(230)}
    else if(t.event==='skip'){feedback('IF condition is false — skip this throw.');await wait(230)}
    else if(t.event==='throw'){ball.hidden=false;const target=baseGrid[t.base];place(ball,(target[0]+.5)*20,(target[1]+.5)*20);feedback(c.message,'good');await wait(500)}
   }
   if(!c.ok){$('program').querySelector('[data-row="'+c.index+'"]')?.classList.add('failed');feedback(c.message+' Debug and try again.','bad');break}
  }
  if(r.ok){try{window.CWK?.celebrate()}catch{}E.nextInning(m);save();busy=false;render();feedback(m.phase==='final'?'Defense complete! Check your final score.':'Defense complete! Next inning, back to batting.','good')}
  else{busy=false;renderSetup();renderLeague();renderCode();const last=r.cases[r.cases.length-1];$('program').querySelector('[data-row="'+last.index+'"]')?.classList.add('failed');$('leaveMatch').disabled=false;feedback(r.message+' Debug and try again.','bad')}
 }catch(err){console.error(err);busy=false;render();feedback('The animation stopped. Try running your code again.','warn')}
}
$('teamName').addEventListener('input',e=>{d.team=e.target.value.slice(0,24);save();if(m&&showing)renderStats()});
$('sports').addEventListener('click',e=>{const b=e.target.closest('[data-sport]');if(b&&!busy){d.sport=b.dataset.sport;save();render()}});
$('colors').addEventListener('click',e=>{const b=e.target.closest('[data-color]');if(b&&!busy){d.color=b.dataset.color;save();render()}});
$('avatars').addEventListener('click',e=>{const b=e.target.closest('[data-avatar]');if(b&&!busy){d.avatar=Number(b.dataset.avatar);save();render()}});
$('jersey').addEventListener('change',e=>{if(!busy){d.jersey=e.target.value;save();render()}});
$('levels').addEventListener('click',e=>{const b=e.target.closest('[data-level]');if(!b||busy)return;const i=Number(b.dataset.level);if(!E.unlocked(d,i))return;selected=i;showing=false;render()});
$('startMatch').addEventListener('click',()=>start(selected));
$('answerForm').addEventListener('submit',submit);
$('palette').addEventListener('click',e=>{const b=e.target.closest('[data-add]');if(!b||busy||m.code.length>=28)return;const v=b.dataset.add;m.code.push(E.dirs[v]?{type:'move',dir:v,count:1}:v==='throw'?{type:'throw',base:E.scenario(m).targets[0]}:{type:'if',condition:E.scenario(m).targets[0],base:E.scenario(m).targets[0]});editCode()});
$('program').addEventListener('change',e=>{if(busy||e.target.dataset.i===undefined)return;const b=m.code[Number(e.target.dataset.i)],field=e.target.dataset.field;if(b&&['count','base','condition'].includes(field)){b[field]=Number(e.target.value);editCode()}});
$('program').addEventListener('click',e=>{const b=e.target.closest('[data-op]');if(!b||busy)return;let i=Number(b.dataset.i);if(b.dataset.op==='remove')m.code.splice(i,1);else{const j=i+(b.dataset.op==='up'?-1:1);if(j<0||j>=m.code.length)return;[m.code[i],m.code[j]]=[m.code[j],m.code[i]]}editCode()});
$('clearCode').addEventListener('click',()=>{if(!busy){m.code=[];editCode()}});
$('runCode').addEventListener('click',runDefense);
$('leaveMatch').addEventListener('click',()=>{if(!busy){showing=false;save();render();$('startPanel').scrollIntoView({block:'center'})}});
$('finalButtons').addEventListener('click',e=>{const b=e.target.closest('[data-final]');if(!b||busy)return;const v=b.dataset.final;if(v==='career'){selected=E.highest(d);showing=false;render()}else start(v==='next'?m.level+1:m.level)});
render();
})();
