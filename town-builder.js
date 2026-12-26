/* Original STEM Town builder. Rewards and storage are shared with the eight games. */
(function(root,factory){
  if(typeof module==='object'&&module.exports){module.exports=factory}
  else{root.TownBuilder=factory(root.CWK);root.TownBuilder.start()}
})(typeof window!=='undefined'?window:globalThis,function(CWK){
'use strict';
const SIZE=7, CELLS=SIZE*SIZE, RIVER=3, BRIDGE='bridge-builders';
const landmarks=Object.fromEntries(CWK.defs.map(([id,label,icon,game,desc],i)=>[id,{id,label,game,desc,sprite:i}]));
const extras=Object.fromEntries(CWK.extraDefs.map((e,i)=>[e.id,{...e,sprite:i<2?null:i+6}]));
const ecoIds=['park','solar','ev','wind'];
const def=id=>landmarks[id]||extras[id];
const isRiver=i=>i%SIZE===RIVER;
const goodIndex=i=>Number.isInteger(i)&&i>=0&&i<CELLS;
const has=(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key);
const label=id=>def(id)?.label||'Unknown plot';
const builtCount=s=>Object.keys(landmarks).filter(id=>Number(s.buildings[id])>0).length;
const upgradedCount=s=>Object.keys(landmarks).filter(id=>Number(s.buildings[id])>=2).length;
const ecoCount=s=>ecoIds.filter(id=>Object.values(s.layout||{}).includes(id)).length;
const earned=(s,id)=>Object.entries(s.awards||{}).filter(([k,v])=>k.startsWith(id+':')&&v>0).reduce((sum,[k,v])=>sum+Number(v),0);
const findPos=(s,id)=>{const k=Object.keys(s.layout||{}).find(p=>s.layout[p]===id);return k===undefined?null:Number(k)};
function terrainFits(id,i){return goodIndex(i)&&(id===BRIDGE?isRiver(i):!isRiver(i))}
const clone=s=>({...s,buildings:{...s.buildings},layout:{...(s.layout||{})}});
function migrate(s){
  if(s.layout!==null&&s.layout!==undefined)return s;
  const next=clone(s), positions=[8,12,15,33,40,36,37,24];
  Object.keys(landmarks).forEach((id,i)=>{
    if(Number(next.buildings[id])>0){let p=positions[i];if(!terrainFits(id,p)||has(next.layout,p))p=Array.from({length:CELLS},(_,j)=>j).find(j=>terrainFits(id,j)&&!has(next.layout,j));if(p!==undefined)next.layout[p]=id;}
  });
  return next;
}
function buildInfo(s,id){
  const item=def(id), coins=CWK.totals(s).coins;
  if(!item)return {ok:false,reason:'Select an item first.',cost:0};
  if(landmarks[id]){
    const tier=Number(s.buildings[id])||0;
    if(findPos(s,id)!==null)return {ok:false,reason:'This landmark is already on your map.',cost:0};
    if(tier===0&&!earned(s,id))return {ok:false,reason:'Complete a challenge in '+item.game+' first.',cost:5};
    const cost=tier>0?0:5;
    return coins<cost?{ok:false,cost,reason:'Earn '+(cost-coins)+' more coin'+(cost-coins===1?'':'s')+' to build.'}:{ok:true,cost};
  }
  if(builtCount(s)<item.requires)return {ok:false,cost:item.cost,reason:'Build '+item.requires+' landmark'+(item.requires===1?'':'s')+' to unlock.'};
  return coins<item.cost?{ok:false,cost:item.cost,reason:'Earn '+(item.cost-coins)+' more coin'+(item.cost-coins===1?'':'s')+'.'}:{ok:true,cost:item.cost};
}
function place(s,id,i){
  const info=buildInfo(s,id);if(!info.ok)return {ok:false,message:info.reason};
  if(!goodIndex(i))return {ok:false,message:'Choose a square on the map.'};
  if(has(s.layout||{},i))return {ok:false,message:'That square is occupied. Choose an empty square.'};
  if(!terrainFits(id,i))return {ok:false,message:id===BRIDGE?'Choose an empty blue river square for the bridge.':'Choose an empty green land square.'};
  const next=clone(s);next.layout[i]=id;
  if(landmarks[id]&&!Number(next.buildings[id]))next.buildings[id]=1;
  return {ok:true,state:next,message:(info.cost===0?'Placed ':landmarks[id]?'Built ':'Added ')+label(id)+(info.cost?' for '+info.cost+' coin'+(info.cost===1?'':'s'):' for free')+'!',index:i};
}
function move(s,from,to){
  const id=s.layout?.[from];
  if(!goodIndex(from)||!def(id))return {ok:false,message:'Select an existing town item to move.'};
  if(!goodIndex(to)||has(s.layout,to))return {ok:false,message:'Choose an empty destination square.'};
  if(!terrainFits(id,to))return {ok:false,message:id===BRIDGE?'The bridge belongs on a blue river square.':'Choose a green land square.'};
  const next=clone(s);delete next.layout[from];next.layout[to]=id;
  return {ok:true,state:next,message:'Moved '+label(id)+' for free!',index:to};
}
function remove(s,i){
  const id=s.layout?.[i];if(!goodIndex(i)||!def(id))return {ok:false,message:'Select a town item first.'};
  const next=clone(s);delete next.layout[i];
  return {ok:true,state:next,message:landmarks[id]?label(id)+' stored. Place it again for free.':label(id)+' removed. '+extras[id].cost+' coin'+(extras[id].cost===1?'':'s')+' refunded.',index:i};
}
function upgrade(s,id){
  if(!landmarks[id]||Number(s.buildings[id])!==1||findPos(s,id)===null)return {ok:false,message:'Place a built landmark before upgrading it.'};
  const coins=CWK.totals(s).coins;if(coins<5)return {ok:false,message:'Earn '+(5-coins)+' more coin'+(5-coins===1?'':'s')+' to upgrade.'};
  const next=clone(s);next.buildings[id]=2;
  return {ok:true,state:next,message:'Upgraded '+label(id)+'! ★',index:findPos(s,id)};
}
function start(){
  const $=id=>document.getElementById(id);
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const btn=(text,fn,cls='btn',disabled=false)=>{const b=el('button',cls,text);b.type='button';b.disabled=disabled;b.addEventListener('click',fn);return b};
  let state, mode=null, selected=null, tab='landmarks', flash=null;
  function announce(text,error=false){$('status').textContent=text;$('status').classList.toggle('error',error)}
  function fresh(){
    const old=CWK.sync(), migrated=migrate(old);
    if(migrated!==old&&!CWK.saveTown(migrated)){announce('Your browser could not save this map. Check its storage settings.',true)}
    return migrated;
  }
  function save(result,celebrate=false){
    if(!result.ok){announce(result.message,true);return false}
    if(!CWK.saveTown(result.state)){announce('The change could not be saved. Check browser storage and try again.',true);return false}
    state=result.state;selected=result.index??selected;flash=result.index??null;announce(result.message);CWK.update();if(celebrate)CWK.celebrate();return true;
  }
  function sprite(id,preview=false,index=null){
    const d=def(id);
    if(d?.sprite!==null&&d?.sprite!==undefined){
      const n=el('span','sprite');n.setAttribute('aria-hidden','true');n.style.setProperty('--sx',(d.sprite%4)*100/3+'%');n.style.setProperty('--sy',Math.floor(d.sprite/4)*50+'%');return n;
    }
    if(id==='road'){
      const n=el('span','road-art');n.setAttribute('aria-hidden','true');let dirs={n:false,s:false,e:false,w:false};
      if(preview||index===null){dirs.e=true;dirs.w=true}
      else{
        const row=Math.floor(index/SIZE),col=index%SIZE,adj={n:row>0?index-SIZE:null,s:row<SIZE-1?index+SIZE:null,e:col<SIZE-1?index+1:null,w:col>0?index-1:null};
        for(const dir of Object.keys(adj)){const next=adj[dir],other=next===null?null:state.layout[next];dirs[dir]=other==='road'||(other&&other!==BRIDGE&&!!landmarks[other])||((dir==='e'||dir==='w')&&other===BRIDGE)}
        if(!Object.values(dirs).some(Boolean)){dirs.e=true;dirs.w=true}
      }
      n.append(el('i','core'));for(const dir of ['n','e','s','w'])n.append(el('i',dir+(dirs[dir]?' on':'')));return n;
    }
    const n=el('span','walk-art');n.setAttribute('aria-hidden','true');return n;
  }
  function updateWallet(){
    const t=CWK.totals(state),b=builtCount(state),u=upgradedCount(state),g=ecoCount(state);
    $('townName').textContent=state.name==='STEM Town'?'My STEM Town':state.name;
    if(document.activeElement!==$('name'))$('name').value=state.name==='STEM Town'?'':state.name;
    $('stars').textContent=t.stars;$('coins').textContent=t.coins;$('built').textContent=b+'/8';$('green').textContent=g+'/4';
    $('buildProgress').value=b;$('upgradeProgress').value=u;$('ecoProgress').value=g;
    $('buildGoal').textContent=b===8?'★ 8/8':b+'/8';$('upgradeGoal').textContent=u===8?'★ 8/8':u+'/8';$('ecoGoal').textContent=g===4?'★ 4/4':g+'/4';
  }
  function getModeId(){return mode?.kind==='move'?state.layout[mode.from]:mode?.id}
  function renderMode(){
    const id=getModeId();$('modeBar').classList.toggle('active',!!id);$('cancelMode').hidden=!id;
    $('modeText').textContent=id?(mode.kind==='move'?'Moving ':'Placing ')+label(id)+' — tap an empty '+(id===BRIDGE?'river':'land')+' square.':'Choose a building or extra from the Build menu.';
  }
  function renderMap(focus=false){
    const grid=$('map'),activeId=getModeId(),nodes=[];
    for(let i=0;i<CELLS;i++){
      const id=state.layout[i],river=isRiver(i),tier=landmarks[id]?Number(state.buildings[id])||0:0,valid=activeId&&!id&&terrainFits(activeId,i);
      let klass='tile'+(river?' river':'')+(id?' occupied':'')+(tier>=2?' upgraded':'')+(selected===i?' selected':'')+(valid?' valid':'')+(flash===i?' fresh':'');
      const tile=el('button',klass);tile.type='button';tile.dataset.index=String(i);tile.setAttribute('aria-label','Row '+(Math.floor(i/SIZE)+1)+', column '+(i%SIZE+1)+': '+(id?label(id)+(tier===2?' (upgraded)':''):river?'empty river':'empty land'));tile.title=id?label(id):river?'Empty river — bridge only':'Empty land';
      if(id){tile.append(sprite(id,false,i));if(tier===2){const s=el('span','tier','★');s.setAttribute('aria-hidden','true');tile.append(s)}}
      tile.addEventListener('click',()=>onTile(i));tile.addEventListener('keydown',e=>{let d={ArrowUp:-SIZE,ArrowDown:SIZE,ArrowLeft:-1,ArrowRight:1}[e.key];if(!d)return;e.preventDefault();let j=i+d;if(!goodIndex(j)||(Math.abs(d)===1&&Math.floor(i/SIZE)!==Math.floor(j/SIZE)))return;grid.querySelector('[data-index="'+j+'"]')?.focus()});nodes.push(tile);
    }
    grid.replaceChildren(...nodes);if(focus&&selected!==null)grid.querySelector('[data-index="'+selected+'"]')?.focus({preventScroll:true});
  }
  function renderInspector(){
    const box=$('inspector'),id=selected===null?null:state.layout[selected],text=el('div'),actions=el('div','inspector-actions');
    if(!id){text.append(el('h3','',selected===null?'Choose a plot':isRiver(selected)?'River square':'Empty land'),el('p','',selected===null?'Select an item in the Build menu, then tap where it belongs.':isRiver(selected)?'Only your River Bridge can be built here.':'Select a landmark or extra to build on this square.'));box.replaceChildren(text);return}
    const tier=landmarks[id]?Number(state.buildings[id])||0:0;
    text.append(el('h3','',label(id)),el('p','',tier===2?'Upgraded landmark • Level 2':tier===1?'Built landmark • Level 1':extras[id].desc));
    actions.append(btn('Move',()=>{mode={kind:'move',from:selected};flash=null;announce('Choose an empty destination. Moving is free.');render(false)},'btn light'));
    if(tier===1)actions.append(btn('Upgrade · 5 🪙',()=>doUpgrade(id),'btn gold',CWK.totals(state).coins<5));
    actions.append(btn(tier?'Store':'Remove · +'+extras[id].cost+' 🪙',()=>doRemove(),'btn outline'));
    box.replaceChildren(text,actions);
  }
  function begin(id){
    state=fresh();const info=buildInfo(state,id);
    if(!info.ok){announce(info.reason,true);render();return}
    mode={kind:'build',id};flash=null;announce(id===BRIDGE?'Pick an empty blue river square.':'Pick an empty green land square.');render();
    if(matchMedia('(max-width:920px)').matches)$('mapPanel').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth',block:'start'});
  }
  function focusOn(i){mode=null;selected=i;flash=null;announce(label(state.layout[i])+' selected. Move, store, or upgrade it below the map.');render(true);if(matchMedia('(max-width:920px)').matches)$('mapPanel').scrollIntoView({block:'start'})}
  function renderShop(){
    $('landmarkTab').setAttribute('aria-selected',String(tab==='landmarks'));$('extraTab').setAttribute('aria-selected',String(tab==='extras'));$('shopItems').setAttribute('aria-labelledby',tab==='landmarks'?'landmarkTab':'extraTab');
    const items=tab==='landmarks'?Object.values(landmarks):Object.values(extras);
    const cards=items.map(item=>{
      const id=item.id,land=!!landmarks[id],tier=land?Number(state.buildings[id])||0:0,position=land?findPos(state,id):null,s=land?earned(state,id):0,coins=CWK.totals(state).coins,locked=land?!s&&!tier:builtCount(state)<item.requires;
      const info=buildInfo(state,id);const card=el('article','shop-item'+(locked?' locked':'')+(mode?.kind==='build'&&mode.id===id?' selected':''));
      const preview=el('div','preview');preview.append(sprite(id,true));card.append(preview,el('h3','',item.label));
      if(land){
        card.append(el('p','state-label',tier===2?'★ Upgraded':tier===1?'✓ Built':locked?'🔒 Locked':'✦ Unlocked'),el('p','',s+' star'+(s===1?'':'s')+' earned'));
        if(position!==null){
          card.append(btn('Find on map',()=>focusOn(position),'btn light'));
          if(tier===1)card.append(btn('Upgrade · 5 🪙',()=>doUpgrade(id),'btn gold',coins<5));
        }else{
          const verb=tier?'Place · Free':'Build · 5 🪙';card.append(btn(locked?'Locked':verb,()=>begin(id),'btn',!info.ok));
          if(!info.ok)card.append(el('p','',info.reason));
        }
        const link=el('a','play-link','Play '+item.game+' →');link.href='./'+id+'.html';card.append(link);
      }else{
        card.append(el('p','state-label',locked?'🔒 Locked':'✦ Available'),el('p','',item.desc),btn('Place · '+item.cost+' 🪙',()=>begin(id),'btn',!info.ok));
        if(!info.ok)card.append(el('p','',info.reason));
      }
      return card;
    });
    $('shopItems').replaceChildren(...cards);
  }
  function render(focus=false){updateWallet();renderMode();renderMap(focus);renderInspector();renderShop();flash=null}
  function onTile(i){
    state=fresh();
    if(mode?.kind==='build'){
      const id=mode.id,result=place(state,id,i);
      if(save(result,!!landmarks[id]||ecoIds.includes(id))){
        mode=landmarks[id]||!buildInfo(state,id).ok?null:mode;
        render(true);
      }else{render();$('map').querySelector('[data-index="'+i+'"]')?.focus({preventScroll:true})}
    }else if(mode?.kind==='move'){
      const result=move(state,mode.from,i);
      if(save(result)){mode=null;render(true)}else render();
    }else{selected=i;flash=null;render(true)}
  }
  function doUpgrade(id){
    state=fresh();if(save(upgrade(state,id),true)){mode=null;render(true)}else render();
  }
  function doRemove(){
    state=fresh();if(save(remove(state,selected))){mode=null;render(true)}else render();
  }
  $('cancelMode').addEventListener('click',()=>{mode=null;flash=null;announce('Placement cancelled. No coins were spent.');render()});
  $('landmarkTab').addEventListener('click',()=>{tab='landmarks';renderShop()});
  $('extraTab').addEventListener('click',()=>{tab='extras';renderShop()});
  $('rename').addEventListener('submit',e=>{e.preventDefault();state=fresh();const name=$('name').value.trim().slice(0,30)||'STEM Town';if(CWK.saveTown({...state,name})){state={...state,name};announce('Town name saved!');render()}else announce('The town name could not be saved.',true)});
  function refresh(){state=fresh();if(mode?.kind==='move'&&!state.layout[mode.from])mode=null;render()}
  window.addEventListener('storage',refresh);window.addEventListener('pageshow',refresh);
  state=fresh();render();
}
return {SIZE,CELLS,landmarks,extras,isRiver,migrate,builtCount,upgradedCount,ecoCount,earned,findPos,buildInfo,place,move,remove,upgrade,start};
});
