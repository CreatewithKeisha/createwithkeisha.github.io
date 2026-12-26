/* Café Empire: original, local-only educational business simulation. */
const CafeEmpire=(()=>{
  'use strict';
  const locations=[
    {name:'Neighborhood Café',kind:'Your first storefront',opening:0,rent:8,capacity:16,demand:[7,6,7],badge:'First Café',tip:'Neighbors enjoy affordable pastries and lunchtime meals.'},
    {name:'Schoolyard Kiosk',kind:'After-school rush',opening:110,rent:12,capacity:19,demand:[10,7,10],badge:'Schoolyard Success',tip:'Students love snacks and refreshing drinks.'},
    {name:'Parkside Café',kind:'Weekend visitors',opening:185,rent:18,capacity:23,demand:[8,10,12],badge:'Parkside Pro',tip:'Families enjoy lunch and drinks after a day at the park.'},
    {name:'Market Square',kind:'Flagship location',opening:265,rent:24,capacity:28,demand:[12,13,13],badge:'Café Empire Tycoon',tip:'A busy market brings more orders and higher operating costs.'}
  ];
  const recipes=[
    {name:'Chocolate cookie',cost:1,price:3,cat:0,icon:'🍪'},
    {name:'Cupcake',cost:2,price:5,cat:0,icon:'🧁'},
    {name:'Sandwich',cost:3,price:7,cat:1,icon:'🥪'},
    {name:'Veggie wrap',cost:3,price:7,cat:1,icon:'🌯'},
    {name:'Lemonade',cost:1,price:4,cat:2,icon:'🍋'},
    {name:'Fruit smoothie',cost:2,price:6,cat:2,icon:'🥤'}
  ];
  const staff=[
    {name:'Jordan',role:'Server',wage:8,capacity:8,demand:0,avatar:1,desc:'Serve 8 more items each shift.'},
    {name:'Alex',role:'Chef',wage:12,capacity:10,demand:0,avatar:3,desc:'Prepare 10 more items each shift.'},
    {name:'Taylor',role:'Manager',wage:15,capacity:6,demand:2,avatar:4,desc:'Serve 6 more items and attract 2 extra orders per menu item.'}
  ];
  const events=[
    {name:'Neighborhood rush',desc:'A group arrives unexpectedly. Customers want 2 extra servings of every menu item.',delta:[2,2,2],extra:0},
    {name:'Rainy afternoon',desc:'Fewer visitors come out. Demand for every menu item drops by 2.',delta:[-2,-2,-2],extra:0},
    {name:'Snack celebration',desc:'A nearby event brings 3 extra pastry orders and 1 extra drink order.',delta:[3,0,1],extra:0},
    {name:'Delivery fee',desc:'Your supply delivery has an unexpected $5 charge.',delta:[0,0,0],extra:5},
    {name:'Sunny day',desc:'Customers want 3 extra drinks today.',delta:[0,0,3],extra:0},
    {name:'Steady business',desc:'The forecast is correct today. There are no surprise costs.',delta:[0,0,0],extra:0}
  ];
  const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n);
  const int=(v,lo,hi)=>Number.isInteger(v)&&v>=lo&&v<=hi;
  const num=v=>Number.isSafeInteger(v)?v:0;
  const positive=v=>Math.max(0,num(v));
  const sum=a=>a.reduce((a,b)=>a+b,0);
  const makeShop=id=>({id,staff:[],shifts:0,profitable:0,sales:0,profit:0});
  const defaultMenu=()=>[0,2,4].map(recipe=>({recipe,name:recipes[recipe].name,price:recipes[recipe].price,qty:5}));
  const newState=careerCash=>({version:1,cash:positive(careerCash),careerCredited:positive(careerCash),shops:[makeShop(0)],active:0,menu:defaultMenu(),day:0,revenue:0,profit:0,expansionSpending:0,history:[],milestones:{},pending:null});
  const validMenu=m=>Array.isArray(m)&&m.length===3&&m.every(x=>x&&int(x.recipe,0,recipes.length-1)&&typeof x.name==='string'&&x.name.trim().length>0&&x.name.length<=30&&int(x.price,1,15)&&int(x.qty,0,25))&&sum(m.map(x=>x.qty))>0;
  function restore(raw,careerCash){
    if(!raw||raw.version!==1||!Array.isArray(raw.shops)||!raw.shops.length||!Number.isSafeInteger(raw.cash)||raw.cash<0)return newState(careerCash);
    const s=raw;s.shops=s.shops.slice(0,4).map((q,id)=>({id,staff:[...new Set((Array.isArray(q.staff)?q.staff:[]).filter(i=>int(i,0,2)))],shifts:positive(q.shifts),profitable:positive(q.profitable),sales:positive(q.sales),profit:num(q.profit)}));
    s.active=int(s.active,0,s.shops.length-1)?s.active:0;s.menu=validMenu(s.menu)?s.menu:defaultMenu();s.careerCredited=positive(s.careerCredited);s.day=positive(s.day);s.revenue=positive(s.revenue);s.profit=num(s.profit);s.expansionSpending=positive(s.expansionSpending);s.history=Array.isArray(s.history)?s.history.slice(0,12):[];s.milestones=s.milestones&&typeof s.milestones==='object'?s.milestones:{};
    if(s.pending&&(!int(s.pending.location,0,s.shops.length-1)||!int(s.pending.step,0,3)||!Array.isArray(s.pending.rows)||s.pending.rows.length!==3||!int(s.pending.startCash,0,Number.MAX_SAFE_INTEGER)||s.pending.startCash!==s.cash||!['revenue','expenses','profit','finalCash'].every(k=>Number.isSafeInteger(s.pending[k]))||s.pending.finalCash<0))s.pending=null;
    credit(s,careerCash);return s;
  }
  function credit(s,careerCash){
    const newCash=positive(careerCash);
    if(s.pending||newCash<=s.careerCredited)return 0;
    const diff=newCash-s.careerCredited;s.cash+=diff;s.careerCredited=newCash;return diff;
  }
  function openStatus(s,id){
    if(id<s.shops.length)return{ok:false,reason:'Already open'};
    if(s.pending)return{ok:false,reason:'Finish the current shift first'};
    if(id!==s.shops.length||id>=locations.length)return{ok:false,reason:'Open the previous location first'};
    if(!s.shops[id-1]?.profitable)return{ok:false,reason:'Finish a profitable shift at '+locations[id-1].name};
    // Reserve working capital for a substantial starter shift.
    const required=locations[id].opening+locations[id].rent+45;
    if(s.cash<required)return{ok:false,reason:'Save '+money(required-s.cash)+' more (includes an operating cash reserve)'};
    return{ok:true,reason:'Ready to open'};
  }
  function open(s,id){
    const status=openStatus(s,id);if(!status.ok)return status;
    s.cash-=locations[id].opening;s.expansionSpending+=locations[id].opening;s.shops.push(makeShop(id));s.active=id;return{ok:true};
  }
  function toggleStaff(s,index){
    if(s.pending||!int(index,0,staff.length-1))return false;
    const team=s.shops[s.active].staff;const found=team.indexOf(index);if(found>=0)team.splice(found,1);else team.push(index);return true;
  }
  function allocate(wants,capacity){
    const served=[0,0,0];let rem=capacity;
    while(rem>0){let changed=false;for(let i=0;i<wants.length&&rem>0;i++){if(served[i]<wants[i]){served[i]++;rem--;changed=true}}if(!changed)break}
    return served;
  }
  function plan(s,menu=s.menu,event=null){
    if(!validMenu(menu))return null;
    const loc=locations[s.active],team=s.shops[s.active].staff.map(i=>staff[i]),wages=sum(team.map(p=>p.wage)),capacity=loc.capacity+sum(team.map(p=>p.capacity)),boost=sum(team.map(p=>p.demand));
    const raw=menu.map(m=>{const r=recipes[m.recipe],change=m.price-r.price;return Math.max(0,loc.demand[r.cat]+boost+(event?.delta[r.cat]||0)+(change>0?-2*change:Math.min(3,-change)))});
    const wants=menu.map((m,i)=>Math.min(m.qty,raw[i]));
    const sold=allocate(wants,capacity);
    const rows=menu.map((m,i)=>({...m,cost:recipes[m.recipe].cost,demand:raw[i],sold:sold[i],foodCost:m.qty*recipes[m.recipe].cost,revenue:sold[i]*m.price}));
    const food=sum(rows.map(x=>x.foodCost)),revenue=sum(rows.map(x=>x.revenue)),extra=event?.extra||0,expenses=food+wages+loc.rent+extra,profit=revenue-expenses;
    return{rows,food,wages,rent:loc.rent,extra,expenses,revenue,profit,capacity,prepared:sum(menu.map(m=>m.qty)),sold:sum(sold),demand:sum(raw),missed:sum(raw)-sum(sold),finalCash:s.cash+profit};
  }
  function start(s,eventIndex=Math.floor(Math.random()*events.length)){
    if(s.pending)return{ok:false,reason:'Finish your current shift'};
    const forecast=plan(s);if(!forecast)return{ok:false,reason:'Enter 3 valid menu items and prepare at least one serving.'};
    if(forecast.expenses+5>s.cash)return{ok:false,reason:'You need '+money(forecast.expenses+5-s.cash)+' more to cover planned costs and a $5 surprise-cost reserve.'};
    const event=events[int(eventIndex,0,events.length-1)?eventIndex:5],result=plan(s,s.menu,event);
    s.pending={...result,location:s.active,day:s.day+1,startCash:s.cash,team:s.shops[s.active].staff.slice(),event:event.name,eventDesc:event.desc,step:0,misses:0};
    return{ok:true,pending:s.pending};
  }
  const audit=[
    {key:'revenue',label:'Total sales revenue',formula:'Multiply each selling price by the number sold. Add the three sales amounts.'},
    {key:'expenses',label:'Total expenses',formula:'Add ingredient costs, employee wages, rent and any surprise fee.'},
    {key:'profit',label:'Net profit or loss',formula:'Sales revenue − total expenses. Use a minus sign for a loss.'},
    {key:'finalCash',label:'Final business cash',formula:'Starting business cash + net profit (or subtract the loss).'}
  ];
  function answer(s,value){
    const p=s.pending;if(!p||!int(p.step,0,3)||!Number.isSafeInteger(value))return{ok:false,reason:'Enter a whole-dollar answer.'};
    const task=audit[p.step],expected=p[task.key];if(value!==expected){p.misses=positive(p.misses)+1;return{ok:false,reason:'That calculation is not quite right. '+task.formula}}
    p.step++;
    if(p.step<4)return{ok:true,done:false};
    s.cash=p.finalCash;s.day=p.day;s.revenue+=p.revenue;s.profit+=p.profit;
    const shop=s.shops[p.location];shop.shifts++;shop.sales+=p.revenue;shop.profit+=p.profit;
    if(p.profit>0)shop.profitable++;
    const lowWaste=p.prepared>0&&(p.sold/p.prepared)>=.8,stars=p.profit<=0?1:p.misses===0&&lowWaste?3:2;
    const summary={day:p.day,location:p.location,event:p.event,eventDesc:p.eventDesc,revenue:p.revenue,expenses:p.expenses,profit:p.profit,prepared:p.prepared,sold:p.sold,missed:p.missed,stars,cash:s.cash};
    s.history.unshift(summary);s.history=s.history.slice(0,12);
    const awardId=6+p.location;
    let award=null;if(p.profit>0&&stars>(s.milestones[awardId]||0)){s.milestones[awardId]=stars;award={id:awardId,stars}}
    s.pending=null;
    return{ok:true,done:true,summary,award,master:s.shops.length===4&&s.shops.every(x=>x.profitable>0)};
  }
  const master=s=>s.shops.length===4&&s.shops.every(x=>x.profitable>0);
  return{locations,recipes,staff,events,audit,money,validMenu,newState,restore,credit,openStatus,open,toggleStaff,plan,start,answer,master};
})();

