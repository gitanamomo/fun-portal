'use strict';
const $=s=>document.querySelector(s);
const categories={
 all:['全部','sparkles'],game:['免费游戏','video_game'],movie:['影视','popcorn'],music:['音乐','headphone'],
 book:['阅读','books'],explore:['趣味探索','rainbow'],russia:['俄语专区','castle'],github:['开源','octopus'],
 gina:['Gina 自制','strawberry'],favorite:['我的收藏','growing_heart'],local:['站内直玩','joystick']
};
const paths={
 all:'M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z',
 gina:'M4 17 2 6l6 5 4-7 4 7 6-5-2 11z M5 21h14',
 favorite:'M12 21 3 12C-2 5 7-1 12 6c5-7 14-1 9 6Z',
 search:'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-2 6 6 6',
 radio:'M3 9v6m5-10v14m4-17v20m5-16v12m4-9v6',
 dice:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2M7 7h.5M12 12h.5M17 17h.5',
 settings:'M3 6h6m4 0h8M3 18h10m4 0h4M9 3v6m6 6v6M3 12h1m4 0h13M6 9v6',
 more:'M9 5l7 7-7 7'
};
const svg=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
const pic=k=>`<img alt="" src="emoji/${k}.webp">`;
const escapeText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const read=k=>{try{return localStorage.getItem(k)}catch{}};
function save(k,v){try{localStorage.setItem(k,v)}catch{message('当前浏览器无法保存偏好')}}
function array(k){try{const v=JSON.parse(read(k));if(Array.isArray(v))return v}catch{}return []}
const fav=new Set(array('freshjoy_favorites'));
const themes={mint:'薄荷糖',sky:'云朵蓝',peach:'蜜桃粉',matcha:'抹茶绿',nord:'星空紫'};
function theme(t){
 document.documentElement.dataset.theme=t;
 $('meta[name=theme-color]').content=getComputedStyle(document.documentElement).getPropertyValue('--sky').trim();
}
theme(Object.hasOwn(themes,read('fun_fresh_theme'))?read('fun_fresh_theme'):'mint');
const grid=$('#grid'),popup=$('#popup'),panel=$('#panel'),input=$('form input'),rail=$('#categories');
const base=window.ENTERTAINMENT_DATA;
const local=base.flatMap(t=>(t.links||[]).filter(l=>l[1].startsWith('gina-games/')).map(([label,url],i)=>({
 id:t.id+'-'+i,title:label==='站内版'?t.title:label,desc:t.desc,kind:'站内直玩',url,icon:label==='站内版'?'cityscape':['honeybee','candy','lady_beetle','snake'][i],cats:['local'],source:t.source
})));

