"use strict";
const seatButtons = SEAT_X.map((x,i)=>{
  const button=document.createElement("button");
  button.className="scene-target seat-target";
  button.style.left=(x/W*100)+"%";
  button.setAttribute("aria-label",(i+1)+"번 자리 닦기");
  const label=document.createElement("span");
  button.append(label);
  button.addEventListener("click",()=>queueWipe(i));
  $("seats").append(button);
  return button;
});
const panelButtons=[...document.querySelectorAll("[data-panel]")];
const quickSeats = SEAT_X.map((x,i)=>{
  const button = document.createElement("button");
  button.type="button";
  button.textContent=(i+1)+"번";
  button.setAttribute("aria-label",(i+1)+"번 자리 닦기 바로가기");
  button.addEventListener("click",()=>queueWipe(i));
  $("seat-keys").append(button);
  return button;
});
document.querySelectorAll(".station-target").forEach(button=>{
  button.style.left=(STATIONS[button.dataset.panel].x/W*100)+"%";
});
const SECONDS = 75, MILK_CAP = 46, FOOD_CAP = 12, FOOD_READY = 9;
const TYPES = [
  {key:"spoon",name:"숟가락"},{key:"sticks",name:"젓가락"},{key:"plate",name:"접시"},{key:"bowl",name:"국그릇"},
];
const tabs=["milk","food","dishes"];
const trayNodes=[];
const targetNodes=[];
for (const [i,type] of TYPES.entries()) {
  const source=document.createElement("button");
  source.type="button";
  source.dataset.slot=i;
  source.setAttribute("aria-pressed","false");
  source.addEventListener("click",()=>selectDish(i));
  source.addEventListener("pointerdown",e=>startDishDrag(e,i));
  $("loose").append(source);
  trayNodes.push(source);
  const target=document.createElement("button");
  target.type="button";
  target.dataset.dish=type.key;
  target.setAttribute("aria-label",type.name+" 칸");
  target.append(iconNode(type.key),document.createTextNode(type.name));
  target.addEventListener("click",()=>putDish(type.key));
  $("dest").append(target);
  targetNodes.push(target);
}

function newState(phase) {
  return {
    phase,time:0,sweepTime:0,score:0,spawn:0,students:[],seq:0,
    seats:SEAT_X.map(()=>({student:null,dirty:false,queued:false,spark:0})),
    worker:{x:ROUTE.staffStartX,y:ROUTE.staffStartY,moving:false,direction:1},job:null,jobs:[],
    packs:[],outsidePacks:[],milkUsed:0,milkRefill:0,folding:null,food:0,foodPending:0,dishes:[],dishId:0,selected:null,
    panel:null,effects:[],drops:[],paused:false,hint:"",hintUntil:0,dishHint:"",
    counts:{seated:0,wiped:0,folded:0,cleared:0,sorted:0,maxWait:0}
  };
}
let state=newState("intro"), rafTime=0, lastUI=0, soundEnabled=false, audio;
let gesture=null, dishDrag=null, blocksClickUntil=0;
function tone(freq=620, duration=.08) {
  if(!soundEnabled || !audio || audio.state!=="running")return;
  let start=audio.currentTime, note=audio.createOscillator(), gain=audio.createGain();
  note.type="triangle";note.frequency.value=freq;gain.gain.setValueAtTime(.065,start);
  gain.gain.exponentialRampToValueAtTime(.001,start+duration);
  note.connect(gain);gain.connect(audio.destination);note.start(start);note.stop(start+duration);
}
$("sound").addEventListener("click",()=>{
  soundEnabled=!soundEnabled;
  if(soundEnabled){
    const Context=window.AudioContext||window.webkitAudioContext;
    if(Context){audio??=new Context();audio.resume().then(()=>tone(540)).catch(()=>{});}
    else soundEnabled=false;
  }
  $("sound").setAttribute("aria-pressed",String(soundEnabled));
  $("sound").textContent=soundEnabled?"소리 켬":"소리 끔";
});
function milkRatio(){return Math.min(1,state.milkUsed/MILK_CAP);}
function foodRatio(){return state.food/FOOD_CAP;}
function tally(ratio){return Math.round(ratio*100)+"%";}
function live(){return state.phase==="playing"&&!state.paused;}
function message(value){state.hint=value;state.hintUntil=state.time+2.5;}
function points(n,x,y,key){
  state.score+=n;
  state.effects.push({x,y,life:.75,left:.75,label:"+"+n});
  tone(({wipe:740,milk:830,food:490,dish:940})[key],key==="food"?.13:.07);
}
function startGame() {
  if(!artReady)return;
  cancelDrag();cancelSwipe();
  slider.classList.remove("folded");
  blocksClickUntil=0;
  state=newState("playing");
  document.body.classList.add("running");
  $("intro").hidden=true;$("report").hidden=true;$("workbench").hidden=false;$("pause").hidden=false;
  message("흘린 자리를 터치하면 바로 달려가요");
  renderUI();
  tone(480,.12);
}
$("start").addEventListener("click",startGame);
$("again").addEventListener("click",startGame);
function setPaused(value){
  if(state.phase!=="playing")return;
  state.paused=value;
  rafTime=0;
  cancelDrag();cancelSwipe();
  $("pause").textContent=value?"계속":"멈춤";
  renderUI();
}
$("pause").addEventListener("click",()=>setPaused(!state.paused));
$("resume").addEventListener("click",()=>{setPaused(false);$("pause").focus();});
document.addEventListener("visibilitychange",()=>{if(document.hidden)setPaused(true);});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&state.phase==="playing"){e.preventDefault();setPaused(!state.paused);}});

