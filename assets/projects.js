const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],dlg=$('dialog'),box=$('#content');
const paths={play:'M6 4L20 12 6 20Z',arrow:'M5 19L19 5M6 5H19V18',prev:'M15 5L8 12 15 19',next:'M9 5L16 12 9 19',globe:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M2 12H22M12 2Q3 12 12 22Q21 12 12 2',game:'M7 6H17Q20 6 21 12L22 17Q22 21 18 18L15 15H9L6 18Q2 21 2 17L3 12Q4 6 7 6ZM6 11H10M8 9V13M15 12H15.2M18 10H18.2',app:'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z'};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(k==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.6"><path d="'+paths[k]+'"/></svg>';
function landscape(canvas,theme=0,small=false){
let seed=1437;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const ratio=canvas.clientWidth/canvas.clientHeight||canvas.width/canvas.height,H=canvas.height=small?174:300,W=canvas.width=Math.round(H*ratio),c=canvas.getContext('2d');
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function grad(y,a,b,col){const g=c.createLinearGradient(0,y,0,b);col.forEach((v,i)=>g.addColorStop(i/(col.length-1),v));rect(0,y,W,b-y,g)}
const pal=[['#040a20','#103465','#176994','#5ac7cc','#a7e8da','#c4fff1','#7affeb'],['#130837','#451f68','#b14077','#fa8863','#ffdf93','#fff1ac','#ffb060'],['#0d0728','#28245d','#695bb0','#af91e0','#eeccfa','#fff7ff','#b8adff']][theme];
let water=Math.round(H*.735),mx=Math.round(W*(small?.48:ratio<1.85?.60:.665)),my=Math.round(H*.329),R=Math.round(H*.113),tx=Math.round(mx+H*(ratio<1.45?.29:.336)),ty=Math.round(H*.592);
grad(0,0,water,pal.slice(0,5));
function light(x,y,r,color){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');rect(x-r,y-r,r*2,r*2,g)}
light(mx,my,H*.54,pal[6]+'77');
for(let j=0;j<W*.86;j++){let x=rnd()*W,y=rnd()*water*.85;c.globalAlpha=.28+rnd()*.72;rect(x,y,1,1,'#fff');if(rnd()<.044){rect(x-1,y,3,1,'white');rect(x,y-1,1,3,'white');light(x,y,6,'#d5faff99')}}
c.globalAlpha=1;
for(let k=0;k<4;k++){let x=mx+[-.27,.41,-.5,.63][k]*H,y=[.21,.115,.36,.31][k]*H;for(let j=0;j<20;j++)rect(x+j,y-j*.48,1,1,'rgba(215,255,255,'+(.92-j*.046)+')')}
for(let j=-R;j<=R;j++){let dx=Math.round(Math.sqrt(R*R-j*j));rect(mx-dx,my+j,dx*2,1,pal[5])}
for(let j=0;j<75;j++){let x=(rnd()-.5)*R*1.8,y=(rnd()-.5)*R*1.8;if(Math.hypot(x,y)<R*.84)rect(mx+x,my+y,rnd()*6,2,pal[3]+'49')}
for(let j=0;j<65;j++){
 let x=rnd()*W,y=(.2+rnd()*.42)*H;if(Math.abs(x-mx)<R*1.4&&y<my+R*.5)continue;
 let w=(.04+rnd()*.21)*H;for(let i=0;i<9;i++)rect(x+rnd()*w*.75,y+rnd()*w*.13,w*(.3+rnd()*.76),1+rnd()*3,pal[4]+'25')
}
function pine(x,y,h,col){rect(x,y-h,1,h,col);for(let i=1;i<h*.9;i++){let d=Math.round(i*(.13+rnd()*.15)*(1-.39*((i%6)/6)));rect(x-d,y-h+i,d*2+1,1,col)}}
function terrain(layer,colors){let n=0;for(let x=0;x<W;x++){
let d=(x-mx)/H;n=n*.86+(rnd()-.5)*2.8;
let y=water-H*(.17-layer*.038+Math.min(Math.abs(d),.94)*.19+.05*Math.sin(d*12+layer*4)+.019*Math.cos(d*31+layer)+.013*Math.sin(d*54))+n;
y+=H*.07*Math.cos(d*4);
rect(x,y,1,water-y+1,colors[layer]);
if(layer>1&&rnd()<.33)pine(x,y+2,(.008+.013*layer*rnd())*H,colors[layer])
}}
for(let l=0;l<5;l++)terrain(l,[pal[2]+'80',pal[1]+'85',theme===0?'#1a5074':'#433565',theme===0?'#123659':'#27224b','#101f3a']);
grad(water,0,H,[pal[2],'#0b2547','#071323']);
for(let i=0;i<W*2;i++){let x=rnd()*W,y=water+rnd()*(H-water);rect(x,y,1+rnd()*H*.063,1,rnd()<.52?'#020c2355':pal[3]+'41')}
for(let j=0;j<H*.7;j++){let y=rnd()*H*.25;rect(mx+(rnd()-.5)*(R+y*.75)-6,water+y,rnd()*16+2,1,pal[5]+(rnd()>.65?'be':'66'))}
const rock='#070f21',dark='#050b16';
for(let x=0;x<W;x++){let d=(x-tx)/H, y=ty+Math.max(0,-d-.085)*H*1.25+Math.sin(d*28)*5+rnd()*2-Math.max(0,d-.15)*H*.64;
if(d>-.174){rect(x,y,1,water-y+H*.055,rock);if(rnd()>.6)rect(x,y,1,rnd()*24,'#132642');if(d>.06&&rnd()>.68)pine(x,y+3,H*(.03+rnd()*.21),rock);if(d<-.07&&rnd()>.7)pine(x,y+4,H*rnd()*.066,rock)}
}
c.save();c.translate(tx,ty);c.scale(H/300,H/300);
const lit='#ffcc72';
for(let i=0;i<62;i++){let w=7+Math.floor(i/12);rect(-w,i-58,w*2,1,rock);rect(-w,i-58,3,1,'#38506a');if(i>15&&i<24)rect(-w,i-58,w*2,1,'#7c3851')}
rect(-13,-61,26,4,dark);rect(-9,-75,18,15,rock);rect(-7,-73,14,11,lit);
for(let x of [-4,3])rect(x,-73,1,11,'#7d543a');
for(let j=0;j<10;j++)rect(-j,-85+j,2*j+1,1,rock);
rect(-12,-76,24,2,rock);rect(0,-94,1,11,rock);rect(0,-94,1,2,'#ff9264');
for(let x=-12;x<=12;x+=4)rect(x,-65,1,5,rock);rect(-12,-65,25,1,rock);
for(let y of [-48,-27,-11])rect(-4,y,3,5,lit);
rect(9,-13,22,18,dark);for(let i=0;i<9;i++)rect(13-i,-22+i,12+2*i,1,rock);
for(let x=13;x<30;x+=6)rect(x,-10,3,5,lit);
for(let i=0;i<112;i++)rect(-9-i,-69-i*.095,1,3+i*.19,'rgba(255,225,137,'+(.31*(1-i/112))+')');
light(0,-68,34,'#ffb538ac');rect(-3,-71,6,7,'#fffbd3');light(19,-7,17,'#ff944b75');c.restore();
for(let x=0;x<W;x++){let d=(x-mx)/H,y=H*(.932+.053*Math.cos(d*6)-.26*Math.min(Math.abs(d),1)+.019*Math.sin(d*26))+rnd()*4;
rect(x,y,1,H,dark);if((d<-.48||d>.54)&&rnd()<.12)pine(x,y+5,H*(.045+rnd()*.29),dark)}
for(let i=0;i<90;i++){let x=rnd()*W,y=H*(.63+rnd()*.36);if(Math.abs(x-mx)>H*.26){rect(x,y,1,1,'#ffd892');light(x,y,4,'#ffa34277')}}
}
let en=new URLSearchParams(location.search).get('lang')==='en',cleanup=()=>{},L=(zh,eng)=>en?eng:zh;
function openBox(t,html){dlg.className='';cleanup();cleanup=()=>{};$('#heading').textContent=t;box.innerHTML=html;if(!dlg.open)dlg.showModal();dlg.scrollTop=0}
dlg.onclose=()=>{cleanup();cleanup=()=>{};box.replaceChildren()};$('#close').onclick=()=>dlg.close();
dlg.onclick=e=>{if(e.target===dlg){let r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}};
function fly(){
 openBox('Nightfall','<div class="row"><span class="mono" id="score">★ 0 / 10</span><button id="pause"></button></div><canvas id="play" width="480" height="285"></canvas><p id="hint">'+L('按 ↑ ↓ 或拖动飞船。收集 10 颗星，避开红色礁石。','Move with ↑ ↓ or drag. Collect 10 stars and avoid red rocks.')+'</p><button class="btn primary" id="start">'+L('开始游戏','Start game')+'</button>');
 $('#heading').insertAdjacentHTML('beforeend', betaLabel('nightfall'));
 const cv=$('#play'),c=cv.getContext('2d'),bg=document.createElement('canvas');bg.width=480;bg.height=285;landscape(bg);
 let y=142,goal=y,things=[],n=0,playing=false,frame,last=0,keys={},next=0,count=0;
 const key=e=>{if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();keys[e.key]=e.type==='keydown'}};
 window.addEventListener('keydown',key);window.addEventListener('keyup',key);
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);move(e)};cv.onpointermove=e=>{if(cv.hasPointerCapture(e.pointerId))move(e)};
 function move(e){let r=cv.getBoundingClientRect();goal=(e.clientY-r.top)*285/r.height}
 function draw(){c.drawImage(bg,0,0,480,285);c.fillStyle='#03112675';c.fillRect(0,0,480,285);
 for(let o of things){c.fillStyle=o.star?'#ffeb84':'#ff635d';c.font='bold 25px Arial';c.textAlign='center';c.fillText(o.star?'★':'◆',o.x,o.y+8)}
 c.fillStyle='#ffb04a';c.fillRect(34,y-2,14,4);c.fillStyle='#8affec';c.beginPath();c.moveTo(42,y-10);c.lineTo(70,y);c.lineTo(42,y+10);c.lineTo(47,y);c.fill();c.fillStyle='#fff';c.fillRect(49,y-2,10,4)}
 function stop(){window.gameMetrics?.("nightfall","end");playing=false;cancelAnimationFrame(frame);$('#pause').textContent='';$('#start').hidden=false;$('#start').style.display='flex';$('#start').textContent=L('重新开始','Restart')}
 function tick(t){let dt=Math.min(.04,(t-last)/1000);last=t;if(keys.ArrowDown||keys.ArrowUp)goal=y+((keys.ArrowDown?1:0)-(keys.ArrowUp?1:0))*dt*250;
 y+=Math.max(-dt*285,Math.min(dt*285,goal-y));y=Math.min(272,Math.max(13,y));next-=dt;
 if(next<=0){things.push({x:495,y:30+Math.random()*224,star:count++%2===0});next=1.12}
 for(let o of things){o.x-=dt*(118+n*5);if(Math.hypot(o.x-54,o.y-y)<20){if(!o.star){stop();$('#hint').textContent=L('撞到礁石了，再来一次吧。','You hit a rock. Try again!');return}o.x=-50;$('#score').textContent='★ '+(++n)+' / 10';if(n===10){stop();$('#hint').textContent=L('抵达灯塔！你收集了全部星光。','Lighthouse reached! All stars collected.');return}}}
 things=things.filter(o=>o.x>-20);draw();frame=requestAnimationFrame(tick)}
 function resume(){window.gameMetrics?.("nightfall","resume");last=performance.now();playing=true;$('#pause').textContent=L('暂停','Pause');frame=requestAnimationFrame(tick)}
 $('#pause').onclick=()=>{if(playing){window.gameMetrics?.("nightfall","pause");playing=false;cancelAnimationFrame(frame);$('#pause').textContent=L('继续','Resume')}else resume()};
 let original=$('#hint').textContent;$('#start').onclick=()=>{window.gameMetrics?.("nightfall","start");y=goal=142;count=n=next=0;things=[];$('#score').textContent='★ 0 / 10';$('#hint').textContent=original;$('#start').style.display='none';resume()};draw();
 cleanup=()=>{window.gameMetrics?.("nightfall","close");cancelAnimationFrame(frame);window.removeEventListener('keydown',key);window.removeEventListener('keyup',key)}
}
function paint(){
 openBox('Pixel Lab','<canvas id="paint" width="320" height="320"></canvas><div class="toolbar" id="colors"></div><div class="toolbar"><button id="erase">'+L('橡皮','Erase')+'</button><button id="undo">'+L('撤销','Undo')+'</button><button id="export">'+L('导出 PNG','Export PNG')+'</button></div><p>'+L('关闭前请先导出作品。','Export your drawing before closing.')+'</p>');
 let cv=$('#paint'),c=cv.getContext('2d'),data=Array(256).fill(''),stack=[],color='#101624';
 function redraw(){data.forEach((col,i)=>{c.fillStyle=col||((i+Math.floor(i/16))%2?'#cbd4e1':'#eef2fb');c.fillRect(i%16*20,Math.floor(i/16)*20,20,20)})}
 function select(b,k){$$('#colors button,#erase').forEach(t=>t.classList.toggle('selected',t===b));color=k;$('#erase').style.color=k?'':'#7af5df'}
 for(let col of [color,'#ff5858','#ffb647','#faf16c','#5edf9e','#339aff','#985fea','#ffffff']){let b=document.createElement('button');b.className='swatch';b.style.background=col;b.ariaLabel=col;b.onclick=()=>select(b,col);$('#colors').append(b)}
 $('#colors button').click();$('#erase').onclick=()=>select($('#erase'),'');$('#undo').onclick=()=>{data=stack.pop()||data;redraw()};
 function dot(e){let r=cv.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/r.width*16),y=Math.floor((e.clientY-r.top)/r.height*16);if(x>=0&&x<16&&y>=0&&y<16){data[y*16+x]=color;redraw()}}
 cv.onpointerdown=e=>{stack.push(data.slice());if(stack.length>100)stack.shift();cv.setPointerCapture(e.pointerId);dot(e)};cv.onpointermove=e=>{if(cv.hasPointerCapture(e.pointerId))dot(e)};
 $('#export').onclick=()=>{let a=document.createElement('a'),out=document.createElement('canvas');out.width=out.height=512;let d=out.getContext('2d');data.forEach((col,i)=>{if(col){d.fillStyle=col;d.fillRect(i%16*32,Math.floor(i/16)*32,32,32)}});a.href=out.toDataURL();a.download='pixel-lab.png';a.click()};redraw()
}
function clock(){
 openBox('Orbit','<div class="center"><select id="len">'+[5,15,25].map(m=>'<option value="'+m+'">'+m+L(' 分钟',' minutes')+'</option>').join('')+'</select><div id="clock"></div><button id="go" class="btn primary"></button><button id="reset">'+L('重置','Reset')+'</button><p>'+L('关闭窗口会结束计时。','Closing this window ends the timer.')+'</p></div>');
 let end=0,left;function display(){if(end)left=Math.max(0,end-Date.now());let s=Math.ceil(left/1000);if(!s)end=0;$('#clock').textContent=[Math.floor(s/60),s%60].map(t=>String(t).padStart(2,'0')).join(':');$('#go').textContent=end?L('暂停','Pause'):!s?L('完成，再来一轮','Done · Restart'):L('开始','Start')}
 function reset(){end=0;left=Number($('#len').value)*60000;display()}
 $('#reset').onclick=$('#len').onchange=reset;$('#go').onclick=()=>{display();if(!left)reset();end=end?0:Date.now()+left;display()};reset();let id=setInterval(display,250);cleanup=()=>clearInterval(id)
}