(function(){
  'use strict';
  const E=CafeEmpire,$=id=>document.getElementById(id),
    K='cwk-cafe-empire-v1',VIEW='cwk-cafe-view-v1',
    esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),
    read=(k,f=null)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}},
    write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}},
    cash=E.money;
  let s=null,feedback='',ownerVisible=false;
  const career=()=>read('cwk-math-cafe-v2',{}),unlocked=()=>{const c=career();return Array.isArray(c.passed)&&[0,1,2,3,4].every(i=>c.passed.includes(i))};
  const save=()=>write(K,s);
  const avatar=(i,cls='')=>'<span aria-hidden="true" class="portrait '+cls+'" style="--avatar-x:'+((i%3)*50)+'%;--avatar-y:'+(i>=3?100:0)+'%"></span>';
  const shopArt=i=>'<div class="empire-shop-art" aria-hidden="true" style="--shop-x:'+(i%2*100)+'%;--shop-y:'+(i>=2?100:0)+'%"></div>';
  const promo=()=>{try{CWK.celebrate()}catch{}};
  const award=info=>{if(!info)return;try{CWK.award('math-cafe',info.id,info.stars)}catch{}};
  function updateGate(){
    const ready=unlocked();$('empireTab').disabled=!ready;$('empireTab').textContent=ready?'🏪 Café Empire':'🔒 Café Empire';
    $('empireGate').textContent=ready?'Café Empire is open! Your career earnings become startup capital.':'Earn all five career badges to unlock your own café empire.';
  }
  function switchMode(owner,scroll=true){
    if(owner&&!unlocked())return;
    ownerVisible=owner;$('careerView').hidden=owner;$('empireView').hidden=!owner;
    $('careerTab').setAttribute('aria-pressed',String(!owner));$('empireTab').setAttribute('aria-pressed',String(owner));write(VIEW,owner?'empire':'career');
    if(owner){const old=read(K);s=E.restore(old,career().cash);feedback='';save();render()}
    else updateGate();
    if(scroll){const mode=$('cafeModes');try{mode.scrollIntoView({behavior:'smooth',block:'start'})}catch{}}
  }
  $('careerTab').onclick=()=>switchMode(false);$('empireTab').onclick=()=>switchMode(true);
  window.CafeExpansion={open:()=>switchMode(true),refresh:updateGate};
  window.addEventListener('cwk-cafe-career-updated',updateGate);
  window.addEventListener('pageshow',updateGate);
  function locationCards(){
    return E.locations.map((loc,i)=>{
      const owned=s.shops[i],active=i===s.active,status=E.openStatus(s,i),prof=owned?.profitable>0;
      return '<article class="empire-location'+(active?' current':'')+(!owned&&!status.ok?' locked':'')+'">'+shopArt(i)+'<div class="empire-location-body"><span class="loc-status">'+(owned?(prof?'✓ Profitable':'Open'):(status.ok?'Ready to open':'Locked'))+'</span><h3>'+esc(loc.name)+'</h3><p class="sub">'+esc(loc.kind)+'</p><small class="sub">Rent '+cash(loc.rent)+' / shift · Base capacity '+loc.capacity+'</small>'+
      (owned?'<button type="button" class="'+(active?'primary':'secondary')+' empire-shop-select" data-shop="'+i+'" '+(active||s.pending?'disabled':'')+'>'+(active?'Managing now':'Manage this café')+'</button>':'<button type="button" class="primary empire-shop-open" data-shop="'+i+'" '+(status.ok?'':'disabled')+'>Open · '+cash(loc.opening)+'</button><small class="unlock-msg">'+esc(status.reason)+'. Keep '+cash(loc.rent+45)+' cash after opening for your first shift.</small>')+'</div></article>';
    }).join('');
  }
  function ownerHeader(){
    const n=String(read('cwk-cafe-name','')||'The Sweet Spot Café').trim()||'The Sweet Spot Café',c=career(),a=Number.isInteger(c.avatar)&&c.avatar>=0&&c.avatar<6?c.avatar:0;
    const complete=s.shops.filter(x=>x.profitable>0).length;
    return '<div class="empire-hero"><div class="empire-hero-info">'+avatar(a,'empire-avatar')+'<div><span class="dot">OWNER MODE</span><h1>'+esc(n)+'</h1><p>Build your café empire. Make smart decisions, then use math to prove your results.</p></div></div><div class="empire-crown"><span aria-hidden="true">🏆</span><strong>'+complete+' / 4</strong><small>Profitable locations</small></div></div>'+
    '<div class="empire-stats"><div class="stat"><small>Business cash</small><b>'+cash(s.cash)+'</b></div><div class="stat"><small>Locations open</small><b>'+s.shops.length+' / 4</b></div><div class="stat"><small>Operating profit / loss</small><b>'+cash(s.profit)+'</b></div><div class="stat"><small>Expansion investments</small><b>'+cash(s.expansionSpending)+'</b></div></div>'+
    (E.master(s)?'<section class="empire-achieve" role="status"><span aria-hidden="true">🏆</span><div><h2>Café Empire Tycoon!</h2><p>All four locations have earned a profit. Keep growing, experimenting and improving your business.</p></div></section>':'')+
    '<details class="empire-directions"><summary>How to grow your business</summary><ol><li>Use your career earnings as business startup capital.</li><li>Pick a location. Create your menu, set prices, prepare batches and hire staff if needed.</li><li>Review the forecast and run a shift. A surprise may change demand or costs.</li><li>Calculate your actual revenue, expenses, profit and cash in the end-of-shift challenge.</li><li>Turn a profit at a location before you can open the next one. Business money and STEM Town coins are separate.</li></ol><p>Short on money? Go back to career mode to earn more virtual wages. New earnings are added to your business cash when you return (after any unfinished shift).</p></details>';
  }
  function resultCard(){
    const r=s.history[0];if(!r)return'';
    const unused=r.prepared-r.sold;let coaching=r.profit>0?'Nice work! Your shift earned a profit.':'Your costs were greater than your sales. Try a smaller batch or reconsider staffing and prices.';
    if(unused>0)coaching+=' '+unused+' prepared item'+(unused===1?' was':'s were')+' left over. Smaller batches may reduce waste.';
    if(r.missed>0)coaching+=' '+r.missed+' estimated order'+(r.missed===1?' was':'s were')+' unfilled. Compare demand, stock and staff capacity.';
    return '<section class="empire-result panel"><div class="row empire-between"><div><span class="dot">LAST SHIFT · '+esc(E.locations[r.location].name)+'</span><h2>Day '+r.day+' business results</h2></div><div class="stars" aria-label="'+r.stars+' of 3 stars">'+ '★'.repeat(r.stars)+'☆'.repeat(3-r.stars)+'</div></div><div class="empire-mini-stats"><div><small>Revenue</small><strong>'+cash(r.revenue)+'</strong></div><div><small>Expenses</small><strong>'+cash(r.expenses)+'</strong></div><div><small>Profit / loss</small><strong class="'+(r.profit<0?'bad':'good')+'">'+cash(r.profit)+'</strong></div><div><small>Sold / prepared</small><strong>'+r.sold+' / '+r.prepared+'</strong></div></div><p class="empire-coach">'+esc(coaching)+'</p>'+(s.shops[r.location].profitable?' <span class="empire-badge">✓ '+esc(E.locations[r.location].badge)+' earned</span>':'')+'</section>';
  }
  function menuCards(){
    return s.menu.map((m,i)=>'<fieldset class="empire-menu-card"><legend>Menu item '+(i+1)+'</legend><div class="recipe-line"><span class="recipe-icon" aria-hidden="true">'+E.recipes[m.recipe].icon+'</span><div><label for="recipe'+i+'">Recipe</label><select id="recipe'+i+'" data-recipe="'+i+'">'+E.recipes.map((r,j)=>'<option value="'+j+'" '+(m.recipe===j?'selected':'')+'>'+esc(r.name)+'</option>').join('')+'</select><span class="sub" id="cost'+i+'">Ingredient cost '+cash(E.recipes[m.recipe].cost)+' per item · Typical price '+cash(E.recipes[m.recipe].price)+'</span></div></div><label for="itemname'+i+'">Your menu name</label><input id="itemname'+i+'" data-menu-name="'+i+'" maxlength="30" value="'+esc(m.name)+'" placeholder="Create a name" autocomplete="off"><div class="menu-inputs"><div><label for="price'+i+'">Sell price ($)</label><input type="number" inputmode="numeric" min="1" max="15" step="1" id="price'+i+'" data-menu-price="'+i+'" value="'+m.price+'"></div><div><label for="qty'+i+'">Prepare (items)</label><input type="number" inputmode="numeric" min="0" max="25" step="1" id="qty'+i+'" data-menu-qty="'+i+'" value="'+m.qty+'"></div></div><small class="sub forecast-line" id="forecast'+i+'"></small></fieldset>').join('');
  }
  function staffCards(){
    const team=s.shops[s.active].staff;return E.staff.map((w,i)=>{
      const hired=team.includes(i);return '<article class="empire-staff-card">'+avatar(w.avatar,'staff-photo')+'<div><strong>'+esc(w.name)+' · '+esc(w.role)+'</strong><small>'+esc(w.desc)+'</small><span class="empire-wage">'+cash(w.wage)+' / shift</span></div><button type="button" data-staff="'+i+'" class="'+(hired?'secondary':'primary')+'" aria-pressed="'+hired+'">'+(hired?'Release':'Hire')+'</button></article>';
    }).join('');
  }
  function planTemplate(){
    const loc=E.locations[s.active];return '<section class="empire-current"><span class="dot">CURRENT LOCATION</span><h2>'+esc(loc.name)+'</h2><p>'+esc(loc.tip)+'</p></section>'+
    '<div class="empire-planning"><section class="panel empire-menu-panel"><h2>Design your menu</h2><p class="sub">Choose recipes, name your dishes and set their selling prices and batch sizes. Higher prices may lower demand.</p><div class="empire-menu-grid">'+menuCards()+'</div></section>'+
    '<section class="panel empire-workforce"><h2>Hire your team</h2><p class="sub">Employees increase how many orders you can fulfill. Pay their wages each shift at this location.</p><div class="staff-list">'+staffCards()+'</div><p class="sub">You may hire or release team members before starting a shift.</p></section></div>'+
    '<section class="panel empire-forecast"><div class="row empire-between"><div><span class="dot">BEFORE OPENING</span><h2>Shift forecast</h2></div><span class="empire-weather">☀️ Forecast, not guaranteed</span></div><div id="empirePlanData" role="status"></div><div id="empireFeedback" class="feedback bad" role="status">'+esc(feedback)+'</div><button type="button" id="runShift" class="primary run-shift">Open for business →</button><p class="sub">Keep an extra $5 available for possible surprise costs. If cash is low, return to career mode to earn more.</p></section>';
  }
  function readMenu(){
    const a=s.menu.map((m,i)=>({recipe:Number($('recipe'+i)?.value),name:String($('itemname'+i)?.value||'').trim().slice(0,30),price:$('price'+i)?.value.trim()===''?NaN:Number($('price'+i)?.value),qty:$('qty'+i)?.value.trim()===''?NaN:Number($('qty'+i)?.value)}));
    return E.validMenu(a)?a:null;
  }
  function updatePlan(){
    const m=readMenu(),b=$('runShift');if(!m){$('empirePlanData').innerHTML='<p class="bad">Name each item, use whole-dollar prices $1–$15, and prepare at least one item (0–25 per recipe).</p>';b.disabled=true;return}
    s.menu=m;save();const f=E.plan(s,m);f.rows.forEach((r,i)=>{$('forecast'+i).textContent='Estimated demand: '+r.demand+' · Expected to sell: '+r.sold;});
    const enough=s.cash>=f.expenses+5;b.disabled=!enough;
    $('empirePlanData').innerHTML='<div class="empire-mini-stats forecast-stats"><div><small>Estimated sales</small><strong>'+cash(f.revenue)+'</strong></div><div><small>Planned expenses</small><strong>'+cash(f.expenses)+'</strong></div><div><small>Estimated profit / loss</small><strong class="'+(f.profit<0?'bad':'good')+'">'+cash(f.profit)+'</strong></div><div><small>Capacity vs. demand</small><strong>'+f.capacity+' / '+f.demand+'</strong></div></div><div class="forecast-breakdown"><span>Ingredients <b>'+cash(f.food)+'</b></span><span>Staff wages <b>'+cash(f.wages)+'</b></span><span>Rent <b>'+cash(f.rent)+'</b></span><span>Cash needed with reserve <b>'+cash(f.expenses+5)+'</b></span></div>'+(enough?(f.profit<0?'<p class="bad">Forecast shows a loss. Adjust prices, batches, or staffing before you open.</p>':''):'<p class="bad">You need '+cash(f.expenses+5-s.cash)+' more. Lower costs or earn more career wages.</p>');
  }
  function auditTemplate(){
    const p=s.pending,r=E.locations[p.location],step=E.audit[p.step];
    return '<section class="panel empire-audit" id="empireAudit"><div class="row empire-between"><div><span class="dot">DAY '+p.day+' · '+esc(r.name)+'</span><h2>End-of-shift business challenge</h2></div><span class="empire-badge">Calculation '+(p.step+1)+' / 4</span></div><div class="progress"><i style="width:'+(p.step/4*100)+'%"></i></div><div class="empire-surprise"><strong>⚡ '+esc(p.event)+'</strong><p>'+esc(p.eventDesc)+'</p></div><h3>Actual sales and inventory</h3><p class="sub">Use your real sales results below to complete the four calculations.</p><div class="receipt-wrap"><table class="empire-receipt"><thead><tr><th scope="col">Menu item</th><th scope="col">Prepared</th><th scope="col">Sold</th><th scope="col">Price each</th><th scope="col">Ingredient cost each</th></tr></thead><tbody>'+p.rows.map(x=>'<tr><th scope="row">'+esc(x.name)+'</th><td>'+x.qty+'</td><td>'+x.sold+'</td><td>'+cash(x.price)+'</td><td>'+cash(x.cost)+'</td></tr>').join('')+'</tbody></table></div><div class="forecast-breakdown"><span>Ingredient cost <b>'+cash(p.food)+'</b></span><span>Staff wages <b>'+cash(p.wages)+'</b></span><span>Rent <b>'+cash(p.rent)+'</b></span><span>Surprise fee <b>'+cash(p.extra)+'</b></span><span>Starting business cash <b>'+cash(p.startCash)+'</b></span></div>'+
    (p.step>0?'<div class="audit-checked">'+E.audit.slice(0,p.step).map(t=>'<div>✓ '+esc(t.label)+': <strong>'+cash(p[t.key])+'</strong></div>').join('')+'</div>':'')+
    '<form id="auditForm" class="empire-audit-form"><label for="auditAnswer">'+esc(step.label)+' ($)</label><p class="sub">'+esc(step.formula)+'</p><input id="auditAnswer" type="text" inputmode="'+(step.key==='profit'?'text':'numeric')+'" pattern="'+(step.key==='profit'?'-?[0-9]+':'[0-9]+')+'" required autocomplete="off" placeholder="Enter whole dollars"><div class="feedback bad" role="status" id="auditFeedback">'+esc(feedback)+'</div><button class="primary" type="submit">'+(p.step===3?'Close the books':'Check calculation')+' →</button></form></section>';
  }
  function trophyCase(){return '<section class="panel empire-badges"><h2>Expansion badges</h2><div class="empire-badge-grid">'+E.locations.map((l,i)=>'<div class="badge-tile '+(s.milestones[6+i]?'earned':'')+'"><span aria-hidden="true">'+(s.milestones[6+i]?'🏅':'🔒')+'</span><div><strong>'+esc(l.badge)+'</strong><small>'+ (s.milestones[6+i]?'★'.repeat(s.milestones[6+i])+'☆'.repeat(3-s.milestones[6+i]):'Earn a profitable shift')+'</small></div></div>').join('')+'</div><p class="sub">Earn three stars by turning a profit, getting all four calculations right on the first try, and selling at least 80% of what you prepared.</p></section>'}
  function render(){
    if(!ownerVisible||!s)return;
    $('empireView').innerHTML=ownerHeader()+'<div class="row empire-between locations-title"><h2>Your locations</h2><span class="sub">Open another after a profitable shift.</span></div><div class="empire-locations">'+locationCards()+'</div>'+
    (s.pending?auditTemplate():resultCard()+planTemplate())+trophyCase()+'<p class="foot">Virtual business simulation · Your data stays in this browser</p>';
    for(const b of $('empireView').querySelectorAll('.empire-shop-select'))b.onclick=()=>{if(s.pending)return;s.active=Number(b.dataset.shop);feedback='';save();render();$('empireView').querySelector('.empire-current')?.scrollIntoView({behavior:'smooth',block:'start'})};
    for(const b of $('empireView').querySelectorAll('.empire-shop-open'))b.onclick=()=>{const i=Number(b.dataset.shop);if(!E.openStatus(s,i).ok)return;if(!confirm('Open '+E.locations[i].name+' for '+cash(E.locations[i].opening)+' in virtual business cash?'))return;const r=E.open(s,i);if(r.ok){feedback='';save();promo();render()}};
    if(s.pending){
      $('auditForm').onsubmit=e=>{e.preventDefault();const raw=$('auditAnswer').value.trim();if(!/^-?\d+$/.test(raw))return;const r=E.answer(s,Number(raw));save();if(!r.ok){feedback=r.reason;$('auditFeedback').textContent=feedback;return}
        feedback='';if(r.done){E.credit(s,career().cash);save();award(r.award);if(!r.award)promo();render();$('empireView').querySelector('.empire-result')?.scrollIntoView({behavior:'smooth',block:'start'})}else{render();$('auditAnswer')?.focus({preventScroll:true})}};
      return;
    }
    for(const input of $('empireView').querySelectorAll('[data-menu-name],[data-menu-price],[data-menu-qty]'))input.addEventListener('input',()=>{feedback='';$('empireFeedback').textContent='';updatePlan()});
    for(const sel of $('empireView').querySelectorAll('[data-recipe]'))sel.onchange=()=>{const i=Number(sel.dataset.recipe),r=Number(sel.value);if(!E.recipes[r])return;const previous=readMenu();if(previous)s.menu=previous;const rec=E.recipes[r];s.menu[i]={recipe:r,name:rec.name,price:rec.price,qty:s.menu[i].qty};feedback='';save();render()};
    for(const b of $('empireView').querySelectorAll('[data-staff]'))b.onclick=()=>{const m=readMenu();if(m)s.menu=m;if(E.toggleStaff(s,Number(b.dataset.staff))){feedback='';save();render()}};
    $('runShift').onclick=()=>{const menu=readMenu();if(!menu)return;s.menu=menu;const r=E.start(s);if(!r.ok){feedback=r.reason;$('empireFeedback').textContent=feedback;return}feedback='';save();render();$('empireAudit')?.scrollIntoView({behavior:'smooth',block:'start'})};
    updatePlan();
  }
  updateGate();if(read(VIEW)==='empire'&&unlocked())switchMode(true,false);
})();