function nextStudent() {
  state.students.push({id:++state.seq,x:ROUTE.entryX,mode:"enter",variant:Math.floor(Math.random()*STUDENTS.length),wait:0,meal:4.6+Math.random()*2.95});
}
function advanceStudent(s, dt) {
  if(s.mode==="enter"){
    s.x=Math.min(ROUTE.queueFrontX,s.x+108*dt);
    if(s.x>=ROUTE.queueFrontX)s.mode="wait";
  }else if(s.mode==="aisle"){
    s.x=Math.min(s.seatX,s.x+155*dt);
    if(s.x>=s.seatX){s.mode="eat";state.counts.seated++;}
  }else if(s.mode==="eat"){
    s.meal-=dt;
    if(s.meal<=0){
      const seat=state.seats[s.seat];
      seat.student=null;
      seat.dirty=Math.random()<.30;
      s.mode="leave";
    }
  }else if(s.mode==="leave"){
    s.x+=101*dt;
    if(s.x>=STATIONS.milk.x&&!s.milkDropped){
      s.milkDropped=true;
      if(Math.random()<.91){
        const open=Math.random()<.43+.38*(state.time/SECONDS);
        receivePack(open);
        rememberStudentAction(s, open?"milk_raw":"milk_fold");
        state.drops.push({from:s.x-10,left:.34,key:open?"milk":"flat"});
      }
    }
    if(s.x>=STATIONS.food.x&&!s.foodDropped){
      s.foodDropped=true;
      if(addFood())rememberStudentAction(s,"dump_food");
    }
    if(s.x>=STATIONS.dishes.x&&!s.delivered){
      s.delivered=true;
      rememberStudentAction(s,"return_dish");
      if(Math.random()<.62) {
        state.dishes.push({id:++state.dishId,...TYPES[Math.floor(Math.random()*TYPES.length)]});
        if(Math.random()<.28)state.dishes.push({id:++state.dishId,...TYPES[Math.floor(Math.random()*TYPES.length)]});
      }
    }
  }
}
function rememberStudentAction(student, action){
  student.stationAction=action;
  student.stationUntil=state.time+.46;
}
function packSize(pack){return pack.open?4:1;}
function receivePack(open){
  const pack={open};
  const size=packSize(pack);
  if(state.outsidePacks.length || state.milkUsed+size>MILK_CAP)state.outsidePacks.push(pack);
  else{
    state.packs.push(pack);
    state.milkUsed+=size;
  }
}
function refillMilk(){
  while(state.outsidePacks.length && state.milkUsed+packSize(state.outsidePacks[0])<=MILK_CAP){
    const pack=state.outsidePacks.shift();
    state.packs.push(pack);
    state.milkUsed+=packSize(pack);
  }
}
function addFood(){
  if(Math.random()>.66)return false;
  const amount=Math.random()<.17?2:1;
  if(state.job?.kind==="food"&&state.job.stage!=="approach"){
    state.foodPending+=amount;
  }else{
    const next=state.food+amount;
    state.food=Math.min(FOOD_CAP,next);
    state.foodPending+=Math.max(0,next-FOOD_CAP);
  }
  return true;
}
function advanceStudents(dt){
  state.spawn-=dt;
  if(state.spawn<=0){
    nextStudent();
    state.spawn=2.36-1.16*(state.time/SECONDS)+Math.random()*.34;
  }
  for(const s of state.students)advanceStudent(s,dt);
  state.students=state.students.filter(s=>s.x<ROUTE.exitX);
  const waiting=state.students.filter(s=>s.mode==="wait");
  for(const [q,s] of waiting.entries()){
    const i=state.seats.findIndex(seat=>!seat.dirty&&!seat.student);
    if(i>=0){
      s.mode="aisle";s.seat=i;s.seatX=SEAT_X[i];
      s.x=Math.min(s.x,s.seatX);state.seats[i].student=s;
    }else{
      s.wait+=dt;
      state.counts.maxWait=Math.max(state.counts.maxWait,s.wait);
      const spot=Math.max(5,ROUTE.queueFrontX-q*19);
      s.moving=Math.abs(spot-s.x)>1;
      s.x+=Math.sign(spot-s.x)*Math.min(Math.abs(spot-s.x),95*dt);
    }
  }
}
function queueWipe(i) {
  if(!live())return;
  const seat=state.seats[i];
  if(!seat.dirty||seat.queued)return;
  seat.queued=true;
  state.jobs.push({kind:"wipe",seat:i,stage:"approach"});
  if(state.job?.kind==="food") message("잔반통을 가져온 뒤 예약한 자리를 닦아요");
  renderUI();
}
function orderCarry(){
  if(!live()||state.food<FOOD_READY||hasCartOrder())return;
  state.jobs.push({kind:"food",stage:"approach"});
  message("조리원이 잔반통을 비우러 가요");
  renderUI();
}
function hasCartOrder(){return state.job?.kind==="food"||state.jobs.some(j=>j.kind==="food");}
function moveWorker(x,y,dt,speed) {
  const worker=state.worker;
  const dx=x-worker.x,dy=y-worker.y, dist=Math.hypot(dx,dy);
  worker.moving=dist>1;
  if(Math.abs(dx)>1)worker.direction=Math.sign(dx);
  if(dist<speed*dt+.1){worker.x=x;worker.y=y;return true;}
  worker.x+=dx/dist*speed*dt;worker.y+=dy/dist*speed*dt;return false;
}
function hasMilkPosition(){
  const {standX,standY}=STATIONS.milk;
  return Math.hypot(state.worker.x-standX,state.worker.y-standY)<1;
}
function advanceWorker(dt) {
  if(state.folding){
    state.folding.left-=dt;
    if(state.folding.left<=0)completeFold();
    return;
  }
  if(gesture&&hasMilkPosition())return;
  state.job??=state.jobs.shift()??null;
  const job=state.job, worker=state.worker;
  if(!job){
    const atMilk=state.panel==="milk";
    moveWorker(atMilk?STATIONS.milk.standX:ROUTE.staffStartX,atMilk?STATIONS.milk.standY:ROUTE.staffStartY,dt,154);
    return;
  }
  if(job.kind==="milk"){
    if(moveWorker(STATIONS.milk.standX,STATIONS.milk.standY,dt,245)){
      worker.direction=1;
      state.panel="milk";
      state.job=null;
      message("우유팩을 오른쪽으로 밀어서 접어요");
    }
    return;
  }
  if(job.kind==="wipe"){
    const x=SEAT_X[job.seat];
    if(job.stage==="approach"){
      const seat=GEOMETRY.seats[job.seat];
      if(moveWorker(seat.wipeStandX,seat.wipeStandY,dt,255)){job.stage="wipe";job.time=.4;worker.direction=1;worker.moving=false;}
    }else{
      job.time-=dt;
      if(job.time<=0){
        const seat=state.seats[job.seat];
        seat.dirty=false;seat.queued=false;seat.spark=.55;
        state.counts.wiped++;points(30,x,115,"wipe");state.job=null;
      }
    }
  }else if(job.stage==="approach"){
    if(moveWorker(STATIONS.food.standX,STATIONS.food.standY,dt,235)){
      state.food=0;
      job.stage="out";
    }
  }else if(job.stage==="out"){
    if(moveWorker(ROUTE.exitX,STATIONS.food.standY,dt,118)){job.stage="away";job.time=.62;}
  }else if(job.stage==="away"){
    job.time-=dt;
    if(job.time<=0)job.stage="return";
  }else if(job.stage==="return"&&moveWorker(STATIONS.food.standX,STATIONS.food.standY,dt,118)){
    state.food=Math.min(FOOD_CAP,state.foodPending);
    state.foodPending=Math.max(0,state.foodPending-FOOD_CAP);
    state.counts.cleared++;points(65,STATIONS.food.x,130,"food");state.job=null;
    message("빈 잔반통을 가져왔어요");
  }
}
function hasMilkOrder(){
  return state.job?.kind==="milk" || state.jobs.some(job=>job.kind==="milk");
}
function goToMilk(){
  if(hasMilkOrder())return;
  if(state.job?.stage==="approach"){
    state.jobs.unshift(state.job);
    state.job=null;
  }
  state.panel=null;
  state.jobs.unshift({kind:"milk"});
  message(state.job?.kind==="food"?"잔반통을 가져온 뒤 우유팩 통으로 가요":"조리원이 우유팩 통으로 가는 중");
}
function openPanel(which) {
  if(!live())return;
  cancelDrag();cancelSwipe();
  state.selected=null;
  state.dishHint="";
  if(which==="milk" && state.panel!=="milk"){
    goToMilk();
  }else{
    if(state.job?.kind==="milk")state.job=null;
    state.jobs=state.jobs.filter(job=>job.kind!=="milk");
    state.panel=state.panel===which?null:which;
  }
  renderUI();
}
panelButtons.forEach(b=>b.addEventListener("click",()=>openPanel(b.dataset.panel)));
$("carry").addEventListener("click",orderCarry);
function foldAvailable(){
  return live()&&state.panel==="milk"&&!state.job&&hasMilkPosition()&&!state.folding;
}
function foldPack(){
  if(!foldAvailable())return;
  const pack=state.packs.find(item=>item.open)??state.outsidePacks.find(item=>item.open);
  if(!pack)return;
  state.folding={pack,left:.43};
  state.worker.moving=false;
  state.worker.direction=1;
  slider.classList.add("folded");
  renderUI();
}
function completeFold(){
  const pack=state.folding.pack;
  state.folding=null;
  pack.open=false;
  const inside=state.packs.includes(pack);
  if(inside)state.milkUsed-=3;
  state.milkRefill=.4;
  slider.classList.remove("folded");
  state.counts.folded++;
  points(20,STATIONS.milk.x,130,"milk");
  message(inside?"우유팩을 접어 통에 3칸이 생겼어요":"옆에 놓인 우유팩을 접었어요");
  renderUI();
}
const slider=$("pack-slider");
function cancelSwipe(){
  const current=gesture;gesture=null;
  if(current&&slider.hasPointerCapture(current.id))slider.releasePointerCapture(current.id);
  slider.style.setProperty("--slide","0px");
}
slider.addEventListener("pointerdown",e=>{
  if(!live()||state.panel!=="milk"||slider.getAttribute("aria-disabled")==="true"||gesture||e.button!==0)return;
  gesture={id:e.pointerId,x:e.clientX};slider.setPointerCapture(e.pointerId);
});
slider.addEventListener("pointermove",e=>{
  if(gesture?.id!==e.pointerId)return;
  slider.style.setProperty("--slide",Math.max(0,Math.min(slider.clientWidth-102,e.clientX-gesture.x))+"px");
});
slider.addEventListener("pointerup",e=>{
  if(gesture?.id!==e.pointerId)return;
  const traveled=e.clientX-gesture.x;
  cancelSwipe();
  if(traveled>=slider.clientWidth*.4)foldPack();
});
slider.addEventListener("pointercancel",cancelSwipe);
slider.addEventListener("lostpointercapture",cancelSwipe);
slider.addEventListener("click",e=>{if(e.detail===0)foldPack();});
slider.addEventListener("keydown",e=>{
  if(e.key==="ArrowRight"){e.preventDefault();foldPack();}
});
$("fold").addEventListener("click",foldPack);
function selectDish(i){
  if(!live()||state.panel!=="dishes"||performance.now()<blocksClickUntil)return;
  const dish=state.dishes[i];
  if(!dish)return;
  state.selected=state.selected===dish.id?null:dish.id;
  state.dishHint=state.selected?dish.name+"을(를) 놓을 칸을 골라요.":"";
  renderUI();
}
function putDish(key,id=state.selected) {
  if(!live()||state.panel!=="dishes")return;
  const i=state.dishes.findIndex(d=>d.id===id);
  if(i<0)return;
  const dish=state.dishes[i];
  if(dish.key!==key){
    state.dishHint=dish.name+"은(는) 같은 그림이 있는 칸에 놓아 주세요.";
    tone(260,.11);renderUI();return;
  }
  state.dishes.splice(i,1);state.selected=null;
  state.dishHint=dish.name+" 정리 완료!";
  state.counts.sorted++;points(25,STATIONS.dishes.x,130,"dish");renderUI();
}
function startDishDrag(e,i){
  if(!live()||state.panel!=="dishes"||e.button!==0||dishDrag)return;
  const dish=state.dishes[i];
  if(!dish)return;
  dishDrag={id:e.pointerId,x:e.clientX,y:e.clientY,dish,ghost:null};
}
function moveDishDrag(e){
  if(dishDrag?.id!==e.pointerId)return;
  const d=dishDrag;
  if(!d.ghost&&Math.hypot(e.clientX-d.x,e.clientY-d.y)>7){
    d.ghost=iconNode(d.dish.key);d.ghost.classList.add("swipe-icon");document.body.append(d.ghost);
  }
  if(!d.ghost)return;
  d.ghost.style.left=e.clientX+"px";d.ghost.style.top=e.clientY+"px";
  const target=document.elementFromPoint(e.clientX,e.clientY)?.closest("[data-dish]");
  for(const node of targetNodes)node.classList.toggle("over",node===target);
}
function cancelDrag(){
  if(dishDrag?.ghost)dishDrag.ghost.remove();
  dishDrag=null;
  targetNodes.forEach(b=>b.classList.remove("over"));
}
document.addEventListener("pointermove",moveDishDrag);
document.addEventListener("pointerup",e=>{
  if(dishDrag?.id!==e.pointerId)return;
  const {dish,ghost}=dishDrag, target=document.elementFromPoint(e.clientX,e.clientY)?.closest("[data-dish]");
  cancelDrag();
  if(!ghost)return;
  blocksClickUntil=performance.now()+250;
  if(target)putDish(target.dataset.dish,dish.id);
});
document.addEventListener("pointercancel",cancelDrag);