function journal(){const notes=[
 [L('Nightfall 的夜色是怎样画出来的？','Drawing the coast of Nightfall'),L('远山、松林和灯塔各自占一层。山脊由几组波形叠加生成，越近的树影颜色越深。月光在海面上被拆成许多短短的横线，最后再把小画布放大，保留像素边缘。','The ridge combines several waves. Layers of pine silhouettes get darker as they approach the viewer. Short horizontal strokes scatter the moonlight across the sea, and scaling a small canvas keeps the pixel edges sharp.')],
 [L('Pixel Lab 为什么只用 16 × 16 的画布？','Why Pixel Lab starts with 16 × 16'),L('只有 256 个格子时，一个像素就能改变表情。试试先画一个笑脸，再把一只眼睛往上移动一格。导出时每个格子放大到 32 像素，留空的部分保持透明。','One pixel can change an expression. Draw a smile and move one eye up a square. On export each square becomes 32 pixels wide, while untouched areas stay transparent.')]];

openBox(L("开发日志","Devlog"),notes.map(([name,n],i)=>'<article><small>NOTE 0'+(2-i)+'</small><h3>'+name+'</h3><p>'+n+'</p></article>').join(''))}
Object.assign(paths,{close:'M5 5l14 14M19 5L5 19',down:'M12 3v17m-7-7 7 7 7-7',right:'M3 12h18m-7-7 7 7-7 7',grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',movie:'M2 5h20v14H2z M10 9l5 3-5 3z',book:'M5 3h15v18H5Q3 21 3 19V5Q3 3 5 3z M3 17h17 M8 7h7 M8 10h5',clock:'M12 2a10 10 0 1 0 .01 0M12 6v6l4 2',brush:'M4 15l12-12 5 5-12 12-6 1z M13 6l5 5M4 15l5 5',shuffle:'M3 6h3q4 0 6 6t6 6h3m-3-3 3 3-3 3M3 18h3q2 0 3-2M15 7q1-1 3-1h3m-3-3 3 3-3 3'});
