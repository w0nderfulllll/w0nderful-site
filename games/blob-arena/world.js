// 对局规则集中在这里。质量决定面积，越大移动越慢。
const SIZE = 2600, DURATION = 90, RATIO = 1.12;
const colors = ["#8555fa","#ff687d","#20beda","#ffad32","#42cd86","#fc78bc","#557bfe","#ff8256","#19bdaf"];
const names = ["我","蜜桃","浪花","布丁","青柠","桃子","蓝莓","橘子","薄荷"];
const radius = b => 4 * Math.sqrt(b.mass);
// 基础移速降低 20%，保留大球减速和分裂冲刺。
const moveSpeed = mass => 176 * Math.pow(100/mass, 0.35);
const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
const clamp = (n,min,max) => Math.max(min,Math.min(n,max));
const random = n => Math.random()*n;
function pellet(){
  return {x:12+random(SIZE-24),y:12+random(SIZE-24),color:colors[Math.floor(random(colors.length))]};
}
function createWorld(width=1280,height=720){
  const positions = [[0,0,100],[-345,-160,145],[340,105,65],[205,-215,80],
    [-255,185,55],[780,500,96],[-780,-650,110],[-700,580,78],[760,-700,90]];
  const balls = positions.map(([x,y,mass],id)=>({
    x:x+SIZE/2,y:y+SIZE/2,mass,id,name:names[id],color:colors[id],dx:0,dy:0,eaten:0
  }));
  const world={balls,width,height,left:DURATION,ended:"",think:0,recentViews:[]};
  for(const name of ["米粒","豆包","糯米","小麦"]){
    const b={id:balls.length,name,mass:0,color:"#70ce52",rookie:true,eaten:0};
    balls.push(b);
    respawnBot(world,b);
  }
  const food = Array.from({length:750},pellet);
  // 起点附近留一串容易吃到的彩豆。
  for(let i=1;i<=6;i++) food.push({...pellet(),x:SIZE/2+58*i,y:SIZE/2+16*i});
  world.food=food;
  return world;
}
const MIN_SPLIT=80, MERGE_DELAY=8, DASH=0.32;
function split(w,x,y){
  const p=w.balls[0], len=Math.hypot(x,y);
  if(w.ended || w.twin || p.mass<MIN_SPLIT || !len) return false;
  const mass=Math.floor(p.mass/2);
  p.mass-=mass;
  w.twin={...p,mass,eaten:0};
  w.balls.push(w.twin);
  w.aim=[x/len,y/len];
  w.dash=DASH;
  w.merge=MERGE_DELAY;
  return true;
}
function playerView(w){
  const a=w.balls[0], b=w.twin;
  if(!b) return a;
  return {...a,x:(a.x+b.x)/2,y:(a.y+b.y)/2,mass:a.mass+b.mass,eaten:a.eaten+b.eaten};
}
function join(w){
  const a=w.balls[0], b=w.twin;
  // 只保留存活的质量，两个分身获得的击败数都计入本局。
  const survivor=a.mass && b.mass ? playerView(w) : (a.mass?a:b);
  Object.assign(a,{x:survivor.x,y:survivor.y,mass:a.mass+b.mass,eaten:a.eaten+b.eaten});
  w.balls.splice(w.balls.indexOf(b),1);
  w.twin=null;
  w.merge=0;
}
function constrain(b){
  const r=radius(b);
  b.x=clamp(b.x,r,SIZE-r);
  b.y=clamp(b.y,r,SIZE-r);
}
function movePair(w,dt){
  const a=w.balls[0], b=w.twin;
  w.merge=Math.max(0,w.merge-dt);
  if(w.dash>0){
    // 前快后慢，额外冲出约 300 个地图单位。
    const previous=w.dash;
    w.dash=Math.max(0,w.dash-dt);
    const jump=300*(previous**2-w.dash**2)/DASH**2;
    b.x+=w.aim[0]*jump;
    b.y+=w.aim[1]*jump;
  }else{
    const d=distance(a,b), gap=radius(a)+radius(b)+6;
    const target=w.merge>0?gap:0;
    const shift=(d-target)*Math.min(1,dt*(w.merge<0.5?14:4))/2;
    const dx=d?(b.x-a.x)/d:w.aim[0], dy=d?(b.y-a.y)/d:w.aim[1];
    a.x+=dx*shift; a.y+=dy*shift;
    b.x-=dx*shift; b.y-=dy*shift;
    if(!w.merge && d<gap*.25) join(w);
  }
  constrain(a);constrain(b);
}
function steer(b,x,y){
  const len = Math.hypot(x,y) || 1;
  b.dx=x/len; b.dy=y/len;
}
// 菜鸟会发呆、走偏，只有靠得很近才可能反应过来。
function wander(w,b,dt){
  b.wait-=dt;
  if(b.wait>0) return;
  b.wait=0.7+random(0.7);
  if(Math.random()<0.28) return steer(b,0,0);
  const threat=w.balls.find(a=>a.mass>b.mass && distance(a,b)<radius(a)+60);
  let angle=random(Math.PI*2);
  if(threat && Math.random()<0.5){
    angle=Math.atan2(b.y-threat.y,b.x-threat.x)+random(1.6)-0.8;
  }
  steer(b,Math.cos(angle),Math.sin(angle));
}
// 绘制与出生共用镜头，分裂时以两个分身的中点为中心。
function camera(w){
  const {x,y,mass}=playerView(w);
  const zoom=Math.min(1.32,w.width/740,w.height/530)*Math.pow(100/Math.max(100,mass),.23);
  return {x,y,zoom,halfW:w.width/(2*zoom),halfH:w.height/(2*zoom)};
}
function outsideView(pos,c){
  // 连画布外预绘制的 150 单位和文字都避开。
  const margin=160+70/c.zoom;
  return Math.abs(pos.x-c.x)>c.halfW+margin || Math.abs(pos.y-c.y)>c.halfH+margin;
}
function respawnBot(w,b){
  const {x,y,zoom,halfW,halfH}=camera(w);
  // 从四条屏幕边缘以外选点，给球、名字和绿色标记留出缓冲。
  const margin=160+70/zoom;
  const first=Math.floor(random(4));
  for(let i=0;i<48;i++){
    const side=(first+i)%4;
    const extra=margin+random(180);
    const pos=side<2
      ? {x:x+(side===0?1:-1)*(halfW+extra),y:y+(random(1.6)-.8)*halfH}
      : {x:x+(random(1.6)-.8)*halfW,y:y+(side===2?1:-1)*(halfH+extra)};
    if(pos.x<45 || pos.y<45 || pos.x>SIZE-45 || pos.y>SIZE-45) continue;
    if(w.recentViews.some(view=>!outsideView(pos,view))) continue;
    if(w.balls.some(a=>a.mass && distance(pos,a)<radius(a)+95)) continue;
    Object.assign(b,pos,{mass:b.rookie?30+Math.floor(random(11)):60,dx:0,dy:0});
    if(b.rookie){
      b.wait=2.5;
      steer(b,x-pos.x,y-pos.y);
    }
    return;
  }
  // 大视野下可能整张地图都可见，此时等待，不回退到屏内生成。
  b.respawn=0.5;
}
// 普通电脑不专门追逐菜鸟，路过时仍能吞噬。
function decide(w,b){
  const near = w.balls.filter(a=>a!==b && a.mass && distance(a,b)<310)
    .sort((a,c)=>distance(a,b)-distance(c,b));
  // 小球跑得更快，电脑只在对手接近时才逃跑，给玩家留出截击机会。
  const danger = near.find(a=>a.mass>=b.mass*RATIO && distance(a,b)<radius(a)+100);
  if(danger) return steer(b,b.x-danger.x,b.y-danger.y);
  const target = near.find(a=>!a.rookie && (a.id || w.left<=DURATION-8) && b.mass>=a.mass*RATIO) ||
    w.food.reduce((a,f)=>a && distance(a,b)<distance(f,b)?a:f,null);
  if(!target) return steer(b,0,0);
  steer(b,target.x-b.x,target.y-b.y);
}
function swallow(big,small){
  if(!small.mass || big.mass/small.mass<RATIO || distance(big,small)>radius(big)) return false;
  big.mass+=Math.round(small.mass*0.7);
  big.eaten++;
  small.mass=0;
  return true;
}
// dt 是经过的秒数。每个小时间步只更新一次世界。
function update(w,dt,deferSpawn=false){
  if(w.ended) return;
  w.left=Math.max(0,w.left-dt);
  if(w.twin) movePair(w,dt);
  w.think-=dt;
  for(const b of w.balls){
    if(!b.mass) continue;
    if(b===w.twin){b.dx=w.balls[0].dx;b.dy=w.balls[0].dy}
    if(b.rookie) wander(w,b,dt);
    else if(b.id && w.think<=0) decide(w,b);
    const travel=dt*moveSpeed(b.mass)*(b.rookie?0.34:1);
    const r=radius(b);
    b.x+=b.dx*travel;
    b.y+=b.dy*travel;
    constrain(b);
    if(b.rookie && b.mass>=50) continue;
    for(let i=0;i<w.food.length;i++){
      const f=w.food[i];
      if(Math.abs(f.x-b.x)<r && distance(f,b)<r){
        b.mass+=2;
        w.food[i]=pellet();
      }
    }
  }
  if(w.think<=0) w.think=0.22;
  const alive=w.balls.filter(b=>b.mass).sort((a,b)=>b.mass-a.mass);
  for(const big of alive){
    if(!big.mass) continue;
    for(const small of alive){
      if(big.id===small.id) continue;
      if(big.rookie && big.mass>=50) continue;
      const before=small.mass;
      if(!small.id && w.left>DURATION-8) continue;
      if(!swallow(big,small)) continue;
      if(!small.id){
        if(w.twin && (w.twin.mass || w.balls[0].mass)) continue;
        if(w.twin) join(w);
        w.finalMass=before;
        w.ended="被"+big.name+"吞掉了";
        return;
      }
      // 电脑在远离玩家的位置重新入场，保持场上有对手。
      small.respawn=3;
    }
  }
  if(w.twin && (!w.twin.mass || !w.balls[0].mass)) join(w);
  for(const b of w.balls) if(!b.mass && b.id) b.respawn-=dt;
  if(!w.left) w.ended="时间到";
  if(!deferSpawn) finishFrame(w);
}
// 等这一帧的移动、吞噬、分裂和合并全部结束，再用最终镜头安排重生。
function finishFrame(w){
  if(w.ended) return;
  const view=camera(w);
  const views=w.recentViews;
  while(views.length && views[0].time-w.left>0.75) views.shift();
  for(const b of w.balls){
    if(b.id && !b.mass && b.respawn<=0) respawnBot(w,b);
  }
  views.push({...view,time:w.left});
}
if(typeof module!=="undefined") module.exports={createWorld,update,swallow,steer,SIZE,split,playerView,camera,finishFrame};