function finishGame(){
  state.phase="sweep";state.sweepTime=0;state.panel=null;state.job=null;
  state.effects=[];state.drops=[];state.jobs=[];state.folding=null;
  slider.classList.remove("folded");
  for(const s of state.students){
    s.mode="leave";s.delivered=true;
  }
  document.body.classList.remove("running");
  cancelDrag();cancelSwipe();
  $("pause").hidden=true;$("workbench").hidden=true;$("sweep").hidden=false;
  tone(550,.19);
  renderUI();
}
function advanceSweep(dt){
  state.sweepTime+=dt;
  for(const s of state.students)s.x+=410*dt;
  if(state.sweepTime>=1.1){state.students=[];state.seats.forEach(seat=>{seat.student=null;});}
  if(state.sweepTime>=1.5){
    const index=Math.min(state.seats.length,Math.floor((state.sweepTime-1.3)*3));
    state.seats.slice(0,index).forEach(seat=>{seat.dirty=false;seat.queued=false;});
  }
  if(state.sweepTime>=2.55){state.packs=[];state.outsidePacks=[];state.milkUsed=0;state.food=0;state.foodPending=0;state.dishes=[];}
  if(state.sweepTime>=3.85)showResult();
}
function showResult(){
  state.phase="result";
  $("sweep").hidden=true;$("report").hidden=false;
  let best=state.score, high=false;
  try{
    const previous=Number(localStorage.getItem("lunchroom-shift-best")||0);
    high=state.score>previous;best=Math.max(previous,state.score);
    localStorage.setItem("lunchroom-shift-best",String(best));
  }catch{}
  $("result-summary").textContent="정리 점수 "+state.score+"점 · 최고 "+best+"점"+(high?" · 새 기록!":"");
  const counts=[
    ["자리 안내",state.counts.seated+"명"],["자리 닦기",state.counts.wiped+"곳"],
    ["우유팩 접기",state.counts.folded+"개"],["잔반통 비우기",state.counts.cleared+"회"],
    ["식기 정리",state.counts.sorted+"개"],["가장 긴 대기",Math.floor(state.counts.maxWait)+"초"]
  ];
  $("results").replaceChildren(...counts.map(([label,value])=>{
    const div=document.createElement("div"), dt=document.createElement("dt"), dd=document.createElement("dd");
    dt.textContent=label;dd.textContent=value;div.append(dt,dd);return div;
  }));
  $("result-heading").focus({preventScroll:true});
  renderUI();
}
function update(dt){
  if(state.phase==="sweep"){advanceSweep(dt);return;}
  if(!live())return;
  state.time=Math.min(SECONDS,state.time+dt);
  if(state.time>=SECONDS){finishGame();return;}
  if(state.milkRefill>0){
    state.milkRefill-=dt;
    if(state.milkRefill<=0)refillMilk();
  }
  for(const seat of state.seats)seat.spark=Math.max(0,seat.spark-dt);
  for(const f of state.effects)f.left-=dt;
  for(const drop of state.drops)drop.left-=dt;
  state.drops=state.drops.filter(drop=>drop.left>0);
  state.effects=state.effects.filter(f=>f.left>0);
  advanceStudents(dt);
  advanceWorker(dt);
}
function renderUI(){
  const playing=state.phase==="playing";
  const waiting=playing?state.students.filter(s=>s.mode==="wait"):[], wait=waiting.length;
  const remain=Math.max(0,Math.ceil(SECONDS-state.time));
  $("timer").textContent=Math.floor(remain/60)+":"+String(remain%60).padStart(2,"0");
  $("stat-time").classList.toggle("alert",remain<=12);
  $("score").textContent=state.score;
  $("line").textContent=wait+"명";
  $("clockline").style.width=(100*(SECONDS-state.time)/SECONDS)+"%";
  $("pause-screen").hidden=!state.paused;
  const alerts = [milkRatio()>=.8,foodRatio()>=.75,state.dishes.length>4];
  const oldest=waiting[0]?.wait??0;
  const pending=state.seats.filter(s=>s.dirty).length;
  let ticker="왼쪽에서 들어와 오른쪽으로 나가요";
  if(state.phase==="sweep")ticker="마감 청소 중";
  if(state.phase==="result")ticker="급식실 정리 완료";
  if(playing){
    ticker="급식 진행 중";
    if(alerts[0])ticker="우유팩 통이 거의 찼어요";
    if(alerts[1])ticker="잔반통을 비울 수 있어요";
    if(pending)ticker="닦을 자리 "+pending+"곳";
    if(oldest>4)ticker="기다리는 학생 "+wait+"명 · 닦을 자리 "+pending+"곳";
    if(state.hintUntil>state.time)ticker=state.hint;
  }
  $("ticker").textContent=ticker;
  for (let i=0;i<state.seats.length;i++){
    const seat=state.seats[i],button=seatButtons[i], label=button.firstElementChild;
    button.disabled=!playing||state.paused||!seat.dirty||seat.queued;
    button.dataset.dirty=String(playing&&seat.dirty||state.phase==="intro"&&i===1);
    button.dataset.queued=String(playing&&seat.queued);
    label.textContent=seat.queued?"예약":state.phase==="intro"?"흘림":"닦기";
    label.hidden=button.dataset.dirty!=="true";
    const shortcut=quickSeats[i];
    shortcut.disabled=button.disabled;
    shortcut.dataset.dirty=String(seat.dirty);
    shortcut.textContent=(i+1)+"번"+(seat.queued?" 예약":seat.dirty?" 닦기":"");
  }
  if(!playing){
    panelButtons.forEach(b=>{
      b.disabled=true;
      b.setAttribute("aria-pressed","false");
      b.dataset.travel="false";
      b.dataset.alert="false";
    });
    return;
  }
  const goingToMilk=hasMilkOrder();
  panelButtons.forEach(b=>{
    b.disabled=state.paused;
    b.setAttribute("aria-pressed",String(b.dataset.panel===state.panel));
    b.dataset.alert=String(alerts[tabs.indexOf(b.dataset.panel)]);
    b.dataset.travel=String(goingToMilk&&b.dataset.panel==="milk");
  });
  $("overview").hidden=state.panel!==null;
  $("overview-title").textContent=goingToMilk?"우유팩 통으로 이동 중":"급식실을 살펴요";
  $("overview-copy").textContent=goingToMilk
    ?(state.job?.kind==="food"?"잔반통을 가져온 뒤 우유팩 통으로 가요.":"조리원이 도착하면 접기 작업대가 열려요.")
    :"위에서 흘린 자리를 터치해 닦고, 아래에서 퇴식구 작업을 열어요.";
  tabs.forEach(key=>{$(key).hidden=key!==state.panel;});
  const open=[...state.packs,...state.outsidePacks].filter(p=>p.open).length;
  const carrying=hasCartOrder();
  $("milk-tab").textContent=goingToMilk?"이동 중":tally(milkRatio());
  $("food-tab").textContent=carrying?"이동 중":tally(foodRatio());
  $("dishes-tab").textContent=state.dishes.length+"개";
  if(state.panel==="milk"){
    $("milk-meter").style.width=tally(milkRatio());$("milk-meter").classList.toggle("high",alerts[0]);
    const outside=state.outsidePacks.length;
    $("milk-count").textContent=tally(milkRatio())+" · 펼친 팩 "+open+"개"+(outside?" · 옆에 "+outside+"개":"");
    const ready=foldAvailable();
    $("pack-label").textContent=state.folding?"팩을 접는 중…"
      :state.job?.kind==="wipe"?"자리를 닦고 다시 돌아와요"
      :!hasMilkPosition()?"조리원이 통으로 가는 중"
      :open?"팩을 오른쪽으로 밀어요":"접을 팩을 기다려요";
    $("fold").disabled=!open||!ready;
    slider.setAttribute("aria-disabled",String(!open||!ready));
  }else if(state.panel==="food"){
    $("food-meter").style.width=tally(foodRatio());$("food-meter").classList.toggle("high",alerts[1]);
    $("food-count").textContent=tally(foodRatio());
    $("carry").disabled=state.food<FOOD_READY||carrying||state.paused;
    $("food-detail").textContent=carrying?"잔반통을 밀고 오른쪽으로 나갔다가 빈 통을 가져와요."
      :state.food>=FOOD_READY?"지금 통을 비우러 갈 수 있어요.":"잔반이 75% 차면 통을 비울 수 있어요.";
  }else if(state.panel==="dishes"){
    const dishText=state.dishHint || (state.dishes.length?"식기를 고른 뒤 같은 칸을 터치하거나, 그 칸으로 끌어 놓아요.":"정리할 식기가 있으면 여기에 나타나요.");
    if($("dish-feedback").textContent!==dishText)$("dish-feedback").textContent=dishText;
    for(const [i,node] of trayNodes.entries()){
      const dish=state.dishes[i];
      node.disabled=!dish||state.paused;
      node.setAttribute("aria-pressed",String(!!dish&&dish.id===state.selected));
      if(node.dataset.rendered!==String(dish?.id)){
        node.dataset.rendered=String(dish?.id);
        node.replaceChildren(...(dish?[iconNode(dish.key),document.createTextNode(dish.name)]:[document.createTextNode("—")]));
      }
    }
    targetNodes.forEach(node=>node.disabled=!state.dishes.length||state.paused);
  }
}
function frame(ms) {
  let elapsed=rafTime?Math.max(0,Math.min(1,(ms-rafTime)/1000)):0;
  rafTime=ms;
  while(elapsed>0){
    const step=Math.min(.04,elapsed);
    update(step);
    elapsed-=step;
  }
  draw(ms/1000);
  if(ms-lastUI>100){lastUI=ms;renderUI();}
  requestAnimationFrame(frame);
}
renderUI();
loadArt().then(()=>{
  $("start").disabled=false;
  $("loading").hidden=true;
  requestAnimationFrame(frame);
}).catch(error=>{
  $("loading").textContent=error.message;
});
