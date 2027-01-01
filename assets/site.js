// Both the cover and the project list use the same release status.
const works = [
  {id:'nightfall', type:'games', panel:0, beta:true, open:fly,
   title:['Nightfall','Nightfall'], tag:['夜航冒险','Coastal flight'], action:['开始夜航','Play Nightfall']},
  {id:'blob-arena', type:'games', panel:4, beta:true, path:'games/blob-arena/',
   title:['泡泡大作战','Blob Arena'], tag:['90 秒人机对战','90 seconds vs. bots'], action:['开始游戏','Play now']},
  {id:'pixel-lab', type:'apps', panel:1, open:paint,
   title:['Pixel Lab','Pixel Lab'], tag:['像素画板','Pixel editor'], action:['打开画板','Open editor']},
  {id:'orbit', type:'apps', panel:2, open:clock,
   title:['Orbit','Orbit'], tag:['专注计时器','Focus timer'], action:['开始专注','Start focusing']},
  {id:'github-101', type:'videos', panel:3, path:'videos/github-101/',
   title:['GitHub 入门课','GitHub 101'], tag:['10 分钟 · 中文字幕','10 min · Mandarin'], action:['播放视频','Watch video']}
];
const categories={projects:['全部','All'],games:['游戏','Games'],apps:['应用','Apps'],videos:['视频','Videos']};
let selected=0;

function betaLabel(id){
  const work=works.find(w=>w.id===id);
  return work?.beta ? '<span class="beta">Beta</span>' : '';
}
function label(work){
  return L(...work.title)+(work.beta?' Beta':'');
}
function launcher(work,style){
  const element=document.createElement(work.path?'a':'button');
  element.className=style;
  element.dataset.work=work.id;
  if(work.path){
    element.href=work.path+(location.protocol==='file:'?'index.html':'')+(en?'?lang=en':'');
  }else{
    element.onclick=work.open;
    element.setAttribute('aria-haspopup','dialog');
  }
  return element;
}
function artwork(work){
  switch(work.id){
    case 'nightfall': return '<img src="assets/night-letter.svg" alt="Nightfall">';
    case 'blob-arena': return `<span class="typ4">${L(...work.title)}</span>`;
    case 'pixel-lab': return '<span class="typ1">Pixel<br><i>Lab</i></span>';
    case 'orbit': return '<span class="typ2">Orbit</span>';
    case 'github-101': return `<span class="typ3">GitHub<small>${L('入门课','101')}</small></span>`;
  }
}
function featureWork(n){
  selected=(n+works.length)%works.length;
  const work=works[selected];
  $('#show').dataset.id=work.panel;
  $$('.panel').forEach(el=>el.classList.toggle('on',el.classList.contains('p'+work.panel)));
  $$('.indicators button').forEach((b,i)=>b.setAttribute('aria-pressed',i===selected));
  const link=launcher(work,'feature');
  link.setAttribute('aria-label',label(work)+' · '+L(...work.action));
  link.innerHTML=`<span class="cover">${artwork(work)}${betaLabel(work.id)}</span>
    <span class="action">${icon(work.type==='apps'?'arrow':'play')} ${L(...work.action)}</span>`;
  const focused=document.activeElement?.classList.contains('feature');
  $('.billboard').replaceChildren(link);
  if(focused)link.focus({preventScroll:true});
}
function gallery(){
  const hash=location.hash.slice(1);
  const active=Object.hasOwn(categories,hash)?hash:'projects';
  const filters=$('.filters');
  filters.replaceChildren();
  for(const [category,labels] of Object.entries(categories)){
    const button=document.createElement('button');
    button.textContent=L(...labels);
    button.dataset.category=category;
    button.setAttribute('aria-pressed',category===active);
    button.onclick=()=>{
      history.replaceState(null,'','#'+category);
      gallery();
      $('.filters [aria-pressed="true"]').focus({preventScroll:true});
    };
    filters.append(button);
  }
  const list=$('.gallery');
  list.replaceChildren();
  for(const work of works){
    if(active!=='projects' && active!==work.type)continue;
    const item=launcher(work,'project');
    item.innerHTML=`<span class="badge badge-${work.panel}" aria-hidden="true"><i></i></span>
      <b>${L(...work.title)}${betaLabel(work.id)}</b><small>${L(...work.tag)}</small>`;
    list.append(item);
  }
  list.classList.toggle('filtered',active!=='projects');
}
// Only the first l belongs to the spoken name.
const extraLetters=[-4,-11,-18,-18,-10,0,6,3,-8].map((offset,i)=>
  `<span style="--step:${i+1};--rise:${offset/100}em">l</span>`
).join('');
const worksName=`<b>w0nderful<span class="letter-wave" aria-hidden="true">${extraLetters}</span></b>`;

