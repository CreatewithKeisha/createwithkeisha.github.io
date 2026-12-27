/* Code & Score — original, deterministic sports programming puzzles. */
const SportsCode=(()=>{
  'use strict';
  const directions={up:{x:0,y:-1,arrow:'↑',label:'Up'},right:{x:1,y:0,arrow:'→',label:'Right'},down:{x:0,y:1,arrow:'↓',label:'Down'},left:{x:-1,y:0,arrow:'←',label:'Left'}};
  const configs={
    soccer:[
      ['First goal','Sequences','Collect the soccer ball, reach the shooting spot and score.','Move right to the ball and then to the gold SHOOT tile. Finish with Shoot.',0,['......','......','SB..HG','......','......']],
      ['Around the defender','Sequences & debugging','Dribble around the defender and shoot at the goal.','A defender blocks the straight path. Go above or below, then return to the shooting spot.',0,['.......','.......','S.BXHG.','.......','.......']],
      ['Long dribble','Multi-step moves','Use repeat blocks to dribble around the long defensive line.','Repeat the same direction instead of adding one block for every square.',0,['........','..###...','S.B..X..','.....XHG','.....X..','........']],
      ['Training course','Route planning','Collect the ball and find an efficient path through the cones and defenders.','Look for the open lane beneath the line of defenders. A longer-looking route may need fewer blocks.',0,['S..#....','.#.#.X..','.B...X..','.###.XHG','.....X..','........']],
      ['Team pass','Sequence & pass','Pass to your teammate before you can score. Retrieve the ball after the pass.','Take the ball to PASS, use Pass, then move to TEAM to collect it and head to SHOOT.',1,['........','S..B....','..##....','..P..T..','....X.HG','........']],
      ['Through the midfield','Loops & teamwork','Find the passing lane, send the ball ahead and finish your scoring play.','The central opening connects the two sides. Use repeated moves to reach the passing spot, then the teammate.',1,['S...#...','.#..#...','.B..#...','..P..T..','.##.#.HG','........']],
      ['Double goal','Decomposition','Collect and score both soccer balls, one at a time.','Break the problem into two smaller plays: collect, shoot, return, collect again, shoot again.',0,['S...#...','.B..#...','....#...','..B...HG','....#...','........']],
      ['Soccer championship','Optimization & teamwork','Score two goals. Both balls must be passed to the teammate before shooting.','Plan two complete passing plays. Compare repeated moves and look for a shorter program.',2,['S...#...','.B..#...','.##.#...','..P..T..','....#.HG','.B..#...','........']]
    ],
    basketball:[
      ['First basket','Sequences','Collect the basketball, reach the shooting spot and sink the basket.','Move up to pick up the ball, continue to SHOOT, then use Shoot.',0,['..G..','..H..','.....','..B..','..S..']],
      ['Cross over','Sequences & debugging','Dribble around the defender to reach the hoop.','The defender is in the direct lane. Change direction and use an open square.',0,['...G..','...H..','...X..','..B...','..S...']],
      ['Full-court dribble','Multi-step moves','Use repeated moves to navigate around the defensive line.','The defenders block the middle. Look for an open outside lane.',0,['...G...','...H...','.XXXXX.','.......','.B.....','.S.....']],
      ['Cone course','Route planning','Dribble through the training course and shoot.','Find a route that avoids both the cones and defenders. Use repeat counts for straight segments.',0,['..G....','..H....','.###...','....X..','.B..X..','...#...','S......']],
      ['Give and go','Sequence & pass','Pass the basketball to a teammate before taking your shot.','Collect the ball, move to PASS, send it to TEAM, retrieve it and shoot.',1,['....G..','....H..','.###...','.P...T.','.......','.B.....','.S.....']],
      ['Fast break','Loops & teamwork','Use the vertical passing lane and find your way to the hoop.','The passing spot and teammate share a column. Pass, collect the ball, then move across to SHOOT.',1,['..G....','..H.T..','.##....','.##..#.','.B..P..','..#....','S......']],
      ['Double bucket','Decomposition','Make two baskets using both basketballs.','Treat each basket as a separate subproblem; the hoop stays in the same place.',0,['...G....','...H....','.#####..','.B......','.....B..','.#####..','S.......']],
      ['Basketball championship','Optimization & teamwork','Score both baskets after passing each ball to your teammate.','Plan both plays before running your code. You can use the same PASS and TEAM spots again.',2,['...G....','...H....','..#..#..','.P....T.','.B.#....','..#...B.','S.......']]
    ]
  };
  const sports={soccer:{name:'Soccer',ball:'⚽',score:'goal',scores:'goals',champion:'Soccer Coding Champion'},basketball:{name:'Basketball',ball:'🏀',score:'basket',scores:'baskets',champion:'Basketball Coding Champion'}};
  function parse(sport,index,raw){
    const [name,skill,goal,hint,passCount,rows]=raw,w=rows[0].length,h=rows.length;
    if(rows.some(r=>r.length!==w))throw new Error('Nonrectangular field: '+sport+' '+index);
    const level={sport,index,name,skill,goal,hint,passCount,rows,w,h,repeat:index>=2?6:1,start:null,balls:[],shoot:null,target:null,pass:null,team:null};
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const c=rows[y][x],p={x,y};if(c==='S')level.start=p;else if(c==='B')level.balls.push(p);else if(c==='H')level.shoot=p;else if(c==='G')level.target=p;else if(c==='P')level.pass=p;else if(c==='T')level.team=p;}
    if(!level.start||!level.balls.length||!level.shoot||!level.target||(passCount&&(!level.pass||!level.team))||Math.abs(level.shoot.x-level.target.x)+Math.abs(level.shoot.y-level.target.y)!==1)throw new Error('Invalid field '+sport+' '+index);
    return level;
  }
  const levels=Object.fromEntries(Object.entries(configs).map(([sport,a])=>[sport,a.map((raw,i)=>parse(sport,i,raw))]));
  const pars={soccer:[5,7,5,6,7,7,7,16],basketball:[4,5,5,6,6,6,11,16]};for(const sport of Object.keys(levels))levels[sport].forEach((l,i)=>l.par=pars[sport][i]);
  const clone=s=>({x:s.x,y:s.y,balls:s.balls.map(b=>({...b}))});
  const same=(a,b)=>!!a&&!!b&&a.x===b.x&&a.y===b.y;
  const cell=(l,x,y)=>x<0||y<0||x>=l.w||y>=l.h?null:l.rows[y][x];
  const blocked=c=>c===null||c==='#'||c==='X'||c==='G';
  const score=s=>s.balls.filter(b=>b.status==='scored').length;
  const passScore=s=>s.balls.filter(b=>b.status==='scored'&&b.passed).length;
  const held=s=>s.balls.find(b=>b.status==='held');
  const complete=(l,s)=>score(s)===l.balls.length&&passScore(s)>=l.passCount;
  function initial(l){return{x:l.start.x,y:l.start.y,balls:l.balls.map(p=>({...p,status:'loose',passed:false}))}}
  function moveBall(s){const b=held(s);if(b){b.x=s.x;b.y=s.y;return false}const loose=s.balls.find(b=>b.status==='loose'&&same(b,s));if(loose){loose.status='held';return true}return false}
  function clearLane(l,a,b){
    if(!a||!b||a.x!==b.x&&a.y!==b.y)return false;
    const dx=Math.sign(b.x-a.x),dy=Math.sign(b.y-a.y);if(dx===0&&dy===0)return false;
    for(let x=a.x+dx,y=a.y+dy;x!==b.x||y!==b.y;x+=dx,y+=dy)if(blocked(cell(l,x,y)))return false;
    return true;
  }
  function apply(l,previous,action){
    if(complete(l,previous))return{ok:true,state:previous,message:'Already scored!',event:'complete'};
    const state=clone(previous),type=action?.type;
    const fail=(message,at=null)=>({ok:false,state:previous,message,at});
    if(type==='move'){
      const d=directions[action.dir];if(!d)return fail('Choose a valid direction.');
      const x=state.x+d.x,y=state.y+d.y,c=cell(l,x,y);
      if(blocked(c))return fail(c===null?'That move leaves the playing area. Change the direction.':c==='X'?'A defender blocks that square. Debug your route and go around.':c==='#'?'A training cone blocks that square. Code a different route.':'The goal or hoop is not a walking tile. Shoot from the gold tile beside it.',{x,y});
      state.x=x;state.y=y;const collected=moveBall(state);
      return{ok:true,state,event:collected?'collect':'move',message:collected?'Ball collected! Keep dribbling.':held(state)?'Dribbling…':'Moved '+d.label.toLowerCase()+'.'};
    }
    if(type==='pass'){
      const b=held(state);if(!l.pass)return fail('There is no teammate passing play on this level.');
      if(!b)return fail('You need to collect the ball before passing.');
      if(!same(state,l.pass))return fail('Move to the blue PASS tile before using Pass.');
      if(b.passed)return fail('This ball has already been passed. Take it to the shooting spot.');
      if(!clearLane(l,l.pass,l.team))return fail('The pass lane is blocked.');
      if(state.balls.some(x=>x.status==='loose'&&same(x,l.team)))return fail('The teammate already has a ball. Collect it before passing again.');
      b.status='loose';b.passed=true;b.x=l.team.x;b.y=l.team.y;
      return{ok:true,state,event:'pass',message:'Nice pass! Move to TEAM to collect the ball.'};
    }
    if(type==='shoot'){
      const b=held(state);if(!b)return fail('You need a ball before you can shoot.');
      if(!same(state,l.shoot))return fail('Move onto the gold SHOOT tile beside the goal or hoop before shooting.');
      if(l.passCount===l.balls.length&&!b.passed)return fail('This play requires a teammate pass before shooting. Use PASS and collect from TEAM first.');
      if(!b.passed&&l.passCount>passScore(state)&&score(state)+1===l.balls.length)return fail('At least one more ball must be passed to the teammate before a shot.');
      b.status='scored';b.x=l.target.x;b.y=l.target.y;
      return{ok:true,state,event:'shoot',message:complete(l,state)?'Score! Challenge complete!':'Score! Collect the next ball and repeat your play.'};
    }
    return fail('Unknown command. Rebuild this block.');
  }
  function sanitizeProgram(l,p){
    const out=[];if(!Array.isArray(p))return out;
    for(const b of p.slice(0,60)){if(b?.type==='move'&&directions[b.dir])out.push({type:'move',dir:b.dir,count:Math.max(1,Math.min(l.repeat,Number.isInteger(b.count)?b.count:1))});else if(b?.type==='shoot'||b?.type==='pass'&&l.pass)out.push({type:b.type})}
    return out;
  }
  function block(l,s,b){let r;const n=b.type==='move'?Math.max(1,Math.min(l.repeat,b.count||1)):1;
    for(let i=0;i<n;i++){r=apply(l,s,b);if(!r.ok)return r;s=r.state;if(complete(l,s))break}
    return r;
  }
  function fresh(){return{version:1,avatar:0,sport:'soccer',current:{soccer:0,basketball:0},stars:{soccer:{},basketball:{}},drafts:{}}}
  const id=(sport,index)=>sport+'-'+(index+1);
  function unlocked(data,sport,index){return !!levels[sport]&&Number.isInteger(index)&&index>=0&&index<levels[sport].length&&Array.from({length:index},(_,i)=>data.stars[sport][i]>0).every(Boolean)}
  function next(data,sport){const n=levels[sport].findIndex((_,i)=>!data.stars[sport][i]);return n<0?levels[sport].length-1:n}
  function restore(raw){
    const out=fresh();if(!raw||raw.version!==1)return out;
    out.avatar=Number.isInteger(raw.avatar)&&raw.avatar>=0&&raw.avatar<6?raw.avatar:0;out.sport=sports[raw.sport]?raw.sport:'soccer';
    for(const sport of Object.keys(sports)){for(let i=0;i<levels[sport].length;i++){const v=raw.stars?.[sport]?.[i];if(Number.isInteger(v)&&v>=1&&v<=3&&unlocked(out,sport,i))out.stars[sport][i]=v;const l=levels[sport][i],k=id(sport,i);if(Array.isArray(raw.drafts?.[k]))out.drafts[k]=sanitizeProgram(l,raw.drafts[k])}const i=raw.current?.[sport];out.current[sport]=unlocked(out,sport,i)?i:next(out,sport)}
    return out;
  }
  const rating=(l,n)=>n<=l.par?3:n<=l.par+3?2:1;
  function award(data,l,programSize){if(!unlocked(data,l.sport,l.index))return null;const stars=rating(l,programSize),old=data.stars[l.sport][l.index]||0;data.stars[l.sport][l.index]=Math.max(stars,old);return{stars,best:data.stars[l.sport][l.index],improved:stars>old}}
  return{directions,sports,levels,initial,cell,blocked,score,held,complete,apply,block,sanitizeProgram,fresh,id,unlocked,next,restore,rating,award};
})();
;(()=>{
'use strict';
const E=SportsCode,$=id=>document.getElementById(id),key='cwk-code-score-v1';
const names=['Avery','Jordan','Cameron','Riley','Kai','Morgan'];
let data;try{data=E.restore(JSON.parse(localStorage.getItem(key)))}catch{data=E.fresh()}
let l,program,state,cursor=0,busy=false,failed=false,finished=false,generation=0,message='',kind='neutral',player,balls=[],storageOK=true;
const delay=ms=>new Promise(r=>setTimeout(r,window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?10:ms));
const sprite=i=>'style="--ax:'+((i%3)*50)+'%;--ay:'+((i>=3)?100:0)+'%"';
const save=()=>{try{localStorage.setItem(key,JSON.stringify(data))}catch{storageOK=false}};
const saveDraft=()=>{data.drafts[E.id(l.sport,l.index)]=program.map(b=>({...b}));save()};
const stars=n=>'★'.repeat(n)+'☆'.repeat(3-n);
function renderChoices(){
  $('sportChoices').innerHTML=Object.entries(E.sports).map(([s,a])=>'<button type="button" class="sport-choice" data-sport="'+s+'" aria-pressed="'+(data.sport===s)+'" '+(busy?'disabled':'')+'><span class="sport-icon">'+a.ball+'</span><span><strong>'+a.name+'</strong><small>8 challenges</small></span></button>').join('');
  $('athleteProfile').innerHTML='<div class="athlete-profile"><span class="athlete profile" '+sprite(data.avatar)+'></span><div><strong>'+names[data.avatar]+'</strong><span class="muted">Your athlete</span></div></div>';
  $('avatarChoices').innerHTML=names.map((a,i)=>'<button type="button" class="avatar-btn '+(data.avatar===i?'selected':'')+'" data-avatar="'+i+'" aria-pressed="'+(data.avatar===i)+'" aria-label="Choose '+a+'" title="'+a+'" '+(busy?'disabled':'')+'><span class="athlete" '+sprite(i)+'></span></button>').join('');
}
function renderLevels(){
  const earned=data.stars[l.sport],count=Object.keys(earned).length,total=Object.values(earned).reduce((a,b)=>a+b,0);
  $('leagueTitle').textContent=E.sports[l.sport].name+' league';
  $('leagueProgress').textContent=count+' of 8 challenges completed · Finish each level to unlock the next';
  $('leagueStars').textContent='★ '+total+' / 24';
  $('levelChoices').innerHTML=E.levels[l.sport].map((a,i)=>{const open=E.unlocked(data,l.sport,i),n=earned[i]||0;return '<button type="button" class="level-btn '+(i===l.index?'active ':'')+(n?'completed':'')+'" data-level="'+i+'" aria-label="Level '+(i+1)+': '+a.name+(open?n?', '+n+' stars':', unlocked':', locked')+'" '+(i===l.index?'aria-current="step" ':'')+(!open||busy?'disabled':'')+'><strong>'+String(i+1).padStart(2,'0')+'</strong><small class="level-stars">'+(n?stars(n):open?'Play':'🔒')+'</small></button>'}).join('');
}
function renderTrophies(){
  const n=s=>Object.keys(data.stars[s]).length;
  const a=[['⚽','Soccer playmaker',n('soccer')>=3,'3 soccer levels'],['🏆','Soccer champion',n('soccer')===8,'8 soccer levels'],['🏀','Basketball playmaker',n('basketball')>=3,'3 basketball levels'],['🏆','Basketball champion',n('basketball')===8,'8 basketball levels'],['🌟','Coding Sports MVP',n('soccer')===8&&n('basketball')===8,'Both leagues']];
  $('trophies').innerHTML=a.map(([icon,title,earned,req])=>'<div class="trophy '+(earned?'earned':'')+'"><span>'+ (earned?icon:'🔒')+'</span><div><strong>'+title+'</strong><small>'+(earned?'Earned!':req)+'</small></div></div>').join('');
}
function renderBoard(){
  const board=$('board');board.className='board '+l.sport;board.style.setProperty('--cols',l.w);board.style.setProperty('--rows',l.h);
  const tiles={S:['start','<span class="tile-label">START</span>'],H:['shooting','<span class="tile-icon">◎</span><span class="tile-label">SHOOT</span>'],G:['target',l.sport==='soccer'?'<span class="tile-icon">🥅</span>':'<span class="target-hoop"></span>'],P:['passing','<span class="tile-icon">↗</span><span class="tile-label">PASS</span>'],T:['team','<span class="tile-icon">🤝</span><span class="tile-label">TEAM</span>'],'#':['cone','<span class="cone-icon"></span>'],X:['defender','<span class="defender-icon">D</span>']};
  board.innerHTML=l.rows.map((row,y)=>Array.from(row).map((c,x)=>{const t=tiles[c]||['',''];return '<div aria-hidden="true" id="cell-'+x+'-'+y+'" class="cell '+((x+y)%2?'alt ':'')+t[0]+'">'+t[1]+'</div>'}).join('')).join('')+'<div class="token-layer" aria-hidden="true"><div class="athlete-token" id="playerToken"><span class="athlete" '+sprite(data.avatar)+'></span></div>'+state.balls.map((_,i)=>'<div id="ball-'+i+'" class="ball-token">'+E.sports[l.sport].ball+'</div>').join('')+'</div>';
  player=$('playerToken');balls=state.balls.map((_,i)=>$('ball-'+i));updateTokens();
}
function position(el,x,y){el.style.left=((x+.5)*100/l.w)+'%';el.style.top=((y+.5)*100/l.h)+'%'}
function updateTokens(event){
  position(player,state.x,state.y);
  state.balls.forEach((b,i)=>{const el=balls[i],shot=event==='shoot'&&b.status==='scored'&&!el.classList.contains('scored');el.className='ball-token '+b.status+(shot?' shot':'');position(el,b.x,b.y)});
  $('board').setAttribute('aria-label',E.sports[l.sport].name+' grid, '+l.w+' columns by '+l.h+' rows. Athlete column '+(state.x+1)+', row '+(state.y+1)+'. '+E.score(state)+' of '+l.balls.length+' scored. '+(E.held(state)?'Holding ball.':'No ball held.'));
}
function renderPalette(){
  $('palette').innerHTML=Object.entries(E.directions).map(([dir,d])=>'<button type="button" data-add="'+dir+'" '+(busy||program.length>=60?'disabled':'')+'><span class="arrow">'+d.arrow+'</span>'+d.label+'</button>').join('')+(l.pass?'<button type="button" class="pass-btn" data-add="pass" '+(busy||program.length>=60?'disabled':'')+'>↗ Pass</button>':'')+'<button type="button" class="shoot-btn" data-add="shoot" '+(busy||program.length>=60?'disabled':'')+'>◎ Shoot</button>';
  $('repeatHelp').textContent=l.repeat>1?'Multi-step: set ×1–×6 on each direction block to repeat that move.':'Add one arrow for each square. Multi-step repeat blocks unlock in Level 3.';
}
function describe(b){return b.type==='move'?'<span class="arrow">'+E.directions[b.dir].arrow+'</span> '+E.directions[b.dir].label:b.type==='pass'?'↗ Pass':'◎ Shoot'}
function renderProgram(){
  $('program').innerHTML=program.length?program.map((b,i)=>'<div class="code-block '+b.type+' '+(i<cursor?'done':i===cursor&&failed?'failed':i===cursor&&busy?'executing':'')+'" data-row="'+i+'"><span class="code-number">'+(i+1)+'</span><span class="code-label">'+describe(b)+'</span>'+(b.type==='move'&&l.repeat>1?'<label class="code-repeat">× <select aria-label="Repeat block '+(i+1)+' how many times" data-count="'+i+'" '+(busy?'disabled':'')+'>'+Array.from({length:l.repeat},(_,j)=>'<option value="'+(j+1)+'" '+(b.count===j+1?'selected':'')+'>'+(j+1)+'</option>').join('')+'</select></label>':'')+'<div class="code-tools"><button type="button" data-op="up" data-index="'+i+'" aria-label="Move block '+(i+1)+' earlier" '+(busy||i===0?'disabled':'')+'>↑</button><button type="button" data-op="down" data-index="'+i+'" aria-label="Move block '+(i+1)+' later" '+(busy||i===program.length-1?'disabled':'')+'>↓</button><button type="button" class="rm" data-op="remove" data-index="'+i+'" aria-label="Remove block '+(i+1)+'" '+(busy?'disabled':'')+'>×</button></div></div>').join(''):'<div class="empty-code">Your playbook is empty.<br>Tap a block above to begin.</div>';
  $('blockCount').textContent=program.length+' block'+(program.length===1?'':'s');
  $('blockScore').textContent=program.length+' / '+l.par;
  $('clear').disabled=busy||!program.length;
  $('run').disabled=busy||!program.length;$('step').disabled=busy||!program.length;
  $('run').textContent=busy?'Running…':failed||finished?'▶ Run again':cursor?'▶ Continue':'▶ Run program';
}
function updateStatus(){
  $('scoreValue').textContent=E.score(state)+' / '+l.balls.length;
  $('possession').textContent=E.held(state)?'Ball held':'No ball';
  $('feedback').className='feedback '+kind;$('feedback').textContent=message+(!storageOK?' Progress cannot be saved in this browser.':'');
}
function setFeedback(m,k='neutral'){message=m;kind=k;updateStatus()}
function renderAll(){
  renderChoices();renderLevels();
  $('skill').textContent='LEVEL '+(l.index+1)+' · '+l.skill.toUpperCase();$('challengeTitle').textContent=l.name;$('objective').textContent=l.goal;
  $('scoreLabel').textContent=l.sport==='soccer'?'Goals':'Baskets';
  $('legend').innerHTML='<span><i class="swatch"></i> Shoot here</span><span>'+E.sports[l.sport].ball+' Collect ball</span><span>🔺 Cone</span><span><i class="swatch defender-swatch">D</i> Defender</span>'+(l.pass?'<span><i class="swatch pass-swatch"></i> Pass from</span><span><i class="swatch team-swatch"></i> Teammate</span>':'');
  $('par').textContent=l.par+' blocks or fewer';$('hintText').textContent=l.hint;
  renderBoard();renderPalette();renderProgram();updateStatus();renderTrophies();
}
function resetBoard(m='Build your code, then run your play.'){
  generation++;busy=false;failed=false;finished=false;cursor=0;state=E.initial(l);message=m;kind='neutral';$('result').hidden=true;renderAll();
}
function choose(sport,index){
  if(!E.unlocked(data,sport,index))return;
  data.sport=sport;data.current[sport]=index;l=E.levels[sport][index];program=E.sanitizeProgram(l,data.drafts[E.id(sport,index)]||[]);save();$('hint').open=false;resetBoard();
}
function edit(){saveDraft();resetBoard('Playbook updated. Run your new program.')}
function renderBusy(){renderChoices();renderLevels();renderPalette();renderProgram()}
function finish(){
  finished=true;failed=false;const prize=E.award(data,l,program.length);save();
  if(prize.improved){try{window.CWK?.award('sports-code',E.id(l.sport,l.index),prize.best)}catch{}}else{try{window.CWK?.celebrate()}catch{}}
  player.classList.add('celebrate');
  const last=l.index===7;
  $('result').innerHTML='<div class="earned-stars">'+stars(prize.stars)+'</div><h3>'+(last?E.sports[l.sport].champion+'!':'Challenge complete!')+'</h3><p>Scored '+E.score(state)+' '+(E.score(state)===1?E.sports[l.sport].score:E.sports[l.sport].scores)+' with '+program.length+' blocks. '+(prize.improved?'Your best score has been saved.':'Your previous best is kept.')+(prize.stars<3?' Replay with '+l.par+' blocks or fewer for three stars.':' Excellent coding efficiency!')+'</p><div class="result-actions">'+(!last?'<button type="button" class="primary" data-result="next">Next level →</button>':'<button type="button" class="primary" data-result="other">Try '+(l.sport==='soccer'?'basketball':'soccer')+' →</button>')+'<button type="button" class="secondary" data-result="replay">Play again</button></div>';
  $('result').hidden=false;renderTrophies();setFeedback('Score! Challenge complete!','success');
}
async function execute(one){
  if(busy||!program.length)return;
  if(failed||finished||cursor>=program.length)resetBoard('Let’s run your revised play.');
  const g=++generation;busy=true;renderBusy();
  try{
    do{
      if(g!==generation)return;
      const b=program[cursor];if(!b)break;
      renderProgram();const row=$('program').querySelector('[data-row="'+cursor+'"]');if(row&&$('program').scrollHeight>$('program').clientHeight)$('program').scrollTop=Math.max(0,row.offsetTop-$('program').offsetTop-40);
      const count=b.type==='move'?b.count:1;
      for(let j=0;j<count;j++){
        if(g!==generation)return;
        const r=E.apply(l,state,b);
        if(!r.ok){failed=true;setFeedback('Block '+(cursor+1)+(count>1?', step '+(j+1):'')+': '+r.message,'error');if(r.at)$('cell-'+r.at.x+'-'+r.at.y)?.classList.add('bad-cell');break;}
        state=r.state;updateTokens(r.event);setFeedback(r.message,r.event==='pass'||r.event==='shoot'||r.event==='collect'?'success':'neutral');
        await delay(r.event==='shoot'?650:r.event==='pass'?360:210);
        if(g!==generation)return;
        if(E.complete(l,state)){cursor++;finish();break}
      }
      if(failed||finished)break;
      cursor++;
    }while(!one&&cursor<program.length);
    if(!finished&&!failed&&cursor>=program.length){failed=true;setFeedback('Your program ended before the challenge was complete. Add or change blocks, then try again.','error')}
    else if(one&&!finished&&!failed)setFeedback('Block '+cursor+' complete. Step again or continue the program.');
  }finally{if(g===generation){busy=false;renderBusy()}}
}
$('sportChoices').addEventListener('click',e=>{const b=e.target.closest('[data-sport]');if(b&&!busy)choose(b.dataset.sport,data.current[b.dataset.sport])});
$('avatarChoices').addEventListener('click',e=>{const b=e.target.closest('[data-avatar]');if(!b||busy)return;data.avatar=Number(b.dataset.avatar);save();renderChoices();renderBoard();$('athletePicker').open=false});
$('levelChoices').addEventListener('click',e=>{const b=e.target.closest('[data-level]');if(b&&!busy)choose(l.sport,Number(b.dataset.level))});
$('palette').addEventListener('click',e=>{const b=e.target.closest('[data-add]');if(!b||busy||program.length>=60)return;const v=b.dataset.add;program.push(E.directions[v]?{type:'move',dir:v,count:1}:{type:v});edit()});
$('program').addEventListener('change',e=>{if(busy||e.target.dataset.count===undefined)return;const b=program[Number(e.target.dataset.count)];if(b?.type==='move'){b.count=Number(e.target.value);edit()}});
$('program').addEventListener('click',e=>{const b=e.target.closest('[data-op]');if(!b||busy)return;const i=Number(b.dataset.index),op=b.dataset.op;if(op==='remove')program.splice(i,1);else{const j=i+(op==='up'?-1:1);if(j<0||j>=program.length)return;[program[i],program[j]]=[program[j],program[i]]}edit()});
$('clear').addEventListener('click',()=>{if(!busy){program=[];edit()}});
$('run').addEventListener('click',()=>execute(false));$('step').addEventListener('click',()=>execute(true));$('reset').addEventListener('click',()=>resetBoard('Field reset. Your code is still here.'));
$('result').addEventListener('click',e=>{const b=e.target.closest('[data-result]');if(!b||busy)return;const v=b.dataset.result;if(v==='next')choose(l.sport,l.index+1);else if(v==='other'){const s=l.sport==='soccer'?'basketball':'soccer';choose(s,data.current[s])}else resetBoard()});
choose(data.sport,data.current[data.sport]);
if(!Object.keys(data.stars.soccer).length&&!Object.keys(data.stars.basketball).length)$('athletePicker').open=true;
})();
