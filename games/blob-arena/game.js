const $=s=>document.querySelector(s);
const english=new URLSearchParams(location.search).get('lang')==='en';
const L=(zh,en)=>english?en:zh;
const englishNames=['You','Peach','Wave','Pudding','Lime','Rosy','Berry','Orange','Mint','Rice','Bean','Mochi','Wheat'];
const displayName=b=>english?englishNames[b.id]:b.name;
const home=location.protocol==='file:'?'../../index.html':'../../';
$('#home').href=home+(english?'?lang=en':'')+'#games';
$('#home').title=L('返回游戏列表','Back to games');
if(english){
  document.documentElement.lang='en';
  document.title='Blob Arena Beta · w0nderful';
  $('#home').setAttribute('aria-label','Back to w0nderful games');
  $('#title').textContent='Blob Arena';
  $('canvas').setAttribute('aria-label','Blob Arena');
  $('strong').textContent='🏆  Leaders';
  $('#pause').setAttribute('aria-label','Pause');
  $('#label').textContent='Mass';
  $('footer').textContent='Bots v0.4.2 · Mouse, WASD, arrows or touch';
}
if(matchMedia('(pointer: coarse)').matches){
  $('footer').textContent=L('人机对战 · 90 秒 · 拖动移动，点按分裂','90 seconds vs. bots · Drag to move. Tap Split.');
}
function result(){
  if(!english || !world.ended)return world.ended;
  const winner=world.balls.find(b=>world.ended==='被'+b.name+'吞掉了');
  return winner ? displayName(winner)+' ate you!' : "Time's up!";
}
const canvas=$("canvas"), ctx=canvas.getContext("2d");
let world=createWorld(innerWidth,innerHeight), mode="ready", pointer=null, zoom=1, last=0, refresh=0;
const keys=new Set();
let mouseAim=null;
const hero=()=>world.balls[0];
function resize(){
  world.width=innerWidth; world.height=innerHeight;
  const d=Math.min(devicePixelRatio,2);
  canvas.width=innerWidth*d; canvas.height=innerHeight*d;
  canvas.style.width=innerWidth+"px"; canvas.style.height=innerHeight+"px";
  ctx.setTransform(d,0,0,d,0,0);
}
resize(); window.onresize=resize;
function circle(x,y,r,fill){
  ctx.fillStyle=fill;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
}
function ball(b){
  const r=radius(b);
  ctx.save();ctx.translate(b.x,b.y);
  circle(0,5,r+3,"#26365324");
  circle(0,0,r+3,"white");
  circle(0,0,r,b.color);
  circle(0,-r*.07,r*.92,"#ffffff19");
  circle(-r*.38,-r*.57,r*.14,"#ffffff99");
  circle(-r*.11,-r*.69,r*.055,"#ffffff99");
  // 眼睛跟随移动方向。
  for(const side of [-1,1]){
    const x=side*r*.27;
    circle(x,-r*.09,r*.215,"white");
    circle(x+b.dx*r*.08,-r*.09+b.dy*r*.08,r*.12,"#233050");
    circle(x+b.dx*r*.08-r*.03,-r*.13+b.dy*r*.08,r*.04,"white");
  }
  ctx.strokeStyle="#233050";ctx.lineWidth=r*.064;ctx.lineCap="round";
  ctx.beginPath();ctx.arc(0,r*.12,r*.17,.35,Math.PI-.35);ctx.stroke();
  ctx.font="bold "+Math.max(13,14/zoom)+"px Microsoft YaHei";ctx.textAlign="center";
  ctx.lineWidth=4;ctx.strokeStyle="white";ctx.fillStyle="#283457";
  const name=displayName(b)+" · "+b.mass;
  ctx.strokeText(name,0,r+22/zoom);ctx.fillText(name,0,r+22/zoom);
  if(b.rookie){
    ctx.fillStyle="#078337";
    const labelY=-r-10/zoom;
    ctx.strokeText(L('（菜鸟）','Rookie'),0,labelY);
    ctx.fillText(L('（菜鸟）','Rookie'),0,labelY);
  }
  ctx.restore();
}
function draw(){
  const p=camera(world), W=world.width,H=world.height;
  zoom=p.zoom;
  ctx.fillStyle="#bddbdf";ctx.fillRect(0,0,W,H);
  ctx.save();ctx.translate(W/2,H/2);ctx.scale(zoom,zoom);ctx.translate(-p.x,-p.y);
  ctx.fillStyle="#eaf8f7";ctx.fillRect(0,0,SIZE,SIZE);
  const visible=(x,y)=>Math.abs(x-p.x)<W/2/zoom+150 && Math.abs(y-p.y)<H/2/zoom+150;
  for(let x=18;x<SIZE;x+=36)for(let y=18;y<SIZE;y+=36)
    if(visible(x,y))circle(x,y,1.5,"#c4dfdf");
  for(const f of world.food)if(visible(f.x,f.y)){
    circle(f.x,f.y+2,6,"#33456519");circle(f.x,f.y,5.8,f.color);
    circle(f.x-1.6,f.y-2,1.8,"#ffffff98");
  }
  // 先画小球，再画大球。只排序可见球的副本，保留玩家在原数组中的位置。
  const layers=world.balls.filter(b=>b.mass && visible(b.x,b.y));
  layers.sort((a,b)=>a.mass-b.mass || b.id-a.id);
  for(const b of layers)ball(b);
  ctx.restore();
}
function stats(){
  const player=playerView(world);
  const list=[player,...world.balls.filter(b=>b.id)].filter(b=>b.mass).sort((a,b)=>b.mass-a.mass);
  $("#rank").innerHTML=list.slice(0,9).map((b,i)=>'<div class="'+(b.id?'':'me')+'">'+(i+1)+' <i style="--c:'+b.color+'"></i>'+displayName(b)+'<em>'+b.mass+'</em></div>').join("");
  const t=Math.ceil(world.left);
  $("time").textContent="0"+Math.floor(t/60)+":"+String(t%60).padStart(2,"0");
  $("#mass").textContent=world.finalMass||player.mass;
  $("#count").textContent=mode==="run" && world.left>DURATION-8?
    L('保护中 ','Shield ')+Math.ceil(world.left-DURATION+8)+L(' 秒','s'):
    L('吞噬 '+player.eaten+' 个对手','Eaten '+player.eaten);
  const button=$("#split");
  button.hidden=mode!=="run";
  button.disabled=!!world.twin || player.mass<MIN_SPLIT;
  button.textContent=world.twin ? L("合并 · ","Merge · ")+Math.ceil(world.merge)+L(" 秒","s"):
    player.mass<MIN_SPLIT ? L("分裂需 "+MIN_SPLIT+" 质量","Need "+MIN_SPLIT+" mass"):
    matchMedia('(pointer: coarse)').matches ? L("分裂","Split") : L("空格 · 分裂","Space · Split");
  return list.indexOf(player)+1;
}
function launch(){
  if(mode!=="run")return;
  const p=hero();
  const target=pointer || mouseAim;
  const aim=target && Math.hypot(...target)>1 ? target : (p.dx||p.dy?[p.dx,p.dy]:[1,0]);
  if(split(world,...aim))stats();
}
$("#split").onclick=launch;
function show(next){
  if(next==="run") window.gameMetrics?.("blob_arena", mode==="pause"?"resume":"start");
  else if(next==="pause" || next==="end") window.gameMetrics?.("blob_arena",next);
  mode=next;pointer=null;mouseAim=null;keys.clear();
  const rank=stats();
  $("section").hidden=mode==="run";
  $("#pause").hidden=mode!=="run";
  $("section").className=mode==="ready"?"":"dialog";
  $("h1").textContent=mode==="pause"?L("已暂停","Paused"):result();
  $("#go").textContent=mode==="pause"?L("▶　继续","▶ Resume"):mode==="end"?L("↻　再来一局","↻ Play again"):L("▶　开始游戏","▶ Play");
  $("p").textContent=mode==="end"?
    (rank ? L('第 '+rank+' 名　','#'+rank+' · '):'')+L('质量 ','Mass ')+(world.finalMass||playerView(world).mass)+L('　吞噬 '+playerView(world).eaten+' 个对手',' · Eaten '+playerView(world).eaten):
    L('吃彩豆长大，比对手重 12% 就能吞掉它。','Eat pellets to grow. You can eat a rival when you are 12% heavier.');
  if(mode==='ready' && !matchMedia('(pointer: coarse)').matches){
    $('p').textContent+=L('按空格分裂。',' Press Space to split.');
  }
}
$("#go").onclick=()=>{if(mode==="end")world=createWorld(innerWidth,innerHeight);show("run")};
$("#pause").onclick=()=>show("pause");
window.onblur=()=>{if(mode==="run")show("pause")};
window.onkeydown=e=>{
  if(e.code==="Space" && mode==="run"){
    e.preventDefault();
    if(!e.repeat)launch();
    return;
  }
  if(e.key==="Escape" && (mode==="run"||mode==="pause"))show(mode==="run"?"pause":"run");
  if(mode==="run")keys.add(e.key.toLowerCase());
};
window.onkeyup=e=>keys.delete(e.key.toLowerCase());
window.onpointermove=e=>{
  if(mode==="run" && e.pointerType==="mouse")mouseAim=[e.clientX-innerWidth/2,e.clientY-innerHeight/2];
};
canvas.onpointerdown=canvas.onpointermove=e=>{
  if(mode==="run")pointer=[e.clientX-innerWidth/2,e.clientY-innerHeight/2];
};
canvas.onpointerup=canvas.onpointercancel=e=>{if(e.pointerType!=="mouse")pointer=null};
function control(){
  const down=(a,b)=>Number(keys.has(a)||keys.has(b));
  const x=down("d","arrowright")-down("a","arrowleft");
  const y=down("s","arrowdown")-down("w","arrowup");
  if(x||y){pointer=null;steer(hero(),x,y)}
  else if(pointer && Math.hypot(...pointer)>12)steer(hero(),...pointer);
  else steer(hero(),0,0);
}
function frame(now){
  if(world.width!==innerWidth || world.height!==innerHeight)resize();
  let dt=Math.min(.1,(now-last)/1000);last=now;
  if(mode==="run"){
    control();
    while(dt>0){const step=Math.min(dt,1/60);update(world,step,true);dt-=step}
    finishFrame(world);
    if(world.ended)show("end");
    else if(now>refresh){stats();refresh=now+150}
  }
  draw();requestAnimationFrame(frame);
}
show("ready");requestAnimationFrame(frame);