const custom=array('fun_custom_sites').filter(t=>t&&/^https?:\/\//i.test(t.url)).map((t,i)=>({
 id:'custom-'+i,title:String(t.title||t.url),url:t.url,desc:String(t.desc||'我的网页收藏'),icon:'star',kind:'我的添加',cats:[t.category]
}));
const all=[...base,...custom,...local];
// 中国大陆网络访问参考：明确受限的域名标 vpn，国内/本站标 direct，其余海外标 try。
const vpnHosts=new Set('chatgpt.com openai.com claude.ai claude.com google.com youtube.com withgoogle.com googleusercontent.com meta.ai grok.com poe.com huggingface.co midjourney.com perplexity.ai character.ai rutracker.org flibusta.is rezka.ag mangadex.org tubitv.com arte.tv nfb.ca yandex.com wikisource.org'.split(' '));
function networkMode(t){
 if(t.url.startsWith('gina-games/')||t.url.startsWith('#'))return 'direct';
 let host;try{host=new URL(t.url,location.href).hostname}catch{return 'try'}
 if([...vpnHosts].some(h=>host===h||host.endsWith('.'+h)))return 'vpn';
 if(host==='bilibili.com'||host.endsWith('.bilibili.com'))return 'direct';
 return 'try';
}
const netLabel={direct:'直连',try:'先试直连',vpn:'可能需 VPN'};
function networkBadge(t){
 const m=networkMode(t);
 return `<span class="net ${m}" title="中国大陆网络访问参考，实际以当地网络及平台地区政策为准">${netLabel[m]}</span>`;
}
let active='all',shown=[],timer,locked=false;
function message(s){const el=$('#toast');el.hidden=false;el.textContent=s;clearTimeout(timer);timer=setTimeout(()=>el.hidden=true,2400)}
document.querySelectorAll('nav button').forEach(b=>b.insertAdjacentHTML('afterbegin',svg(b.dataset.go)));
$('form').insertAdjacentHTML('afterbegin',svg('search'));
$('#lucky').insertAdjacentHTML('afterbegin',svg('dice'));
$('#settings').innerHTML=svg('settings');
$('#radio').insertAdjacentHTML('afterbegin',svg('radio'));
const catButton=k=>`<button data-go="${k}">${pic(categories[k][1])}${categories[k][0]}</button>`;
rail.innerHTML=Object.keys(categories).filter(k=>!['favorite','gina'].includes(k)).map(catButton).join('');
function select(k,scroll=false){
 active=Object.hasOwn(categories,k)?k:'all';
 input.value='';
 history.replaceState(null,'',location.pathname+location.search+(active==='all'?'':'#'+active));
 render();
 const target=rail.querySelector('[aria-pressed=true]');
 rail.scrollLeft=target?target.offsetLeft-rail.offsetLeft-12:0;
 if(scroll)rail.scrollIntoView({block:'start'});
}
function card(t){
 const action=t.id==='freshjoy'?'选分类':t.links?.length&&['gina-woodland-arcade','ginacatdog'].includes(t.id)?'选游戏':'详情';
 return `<article>
 <a class="open" href="${escapeText(t.url)}" target="_blank" rel="noopener noreferrer">${pic(t.icon)}<span class="copy">${networkBadge(t)}<strong>${escapeText(t.title)}</strong><small>${escapeText(t.desc)}</small></span></a>
 <button class="fav" aria-label="收藏 ${escapeText(t.title)}" aria-pressed="${fav.has(t.id)}">${svg('favorite')}</button>
 <div class="meta"><span>${t.kind}</span>${t.cats.includes('gina')?'<b>Gina 自制</b>':''}<button>${action}${svg('more')}</button></div>
 </article>`;
}
function render(){
 const q=input.value.trim().toLowerCase();
 shown=all.filter(t=>{
  if(active==='favorite')return fav.has(t.id);
  if(active==='local')return t.cats.includes('local');
  if(t.cats.includes('local'))return !!q&&['all','game','gina'].includes(active);
  return active==='all'||(active==='github'?!!t.source:t.cats.includes(active));
 }).filter(t=>!q||[t.title,t.desc,t.kind,t.id,...(t.links||[]).map(l=>l[0]),...t.cats.map(k=>categories[k]?.[0])].join(' ').toLowerCase().includes(q));
 document.querySelectorAll('[data-go]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.go===active||(b.closest('nav')&&b.dataset.go==='all'&&!['gina','favorite'].includes(active))?'true':'false'));
 $('.row h2').innerHTML=pic(q?'star':active==='all'?'carousel_horse':categories[active][1])+(q?'搜索结果':active==='all'?'乐园精选':categories[active][0]);
 $('#count').textContent=shown.length+' 项';
 grid.innerHTML=shown.map(card).join('');
 $('#empty').hidden=!!shown.length;
 $('#empty p').textContent=active==='favorite'&&!q?'点一下纸签上的爱心，把快乐收藏起来。':'没有找到，换个关键词试试吧。';
 $('#lucky').disabled=!shown.length;
}
function modal(title,content){
 $('#caption').textContent=title;panel.innerHTML=content;
 if(!popup.open)popup.showModal();
}
function hub(){
 modal('FreshJoy 娱乐合集','<p>选一张游乐票，直接去你想逛的地方。</p><div class="links">'+['game','local','movie','music','book','explore','russia','github'].map(catButton).join('')+'</div><p><a target="_blank" rel="noopener noreferrer" href="https://github.com/gitanamomo/fun-portal">查看本站源码 ↗</a></p>');
}
function translate(url,lang){return 'https://translate.google.com/translate?sl=auto&tl='+lang+'&u='+encodeURIComponent(url)}
function detail(t){
 if(t.id==='freshjoy')return hub();
 let links=[['打开项目 ↗',t.url],...(t.links||[])];
 if(t.source)links.push(['项目源码',t.source]);
 if(t.cats.includes('russia'))links.push(['中文翻译',translate(t.url,'zh-CN')],['英文翻译',translate(t.url,'en')]);
 modal(t.title,'<p>'+escapeText(t.desc)+'</p><div class="links">'+links.map(([name,url],i)=>`<a class="${i?'':'primary'}" target="_blank" rel="noopener noreferrer" href="${escapeText(url)}">${networkBadge({url})}${name}</a>`).join('')+'</div>');
}
function bounce(el,fn){
 if(locked)return;
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return fn();
 locked=true;el.classList.add('pop');
 setTimeout(()=>{locked=false;el.classList.remove('pop');fn()},340);
}
grid.onclick=e=>{
 const el=e.target.closest('article');if(!el)return;
 const t=shown[Array.from(grid.children).indexOf(el)];
 const heart=e.target.closest('.fav');
 if(heart){
  fav.has(t.id)?fav.delete(t.id):fav.add(t.id);
  save('freshjoy_favorites',JSON.stringify([...fav]));
  heart.setAttribute('aria-pressed',fav.has(t.id));
  if(active==='favorite')render();
 }else if(e.target.closest('.meta button'))detail(t);
 else if(e.target.closest('.open')&&!e.metaKey&&!e.altKey&&!e.shiftKey&&!e.ctrlKey){
  if(t.id==='freshjoy'){e.preventDefault();bounce(el,hub)}
  else el.classList.add('pop'),setTimeout(()=>el.classList.remove('pop'),340);
 }
};
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-go]');if(!b)return;
 const inside=popup.open;if(inside)popup.close();
 select(b.dataset.go,inside||!!b.closest('#empty'));
});
$('#close').onclick=()=>popup.close();
popup.onclick=e=>{
 if(e.target!==popup)return;
 const r=popup.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)popup.close();
};
$('#lucky').onclick=()=>{
 const i=Math.floor(Math.random()*shown.length);
 const pick=shown[i];if(pick)bounce($('#lucky'),()=>detail(pick));
};
input.oninput=render;
$('form').onsubmit=e=>{e.preventDefault();input.blur();render();rail.scrollIntoView()};
$('#settings').onclick=()=>{
 modal('乐园设置','<p>换个颜色</p><div class="options">'+Object.entries(themes).map(([k,v])=>`<button data-theme-name="${k}" aria-pressed="${document.documentElement.dataset.theme===k}">${v}</button>`).join('')+'</div><p>用 Google 翻译外语网页</p><input id="address" type="url" aria-label="网页地址" placeholder="https://…"><div class="links"><button data-lang="zh-CN">译成中文</button><button data-lang="en">译成英文</button></div><p>休闲电台 · Nightride FM / Chillsynth</p>');
 panel.querySelectorAll('[data-theme-name]').forEach(b=>b.onclick=()=>{
  theme(b.dataset.themeName);save('fun_fresh_theme',b.dataset.themeName);
  panel.querySelectorAll('[data-theme-name]').forEach(x=>x.setAttribute('aria-pressed',x===b));
 });
 panel.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{
  const url=$('#address');url.setCustomValidity('');
  if(!/^https?:\/\//i.test(url.value)||!url.validity.valid){url.setCustomValidity('请输入完整的 http 或 https 网址');url.reportValidity();return}
  save('fun_trans_lang',b.dataset.lang);location.assign(translate(url.value,b.dataset.lang));
 });
};
const audio=$('#stream'),radio=$('#radio');
function sound(on){
 radio.setAttribute('aria-pressed',on);radio.setAttribute('aria-label',on?'暂停休闲电台':'播放休闲电台');
 $('#radio span').textContent=on?'暂停电台':'休闲电台';
}
audio.onplaying=()=>sound(true);audio.onpause=()=>sound(false);
radio.onclick=async()=>{
 if(!audio.paused){audio.pause();return}
 try{await audio.play()}catch(e){if(e.name!=='AbortError'){sound(false);message('电台暂时无法连接，请稍后重试')}}
};
$('#top').onclick=()=>scrollTo(0,0);
addEventListener('scroll',()=>$('#top').hidden=scrollY<500);
function route(){if(location.hash==='#explore-menu'){select('all');hub()}else select(location.hash.slice(1))}
addEventListener('hashchange',route);route();