function render(){
  document.documentElement.lang=en?'en':'zh-CN';
  $('#show').setAttribute('aria-label',L('精选作品','Featured projects'));
  $('#show').setAttribute('aria-roledescription',L('轮播','Carousel'));
  $('#earlier').setAttribute('aria-label',L('上一个作品','Previous project'));
  $('#later').setAttribute('aria-label',L('下一个作品','Next project'));
  $('.indicators').replaceChildren();
  works.forEach((work,i)=>{
    const button=document.createElement('button');
    button.setAttribute('aria-label',label(work));
    button.onclick=()=>featureWork(i);
    $('.indicators').append(button);
  });
  featureWork(selected);
  $('.scroll').innerHTML=L('所有作品','All projects')+icon('down');
  $('#works h2').innerHTML=L(`<span>${worksName} 的</span>游戏、工具和视频`,`${worksName} makes games, tools and videos`);
  $('.filters').setAttribute('aria-label',L('作品分类','Project filters'));
  gallery();
  $('#about h2').textContent=L('想知道它们是怎么做出来的？','Curious how they were made?');
  $('#log').textContent=L('开发日志','Devlog');
  $('#info').textContent=L('关于','About');
  $('.portfolio').innerHTML=L('个人主页','Portfolio')+icon('arrow');
  $('#language').innerHTML=icon('globe')+L('EN','中文');
  $('#language').setAttribute('aria-label',L('切换至英文','Switch to Chinese'));
  $('#close').setAttribute('aria-label',L('关闭','Close'));
  $('.return').textContent=L('返回顶部 ↑','Back to top ↑');
}
$('#language').onclick=()=>{
  en=!en;
  const url=new URL(location.href);
  if(en)url.searchParams.set('lang','en');else url.searchParams.delete('lang');
  history.replaceState(null,'',url);
  render();
};
$('#log').onclick=journal;
$('#info').onclick=()=>openBox(L('关于 w0nderful','About w0nderful'),
  '<p>'+L('这里是我的独立开发空间。我在这里做小游戏、写实用工具，也用视频和开发日志记录制作过程。带 Beta 标志的游戏仍在开发中，可以直接在浏览器里试玩。','This is my space for indie games, small tools, tutorials and devlogs. Games marked Beta are still in development and playable right in your browser.')+'</p>');
$('#close').innerHTML=icon('close');
$('#earlier').innerHTML=icon('prev');
$('#later').innerHTML=icon('next');
$('#earlier').onclick=()=>featureWork(selected-1);
$('#later').onclick=()=>featureWork(selected+1);
$('.dust').innerHTML=Array.from({length:34},(_,i)=>`<i style="left:${(i*73.39+9)%99}%;top:${(i*11.33+6)%63}%;--s:${2+(i%6)*1.9}px;--d:-${(i*1.623%4).toFixed(2)}s"></i>`).join('');
window.addEventListener('hashchange',gallery);

const stage=$('#show');
let startPoint=null;
stage.addEventListener('touchstart',e=>{startPoint=e.touches.length===1?e.touches[0]:null},{passive:true});
stage.addEventListener('touchend',e=>{
  if(!startPoint||e.touches.length)return;
  const dx=e.changedTouches[0].clientX-startPoint.clientX,dy=e.changedTouches[0].clientY-startPoint.clientY;
  startPoint=null;
  if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.6){
    if(e.cancelable)e.preventDefault();
    featureWork(selected+(dx<0?1:-1));
  }
},{passive:false});
document.addEventListener('keydown',e=>{
  if(dlg.open||e.ctrlKey||e.metaKey||e.altKey||stage.getBoundingClientRect().bottom<innerHeight*.33)return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();
    featureWork(selected+(e.key==='ArrowLeft'?-1:1));
  }
});
render();
