/* Skilltree Adventure Hub — ten interactive systems */
const stProjectCatalog=[
 {id:'math-engine',emoji:'🧮',title:'Build a calculator',desc:'Turn arithmetic rules into a working calculator design.',xp:90,steps:['Choose two example inputs and write the operation.','Use the Creator Workshop to verify your calculation.','Check the result using a second method.']},
 {id:'pattern-lab',emoji:'🌀',title:'Discover a number pattern',desc:'Investigate a sequence and explain the rule behind it.',xp:80,steps:['Generate a sequence in the Workshop.','Identify the rule connecting consecutive terms.','Predict and verify the next three terms.']},
 {id:'route-planner',emoji:'🗺️',title:'Design an efficient route',desc:'Use graph thinking to plan a short delivery route.',xp:110,steps:['Choose four locations for a route.','Draw the connections and estimate each distance.','Compare two routes and justify the shorter one.']}
];
const stCompanions=[
 {id:'jak',name:'Jak',type:'robot',blurb:'Curious, analytical and always ready to help.',cost:0},
 {id:'scilly',name:'Scilly',type:'girl',blurb:'A fearless explorer who loves new ideas.',cost:35},
 {id:'lumi',name:'Lumi',type:'lumi',blurb:'A little star who keeps your memory bright.',cost:45},
 {id:'milo',name:'Milo',type:'milo',blurb:'A cheerful fox who believes in clever detours.',cost:40}
];
const stObservatory=[
 {emoji:'♾️',title:'Infinity comes in different sizes',desc:'The whole numbers and the real numbers are both infinite, but they are not the same size. Cantor showed that the real numbers cannot be listed one by one.'},
 {emoji:'🧩',title:'Prime numbers are the atoms of arithmetic',desc:'Every integer greater than 1 has a unique prime factorisation. That makes primes the building blocks of whole-number multiplication.'},
 {emoji:'🌻',title:'The golden ratio appears in geometry',desc:'The golden ratio is (1 + √5) / 2, approximately 1.618. It is connected to pentagons, Fibonacci ratios and many geometric constructions.'},
 {emoji:'⚙️',title:'Algorithms trade time for space',desc:'A faster algorithm may use more memory. Computer scientists compare time and space complexity to understand those trade-offs.'},
 {emoji:'🔁',title:'Recursion is a problem-solving mirror',desc:'A recursive function solves a problem by calling itself on a smaller version. It needs a base case so the calls eventually stop.'},
 {emoji:'🌐',title:'Graphs describe relationships',desc:'A graph is made of vertices and edges. It can model roads, friendships, computer networks, dependencies and many other connected systems.'}
];
function initAdventureState(){
 const day=new Date().toISOString().slice(0,10);
 if(!state.dailyQuest||state.dailyQuest.day!==day)state.dailyQuest={day,lessons:0,correct:0,xp:0,claimed:[]};
 if(!Array.isArray(state.dailyQuest.claimed))state.dailyQuest.claimed=[];
 if(!state.projectProgress||typeof state.projectProgress!=='object')state.projectProgress={};
 if(!Array.isArray(state.projectsCompleted))state.projectsCompleted=[];
 if(!Array.isArray(state.companionsOwned))state.companionsOwned=['jak'];
 if(!state.companionsOwned.includes('jak'))state.companionsOwned.unshift('jak');
 if(!state.activeCompanion)state.activeCompanion='jak';
 if(!Number.isFinite(state.bestTower))state.bestTower=0;
 if(!Number.isFinite(state.bossWins))state.bossWins=0;
 if(!Array.isArray(state.duelHistory))state.duelHistory=[];
 if(!Number.isFinite(state.workshopSlope))state.workshopSlope=1;
 if(!Number.isFinite(state.workshopIntercept))state.workshopIntercept=0;
}
function stQuestDay(){return new Date().toISOString().slice(0,10)}
function stEnsureDaily(){
 if(!state.dailyQuest||state.dailyQuest.day!==stQuestDay())state.dailyQuest={day:stQuestDay(),lessons:0,correct:0,xp:0,claimed:[]};
 if(!Array.isArray(state.dailyQuest.claimed))state.dailyQuest.claimed=[];
}
function recordDailyQuest(type,amount){
 stEnsureDaily();
 if(['lessons','correct','xp'].includes(type))state.dailyQuest[type]=Math.max(0,(Number(state.dailyQuest[type])||0)+(Number(amount)||0));
}
function stEsc(value){
 return String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
}
function stTrack(){return ['core','olympiad','coding','python','javascript','c','mixed'].includes(track)?track:'core'}
function stQuestionPool(t,onlyUnit){
 const data=curriculumUnits(t),pool=[];
 let from=0,to=data.length;
 if(Number.isInteger(onlyUnit)){from=Math.max(0,Math.min(data.length-1,onlyUnit));to=from+1}
 for(let u=from;u<to;u++){
  for(let l=0;l<Math.min(unitNodeCount(t,u),5);l++){
   try{lessonItems(t,u,l).forEach(q=>{if(Array.isArray(q)&&q.length>=4&&Array.isArray(q[1]))pool.push(q)})}catch(e){}
  }
 }
 return pool;
}
function stDailyTasks(){
 stEnsureDaily();
 return [
  {id:'lessons',icon:'📚',name:tr('Complete a lesson','Selesaikan satu pelajaran'),desc:tr('Finish any lesson today.','Selesaikan pelajaran apa pun hari ini.'),value:state.dailyQuest.lessons,target:1},
  {id:'correct',icon:'🎯',name:tr('Get 10 answers correct','Jawab 10 soal dengan benar'),desc:tr('Build up your correct-answer count.','Kumpulkan jumlah jawaban benar.'),value:state.dailyQuest.correct,target:10},
  {id:'xp',icon:'⚡',name:tr('Earn 50 XP','Dapatkan 50 XP'),desc:tr('Learn, practise or complete a challenge.','Belajar, berlatih, atau selesaikan tantangan.'),value:state.dailyQuest.xp,target:50}
 ];
}
function claimDailyQuest(index){
 const q=stDailyTasks()[index];if(!q)return;
 if(q.value<q.target){toast(tr('Quest not completed yet.','Misi belum selesai.'));return}
 if(state.dailyQuest.claimed.includes(q.id)){toast(tr('Reward already claimed.','Hadiah sudah diklaim.'));return}
 state.dailyQuest.claimed.push(q.id);state.xp+=20;state.gems+=3;recordDailyQuest('xp',20);save();playSound('chest');adventure();
 toast(tr('Daily reward claimed: +20 XP and +3 gems!','Hadiah harian diklaim: +20 XP dan +3 permata!'));
}
let adventureRun=null;
function startBossBattle(){
 const t=stTrack(),units=curriculumUnits(t),active=Math.max(0,Math.min(units.length-1,activeUnitIndex(t,units)));
 let pool=stQuestionPool(t,active);if(pool.length<12)pool=stQuestionPool(t);
 if(!pool.length){toast(tr('Question bank unavailable.','Bank soal tidak tersedia.'));return}
 adventureRun={mode:'boss',track:t,title:tr('Chapter guardian','Penjaga bab'),items:shuffle(pool).slice(0,12),index:0,score:0,answered:false};
 stRenderChallenge();
}
function startEndlessTower(){
 const pool=stQuestionPool(stTrack());
 if(pool.length<4){toast(tr('Question bank unavailable.','Bank soal tidak tersedia.'));return}
 adventureRun={mode:'tower',track:stTrack(),title:tr('Endless tower','Menara tanpa akhir'),items:shuffle(pool),index:0,score:0,answered:false};
 stRenderChallenge();
}
function startLocalDuel(){
 const a=($('#duelName1')?.value||'Player 1').trim().slice(0,18)||'Player 1';
 const b=($('#duelName2')?.value||'Player 2').trim().slice(0,18)||'Player 2';
 const pool=stQuestionPool(stTrack());
 if(pool.length<10){toast(tr('Question bank unavailable.','Bank soal tidak tersedia.'));return}
 adventureRun={mode:'duel',track:stTrack(),title:tr('Local knowledge duel','Duel pengetahuan lokal'),items:shuffle(pool).slice(0,10),index:0,scores:[0,0],names:[a,b],score:0,answered:false};
 stRenderChallenge();
}
function stRenderChallenge(){
 const run=adventureRun;if(!run)return;
 if(run.mode==='tower'&&run.index>=run.items.length)run.items=run.items.concat(shuffle(stQuestionPool(run.track)));
 if(run.mode!=='tower'&&run.index>=run.items.length){stFinishChallenge();return}
 const item=run.items[run.index],total=run.mode==='tower'?tr('Endless','Tanpa akhir'):run.items.length;
 const who=run.mode==='duel'?'<div class="adventure-turn">'+tr('CURRENT TURN','GILIRAN')+' · '+stEsc(run.names[run.index%2])+'</div>':'';
 const progress=run.mode==='tower'?Math.min(100,((run.index+1)/10)*100):(run.index/run.items.length)*100;
 const scoreText=run.mode==='duel'?run.scores[0]+' — '+run.scores[1]:run.score;
 shell('<section class="adventure-quiz"><div class="adventure-quiz-top"><button class="tab" onclick="adventureRun=null;go(\'adventure\')">← '+tr('Adventure hub','Pusat petualangan')+'</button><span class="adventure-quiz-score">'+tr('CORRECT','BENAR')+' · '+scoreText+'</span></div><div class="eyebrow">'+run.title.toUpperCase()+'</div><h1>'+tr('Question','Soal')+' '+(run.index+1)+' '+(run.mode==='tower'?'· '+tr('Floor','Lantai'):tr('of','dari')+' '+total)+'</h1>'+who+'<div class="progress"><span style="width:'+progress+'%"></span></div><article class="adventure-question-card"><div class="adventure-question-meta">'+tr('THINK IT THROUGH','PIKIRKAN DENGAN TELITI')+' · '+(run.index+1)+'</div><h2>'+translateLearningText(item[0])+'</h2><div class="answers">'+item[1].map((v,i)=>'<button class="answer" data-adventure-answer="'+i+'" onclick="answerAdventure('+i+')">'+String.fromCharCode(65+i)+'. &nbsp;'+translateLearningText(v)+'</button>').join('')+'</div><div id="adventureFeedback" class="adventure-feedback">'+tr('Choose your answer to continue.','Pilih jawabanmu untuk melanjutkan.')+'</div><button id="adventureNext" class="btn hidden" onclick="advanceAdventure()">'+tr('Continue','Lanjut')+' →</button></article></section>');
}
function answerAdventure(choice){
 const run=adventureRun;if(!run||run.answered)return;
 const item=run.items[run.index],correct=choice===item[2];run.answered=true;
 if(correct){run.score++;recordDailyQuest('correct',1);playSound('correct')}else playSound('wrong');
 if(run.mode==='duel'&&correct)run.scores[run.index%2]++;
 document.querySelectorAll('[data-adventure-answer]').forEach((button,i)=>{
  button.disabled=true;if(i===item[2])button.classList.add('correct');if(i===choice&&!correct)button.classList.add('wrong');
 });
 const feedback=$('#adventureFeedback');
 if(feedback)feedback.innerHTML=(correct?'<b class="good-text">✓ '+tr('Correct!','Benar!')+'</b> ':'<b class="bad-text">✕ '+tr('Not quite.','Belum tepat.')+'</b> ')+translateLearningText(item[3]);
 const next=$('#adventureNext');
 if(next){next.classList.remove('hidden');next.textContent=run.mode==='tower'&&!correct?tr('End tower run','Akhiri perjalanan'):run.index===run.items.length-1?tr('See results','Lihat hasil'):tr('Continue','Lanjut')+' →'}
}
function advanceAdventure(){
 const run=adventureRun;if(!run||!run.answered)return;
 if(run.mode==='tower'&&run.score!==run.index+1){stFinishChallenge();return}
 run.index++;run.answered=false;
 if(run.mode==='tower'&&run.index>=run.items.length)run.items=run.items.concat(shuffle(stQuestionPool(run.track)));
 if(run.mode==='tower'&&run.items.length-run.index<3)run.items=run.items.concat(shuffle(stQuestionPool(run.track)));
 stRenderChallenge();
}
function stFinishChallenge(){
 const run=adventureRun;if(!run)return;
 let heading='',detail='',earned=0,gems=0;
 if(run.mode==='boss'){
  const passed=run.score>=9;
  heading=passed?tr('Guardian defeated!','Penjaga dikalahkan!'):tr('The guardian stands firm','Penjaga masih bertahan');
  detail=tr('You answered ','Kamu menjawab ')+run.score+' / '+run.items.length+tr(' correctly.',' dengan benar.');
  if(passed){state.bossWins++;earned=100;gems=10;playSound('complete')}
 }else if(run.mode==='tower'){
  state.bestTower=Math.max(state.bestTower,run.score);
  heading=tr('Tower run complete','Perjalanan menara selesai');
  detail=tr('You reached floor ','Kamu mencapai lantai ')+run.score+'. '+tr('Your best is ','Rekor terbaikmu ')+state.bestTower+'.';
  earned=Math.min(120,run.score*4);gems=Math.floor(run.score/5);
 }else{
  const a=run.scores[0],b=run.scores[1];
  heading=a===b?tr('A perfect tie!','Hasil imbang!'):stEsc(run.names[a>b?0:1])+' '+tr('wins the duel!','memenangkan duel!');
  detail=stEsc(run.names[0])+' '+a+' — '+b+' '+stEsc(run.names[1]);
  state.duelHistory.unshift({names:run.names.slice(),scores:run.scores.slice(),date:stQuestDay()});state.duelHistory=state.duelHistory.slice(0,8);
  earned=a===b?10:20;gems=a===b?1:3;
 }
 if(earned){state.xp+=earned;recordDailyQuest('xp',earned)}if(gems)state.gems+=gems;
 save();playSound('chest');
 shell('<section class="adventure-result"><div class="big-cup">'+(run.mode==='boss'?'👑':run.mode==='tower'?'🗼':'🏆')+'</div><div class="eyebrow">'+run.title.toUpperCase()+'</div><h1>'+heading+'</h1><p>'+detail+'</p><div class="adventure-result-reward">+'+earned+' XP · +'+gems+' 💎</div><div class="actions"><button class="btn" onclick="adventureRun=null;go(\'adventure\')">'+tr('Back to Adventure','Kembali ke Petualangan')+'</button><button class="btn alt" onclick="'+(run.mode==='boss'?'startBossBattle()':run.mode==='tower'?'startEndlessTower()':'go(\'adventure\')')+'">'+(run.mode==='duel'?tr('Back to hub','Kembali ke pusat'):tr('Play again','Main lagi'))+'</button></div></section>');
 adventureRun=null;
}
function stDueMemoryCount(){return(state.mistakes||[]).filter(m=>!m.dueAt||m.dueAt<=Date.now()).length}
function openMemoryPalace(){
 const list=(state.mistakes||[]).slice().sort((a,b)=>(a.dueAt||0)-(b.dueAt||0)).slice(0,8);
 const rows=list.map(m=>{
  const data=curriculumUnits(m.track),title=data[m.unit]?.title||m.track;
  const due=m.dueAt&&m.dueAt>Date.now()?tr('Due ','Jadwal ')+new Date(m.dueAt).toLocaleString():tr('Ready to review','Siap diulas');
  return '<div class="memory-item"><span>🧠</span><div><b>'+stEsc(title)+'</b><small>'+tr('Unit ','Unit ')+(m.unit+1)+' · '+tr('Lesson ','Pelajaran ')+(m.lesson+1)+' · '+due+'</small></div></div>';
 }).join('');
 shell('<div class="eyebrow">THE MEMORY PALACE</div><h1>'+tr('Your memory palace','Istana memorimu')+'</h1><p class="muted">'+tr('Missed questions return on a spaced schedule. Clear them to keep your memory garden healthy.','Soal yang terlewat akan kembali dengan jadwal berjarak. Jawab dengan benar untuk menjaga ingatanmu.')+'</p><div class="adventure-stat-row"><div><b>'+state.mistakes.length+'</b><small>'+tr('OPEN MEMORY CARDS','KARTU MEMORI TERBUKA')+'</small></div><div><b>'+stDueMemoryCount()+'</b><small>'+tr('READY NOW','SIAP SEKARANG')+'</small></div><div><b>'+state.done.length+'</b><small>'+tr('LESSONS LEARNED','PELAJARAN')+'</small></div></div><div class="card">'+(rows||'<p>'+tr('Your memory palace is clear. Complete a few lessons and missed questions will appear here.','Istana memorimu kosong. Selesaikan beberapa pelajaran dan soal yang terlewat akan muncul di sini.')+'</p>')+'</div><div class="actions"><button class="btn" onclick="startSmartReview()">'+tr('Review due questions','Ulas soal yang siap')+' →</button><button class="btn alt" onclick="go(\'adventure\')">'+tr('Back','Kembali')+'</button></div>');
}
function stToggleProjectStep(id,index){
 if(state.projectsCompleted.includes(id))return;
 const steps=state.projectProgress[id]||(state.projectProgress[id]=[]);
 steps[index]=!steps[index];save();adventure();playSound('click');
}
function stCompleteProject(id){
 const project=stProjectCatalog.find(p=>p.id===id);if(!project||state.projectsCompleted.includes(id))return;
 const steps=state.projectProgress[id]||[];
 if(project.steps.some((_,i)=>!steps[i])){toast(tr('Complete every project step first.','Selesaikan semua langkah proyek terlebih dahulu.'));return}
 state.projectsCompleted.push(id);state.xp+=project.xp;state.gems+=5;recordDailyQuest('xp',project.xp);save();playSound('complete');adventure();
 toast(tr('Project completed! Rewards added.','Proyek selesai! Hadiah ditambahkan.'));
}
function stCompanionAction(id){
 const pet=stCompanions.find(p=>p.id===id);if(!pet)return;
 if(state.companionsOwned.includes(id)){state.activeCompanion=id;save();adventure();toast(tr('Companion equipped!','Teman dipilih!'));return}
 if(state.gems<pet.cost){toast(tr('Not enough gems yet.','Permatamu belum cukup.'));return}
 state.gems-=pet.cost;state.companionsOwned.push(id);state.activeCompanion=id;save();playSound('unlock');adventure();toast(tr('New companion unlocked!','Teman baru terbuka!'));
}
function stOpenAtlasTrack(t){subject=t==='coding'?'coding':'math';track=t==='math'?'core':t;go('learn')}
function stDrawWorkshopGraph(){
 const canvas=$('#workshopGraph');if(!canvas)return;
 const ratio=window.devicePixelRatio||1,w=Math.max(300,canvas.clientWidth||500),h=220;
 canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
 const ctx=canvas.getContext('2d');ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);
 const cx=w/2,cy=h/2,scale=Math.min(w/11,h/11);
 ctx.strokeStyle='#ffffff1c';ctx.lineWidth=1;
 for(let i=-5;i<=5;i++){const x=cx+i*scale,y=cy+i*scale;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke()}
 ctx.strokeStyle='#a6c8ae';ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(0,cy);ctx.lineTo(w,cy);ctx.moveTo(cx,0);ctx.lineTo(cx,h);ctx.stroke();
 const slope=Number($('#workshopSlope')?.value||1),intercept=Number($('#workshopIntercept')?.value||0);
 ctx.strokeStyle='#54d989';ctx.lineWidth=3.3;ctx.shadowColor='#54d98988';ctx.shadowBlur=9;ctx.beginPath();
 for(let px=0;px<=w;px++){const x=(px-cx)/scale,y=slope*x+intercept,py=cy-y*scale;if(px===0)ctx.moveTo(px,py);else ctx.lineTo(px,py)}
 ctx.stroke();ctx.shadowBlur=0;ctx.fillStyle='#e8f8ec';ctx.font='11px system-ui';ctx.fillText('y = '+slope+'x '+(intercept<0?'− ':'+ ')+Math.abs(intercept),12,18);
}
function stUpdateWorkshopGraph(){
 const a=$('#workshopSlope'),b=$('#workshopIntercept');
 if(a)state.workshopSlope=Number(a.value);if(b)state.workshopIntercept=Number(b.value);
 stDrawWorkshopGraph();
 const label=$('#workshopEquation');if(label)label.textContent='y = '+state.workshopSlope+'x '+(state.workshopIntercept<0?'− ':'+ ')+Math.abs(state.workshopIntercept);
 const av=$('#workshopSlopeValue'),bv=$('#workshopInterceptValue');
 if(av)av.textContent=state.workshopSlope;if(bv)bv.textContent=state.workshopIntercept;save();
}
function stGenerateWorkshopPattern(){
 const mode=$('#workshopPattern')?.value||'fibonacci',out=$('#workshopPatternOutput');if(!out)return;
 let arr=[];
 if(mode==='fibonacci'){arr=[0,1];while(arr.length<10)arr.push(arr[arr.length-1]+arr[arr.length-2])}
 if(mode==='squares')arr=Array.from({length:10},(_,i)=>(i+1)*(i+1));
 if(mode==='triangular')arr=Array.from({length:10},(_,i)=>(i+1)*(i+2)/2);
 if(mode==='powers')arr=Array.from({length:10},(_,i)=>Math.pow(2,i));
 out.textContent=arr.join(' · ');
}
function stWorkshopRunSort(){
 const input=$('#workshopSortInput'),out=$('#workshopSortOutput');if(!input||!out)return;
 const nums=input.value.split(',').map(x=>Number(x.trim()));
 if(nums.length<2||nums.length>12||nums.some(x=>!Number.isFinite(x)||x<0||x>999)){out.textContent=tr('Enter 2–12 numbers between 0 and 999.','Masukkan 2–12 angka antara 0 dan 999.');return}
 const a=nums.slice(),steps=[];
 for(let i=0;i<a.length;i++){for(let j=0;j<a.length-i-1;j++)if(a[j]>a[j+1])[a[j],a[j+1]]=[a[j+1],a[j]];steps.push(a.join('  ·  '))}
 out.innerHTML='<b>'+tr('Bubble sort passes','Putaran bubble sort')+'</b>'+steps.map((v,i)=>'<div class="sort-pass"><small>'+tr('Pass ','Putaran ')+(i+1)+'</small>'+v+'</div>').join('')+'<strong>'+tr('Sorted result: ','Hasil urut: ')+a.join(', ')+'</strong>';
}
function adventure(){
 if(typeof initAdventureState==='function')initAdventureState();
 stEnsureDaily();
 const quests=stDailyTasks();
 const questHtml=quests.map((q,i)=>{
  const done=q.value>=q.target,claimed=state.dailyQuest.claimed.includes(q.id),pct=Math.min(100,Math.round(q.value/q.target*100));
  return '<article class="quest-card '+(done?'quest-done':'')+'"><div class="quest-icon">'+q.icon+'</div><div class="quest-copy"><b>'+q.name+'</b><small>'+q.desc+'</small><div class="progress"><span style="width:'+pct+'%"></span></div><small>'+Math.min(q.value,q.target)+' / '+q.target+'</small></div><button class="btn '+(claimed?'alt':'')+'" '+(!done||claimed?'disabled':'')+' onclick="claimDailyQuest('+i+')">'+(claimed?tr('Claimed','Diklaim'):tr('Claim','Klaim'))+'</button></article>';
 }).join('');
 const projects=stProjectCatalog.map(p=>{
  const done=state.projectsCompleted.includes(p.id),steps=state.projectProgress[p.id]||[],count=p.steps.filter((_,i)=>steps[i]).length;
  return '<article class="project-card"><div class="project-card-top"><span>'+p.emoji+'</span><small>+'+p.xp+' XP</small></div><h3>'+tr(p.title,p.title)+'</h3><p>'+tr(p.desc,p.desc)+'</p><div class="project-steps">'+p.steps.map((step,i)=>'<button class="project-step '+(steps[i]?'checked':'')+'" '+(done?'disabled':'')+' onclick="stToggleProjectStep(\''+p.id+'\','+i+')"><span>'+(steps[i]?'✓':'○')+'</span>'+tr(step,step)+'</button>').join('')+'</div><div class="project-progress-label">'+count+' / '+p.steps.length+' '+tr('steps','langkah')+'</div><button class="btn '+(done?'alt':'')+'" '+(done||count<p.steps.length?'disabled':'')+' onclick="stCompleteProject(\''+p.id+'\')">'+(done?tr('Completed','Selesai'):tr('Complete project','Selesaikan proyek'))+'</button></article>';
 }).join('');
 const pets=stCompanions.map(p=>{
  const owned=state.companionsOwned.includes(p.id),active=state.activeCompanion===p.id;
  return '<article class="pet-card '+(active?'pet-active':'')+'"><div class="pet-art">'+mascotMarkup(p.type)+'</div><h3>'+p.name+'</h3><p>'+tr(p.blurb,p.blurb)+'</p><button class="btn '+(owned?'alt':'')+'" onclick="stCompanionAction(\''+p.id+'\')">'+(active?tr('Equipped','Dipakai'):owned?tr('Equip','Pilih'):('💎 '+p.cost))+'</button></article>';
 }).join('');
 const observatory=stObservatory.map(f=>'<details class="observatory-fact"><summary><span>'+f.emoji+'</span><b>'+tr(f.title,f.title)+'</b><i>+</i></summary><p>'+tr(f.desc,f.desc)+'</p></details>').join('');
 const atlasNodes=[
  {emoji:'∑',name:'Number sense',desc:'Numbers → algebra → functions',track:'math'},
  {emoji:'📐',name:'Geometry',desc:'Shapes → coordinates → vectors',track:'math'},
  {emoji:'⌘',name:'Programming',desc:'Variables → conditions → algorithms',track:'coding'},
  {emoji:'🌐',name:'Computer science',desc:'Algorithms → data structures → networks',track:'coding'},
  {emoji:'🚀',name:'Applied ideas',desc:'Functions → calculus → physics models',track:'math'}
 ];
 const atlas=atlasNodes.map(n=>'<button class="atlas-node" onclick="stOpenAtlasTrack(\''+n.track+'\')"><span>'+n.emoji+'</span><b>'+n.name+'</b><small>'+n.desc+'</small></button>').join('');
 shell('<div class="adventure-page">'+
 '<header class="adventure-hero"><div><div class="eyebrow">'+tr('THE WORLD BEYOND THE PATH','DUNIA DI LUAR JALUR BELAJAR')+'</div><h1>'+tr('Adventure hub','Pusat petualangan')+'</h1><p>'+tr('Boss battles, daily quests, projects and experiments. Your skills unlock more than stars.','Pertarungan bos, misi harian, proyek, dan eksperimen. Kemampuanmu membuka lebih dari sekadar bintang.')+'</p><div class="adventure-hero-stats"><span>⚡ '+state.xp+' XP</span><span>👑 '+state.bossWins+' '+tr('bosses defeated','bos dikalahkan')+'</span><span>🗼 '+tr('Tower best','Rekor menara')+' '+state.bestTower+'</span></div></div><div class="adventure-hero-mascot">'+mascotMarkup(state.activeCompanion==='scilly'?'girl':state.activeCompanion==='lumi'?'lumi':state.activeCompanion==='milo'?'milo':'robot')+'</div></header>'+
 '<section class="adventure-section"><div class="adventure-section-head"><div><div class="eyebrow">DAILY QUESTS</div><h2>'+tr('Today’s objectives','Target hari ini')+'</h2></div><span class="section-chip">🔄 '+tr('Refresh daily','Diperbarui harian')+'</span></div><div class="quest-grid">'+questHtml+'</div></section>'+
 '<section class="adventure-section"><div class="adventure-section-head"><div><div class="eyebrow">CHALLENGE ARENA</div><h2>'+tr('Test your knowledge','Uji pengetahuanmu')+'</h2></div></div><div class="arena-grid"><article class="arena-card boss-card"><div class="arena-symbol">👑</div><div class="eyebrow">'+tr('CHAPTER GUARDIAN','PENJAGA BAB')+'</div><h3>'+tr('Knowledge boss','Bos pengetahuan')+'</h3><p>'+tr('A 12-question boss battle built from your current chapter. Score at least 9 to win.','Pertarungan 12 soal dari bab saat ini. Jawab minimal 9 dengan benar untuk menang.')+'</p><button class="btn" onclick="startBossBattle()">'+tr('Challenge the guardian','Tantang penjaga')+' →</button></article><article class="arena-card tower-card"><div class="arena-symbol">🗼</div><div class="eyebrow">'+tr('ENDLESS MODE','MODE TANPA AKHIR')+'</div><h3>'+tr('Endless tower','Menara tanpa akhir')+'</h3><p>'+tr('One question per floor. Keep going until you miss one. Beat your personal record.','Satu soal setiap lantai. Teruskan sampai salah. Pecahkan rekor pribadimu.')+'</p><div class="tower-record">'+tr('PERSONAL BEST','REKOR TERBAIK')+' <b>'+state.bestTower+'</b></div><button class="btn" onclick="startEndlessTower()">'+tr('Enter the tower','Masuk menara')+' →</button></article></div></section>'+
 '<section class="adventure-section"><div class="adventure-section-head"><div><div class="eyebrow">MEMORY PALACE</div><h2>'+tr('Keep old knowledge alive','Jaga pengetahuan tetap hidup')+'</h2></div><span class="section-chip">🧠 '+stDueMemoryCount()+' '+tr('due cards','kartu siap')+'</span></div><div class="memory-banner"><div class="memory-banner-icon">🧠</div><div><h3>'+tr('A spaced-review garden','Taman ulasan berkala')+'</h3><p>'+tr('Questions you miss return after increasing intervals. Correct answers clear them from your review queue.','Soal yang salah akan kembali dengan jeda yang makin panjang. Jawaban benar menghapusnya dari antrean ulasan.')+'</p><small>'+state.mistakes.length+' '+tr('open memory cards','kartu memori terbuka')+'</small></div><button class="btn" onclick="openMemoryPalace()">'+tr('Open memory palace','Buka istana memori')+' →</button></div></section>'+
 '<section class="adventure-section"><div class="adventure-section-head"><div><div class="eyebrow">SKILLTREE PROJECTS</div><h2>'+tr('Build something real','Buat sesuatu yang nyata')+'</h2></div></div><div class="project-grid">'+projects+'</div></section>'+
 '<section class="adventure-section"><div class="adventure-section-head"><div><div class="eyebrow">THE OBSERVATORY</div><h2>'+tr('Small discoveries, big ideas','Penemuan kecil, ide besar')+'</h2></div></div><div class="observatory-grid">'+observatory+'</div></section>'+
 '<section class="adventure-section"><div class="adventure-section-head"><div><div class="eyebrow">COMPANION COLLECTION</div><h2>'+tr('Choose your travel companion','Pilih teman perjalananmu')+'</h2></div><span class="section-chip">💎 '+state.gems+' '+tr('gems','permata')+'</span></div><div class="pet-grid">'+pets+'</div></section>'+
 '<section class="adventure-section"><div class="adventure-section-head"><div><div class="eyebrow">KNOWLEDGE ATLAS</div><h2>'+tr('See how ideas connect','Lihat hubungan antaride')+'</h2></div></div><div class="atlas-map"><div class="atlas-route"><span>'+tr('FOUNDATIONS','DASAR')+'</span><b>→</b><span>'+tr('CONNECTIONS','KETERKAITAN')+'</span><b>→</b><span>'+tr('APPLICATIONS','PENERAPAN')+'</span></div><div class="atlas-grid">'+atlas+'</div></div></section>'+
 '<section class="adventure-section"><div class="adventure-section-head"><div><div class="eyebrow">LOCAL MULTIPLAYER</div><h2>'+tr('Challenge a friend','Tantang teman')+'</h2></div></div><div class="duel-card"><div class="duel-inputs"><label>'+tr('Player one','Pemain satu')+'<input id="duelName1" maxlength="18" value="Player 1"></label><label>'+tr('Player two','Pemain dua')+'<input id="duelName2" maxlength="18" value="Player 2"></label></div><p>'+tr('Pass the device after each turn. Ten questions, five each. This is local pass-and-play; online matchmaking needs a server.','Berikan perangkat setelah setiap giliran. Sepuluh soal, lima untuk tiap pemain. Ini dimainkan di satu perangkat; pertandingan online membutuhkan server.')+'</p><button class="btn" onclick="startLocalDuel()">'+tr('Start local duel','Mulai duel lokal')+' →</button>'+(state.duelHistory.length?'<div class="duel-history"><b>'+tr('Recent duels','Duel terbaru')+'</b>'+state.duelHistory.slice(0,3).map(d=>'<small>'+stEsc(d.names[0])+' '+d.scores[0]+' — '+d.scores[1]+' '+stEsc(d.names[1])+' · '+d.date+'</small>').join('')+'</div>':'')+'</div></section>'+
 '<section class="adventure-section workshop-section"><div class="adventure-section-head"><div><div class="eyebrow">CREATOR WORKSHOP</div><h2>'+tr('Experiment and create','Bereksperimen dan berkarya')+'</h2></div></div><div class="workshop-grid"><article class="workshop-card"><div class="eyebrow">'+tr('GRAPH EXPLORER','PENJELAJAH GRAFIK')+'</div><h3>'+tr('Explore a straight line','Jelajahi garis lurus')+'</h3><p>'+tr('Change slope and intercept. Watch the graph respond.','Ubah gradien dan titik potong. Lihat perubahan grafik.')+'</p><canvas id="workshopGraph" width="600" height="220" aria-label="Interactive graph of y equals mx plus b"></canvas><div class="workshop-slider"><label>'+tr('Slope (m)','Gradien (m)')+' <b id="workshopSlopeValue">'+state.workshopSlope+'</b><input id="workshopSlope" type="range" min="-3" max="3" step=".25" value="'+state.workshopSlope+'" oninput="stUpdateWorkshopGraph()"></label><label>'+tr('Intercept (b)','Titik potong (b)')+' <b id="workshopInterceptValue">'+state.workshopIntercept+'</b><input id="workshopIntercept" type="range" min="-5" max="5" step=".5" value="'+state.workshopIntercept+'" oninput="stUpdateWorkshopGraph()"></label></div><b id="workshopEquation">y = '+state.workshopSlope+'x + '+state.workshopIntercept+'</b></article><article class="workshop-card"><div class="eyebrow">'+tr('PATTERN GENERATOR','PEMBUAT POLA')+'</div><h3>'+tr('Find the next number','Temukan angka berikutnya')+'</h3><select id="workshopPattern" onchange="stGenerateWorkshopPattern()"><option value="fibonacci">Fibonacci</option><option value="squares">Square numbers</option><option value="triangular">Triangular numbers</option><option value="powers">Powers of two</option></select><div id="workshopPatternOutput" class="pattern-output"></div><div class="eyebrow">'+tr('SORTING LAB','LAB PENGURUTAN')+'</div><h3>'+tr('Watch an algorithm work','Lihat algoritma bekerja')+'</h3><input id="workshopSortInput" value="8, 3, 6, 1, 9, 2" aria-label="Numbers to sort"><button class="btn" onclick="stWorkshopRunSort()">'+tr('Run bubble sort','Jalankan bubble sort')+'</button><div id="workshopSortOutput" class="sort-output">'+tr('The passes will appear here.','Tahapan akan muncul di sini.')+'</div></article></div></section>'+
 '<div class="adventure-footer"><button class="btn alt" onclick="go(\'learn\')">'+tr('Back to learning path','Kembali ke jalur belajar')+'</button><button class="btn alt" onclick="go(\'league\')">'+tr('League information','Informasi liga')+'</button></div>'+
 '</div>');
 requestAnimationFrame(()=>{stDrawWorkshopGraph();stGenerateWorkshopPattern();});
}
