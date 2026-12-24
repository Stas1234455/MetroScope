'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const url=new URLSearchParams(location.search);
const num=(v,d=2)=>v==null||!Number.isFinite(+v)?'нет данных':Number(v).toLocaleString('ru-RU',{maximumFractionDigits:d});
const money=(v,d=2)=>v==null?'нет данных':num(v,d)+' AUD';
const dateText=s=>s.split('-').reverse().join('.');
const types={h:'Дом',u:'Квартира',t:'Таунхаус'};
const method={S:'Продажа',SP:'До аукциона',SA:'После аукциона'};
const regs={'Northern Metropolitan':'Север города','Southern Metropolitan':'Юг города','Western Metropolitan':'Запад города','Eastern Metropolitan':'Восток города','South-Eastern Metropolitan':'Юго-восток города','Northern Victoria':'Север штата Виктория','Eastern Victoria':'Восток штата Виктория','Western Victoria':'Запад штата Виктория','Unknown':'Регион неизвестен'};
const iconFile=location.protocol==='file:'?'':'images/icons.svg';
const ico=n=>`<svg class="page__icon" aria-hidden="true"><use href="${iconFile}#${n}"></use></svg>`;
const button=(t,attr,cls='button--pale')=>`<button type="button" class="button ${cls}" ${attr}>${t}</button>`;
const link=(href,t,cls='')=>`<a class="button ${cls}" href="${esc(href)}">${t} ${ico('ArrowRight')}</a>`;
const profile=name=>'suburb.html?name='+encodeURIComponent(name);
const images={terrace:'Дома на Драммонд-стрит',brick:'Жилой комплекс Gordon Apartments',flats:'Жилой дом Melbourne Terrace',river:'Набережная Мельбурна',skyline:'Деловой центр Мельбурна',night:'Вечерний вид Мельбурна'};
const photo=(k,cls='card__photo')=>`<img class="${cls}" loading="lazy" width="960" height="640" src="images/${k}-960.webp" srcset="images/${k}-480.webp 480w, images/${k}-960.webp 960w" sizes="(min-width:1024px) 380px, 90vw" alt="${images[k]}">`;
const names={h:['terrace','brick','river'],u:['flats','brick','skyline'],t:['brick','terrace','flats']};
const data={};
let visible=[],opener,timer;
const statusBox=$('status');
const menu=document.querySelector('.nav__menu');
function showMenu(open){menu.setAttribute('aria-expanded',String(open));$('navigation').classList.toggle('nav__links--open',open);}
menu.onclick=()=>showMenu(menu.getAttribute('aria-expanded')!=='true');
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){showMenu(false);menu.focus();}
});
function filterView(){
 document.querySelectorAll('[data-filter]').forEach(el=>{el.open=innerWidth>=768;});
}
filterView();
matchMedia('(min-width:768px)').addEventListener('change',filterView);
function note(t){
 $('notice').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('notice').textContent='',4200);
}
function fail(message,retry=true){
 statusBox.hidden=false;statusBox.classList.add('page__status--error');statusBox.setAttribute('role','alert');
 statusBox.innerHTML=esc(message)+(retry?' '+button('Повторить','id="retry"'):'');
 if($('retry'))$('retry').onclick=()=>location.reload();
}
async function start(files,callback){
 try{
  if(location.protocol==='file:'){
   await new Promise((resolve,reject)=>{
    const script=document.createElement('script');script.src='js/portable.js';
    script.onload=resolve;script.onerror=reject;document.head.append(script);
   });
   const svg=new DOMParser().parseFromString(window.localIcons,'image/svg+xml').documentElement;
   svg.setAttribute('style','position:absolute;width:0;height:0');svg.setAttribute('aria-hidden','true');document.body.prepend(document.importNode(svg,true));
   document.querySelectorAll('use').forEach(el=>el.setAttribute('href','#'+el.getAttribute('href').split('#').at(-1)));
   for(const k of files)data[k]=window.localData[k];
  }else await Promise.all(files.map(async k=>{
   const response=await fetch('data/'+k+'.json');
   if(!response.ok)throw Error(k+' HTTP '+response.status);
   const v=await response.json();
   if(!(k==='suburbs'?v?.rows?.length&&v?.periods?.length:k==='regions'?v?.total?.n:k==='factors'?v?.bands&&v?.rooms:Array.isArray(v)&&v.length&&v[0].price))throw Error('Схема '+k);
   data[k]=v;
  }));
  if(data.suburbs)visible=data.suburbs.rows.filter(r=>r.n>=10);
  statusBox.hidden=true;
  callback();
 }catch(error){
  console.error(error);
  fail(location.protocol==='file:'?'Распакуйте проект и запустите START.bat или локальный сервер по инструкции README.':'Не удалось получить данные. Проверьте доступность файлов проекта и повторите загрузку.');
 }
}
function showModal(title,body,wide=false){
 const m=$('modal');
 if(!m.open)opener=document.activeElement;
 m.classList.toggle('modal--wide',wide);$('modalTitle').textContent=title;$('modalBody').innerHTML=body;
 if(!m.open)m.showModal();
 m.scrollTop=0;$('close').focus();
}
$('close').onclick=()=>$('modal').close();
$('modal').addEventListener('click',e=>{if(e.target===$('modal'))$('modal').close();});
$('modal').addEventListener('close',()=>{if(opener?.isConnected)opener.focus();});
function table(head,rows,name){
 return `<div class="report" role="region" tabindex="0" aria-label="${esc(name)}"><table><thead><tr>${head.map(t=>'<th scope="col">'+esc(t)+'</th>').join('')}</tr></thead><tbody>${rows.map(row=>'<tr><th scope="row">'+esc(row[0])+'</th>'+row.slice(1).map(t=>'<td>'+esc(t)+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`;
}
function readList(k){
 try{const a=JSON.parse(localStorage.getItem('ms-'+k)||'[]');return Array.isArray(a)?a.filter(v=>typeof v==='string'):[];}
 catch{return [];}
}
const fav={district:readList('district').slice(0,5),sale:readList('sale')};
function refreshFav(){
 const n=fav.district.length+fav.sale.length;$('savedCount').textContent=n;
 $('savedCount').parentElement.setAttribute('aria-label','Избранное, сохранено '+n);
 document.querySelectorAll('[data-save]').forEach(el=>{
  const on=fav[el.dataset.save].includes(el.dataset.key);
  el.setAttribute('aria-pressed',String(on));
  el.setAttribute('aria-label',(on?'Убрать из избранного ':'В избранное ')+el.dataset.key);
  if(el.querySelector('span'))el.querySelector('span').textContent=on?'В избранном':'В избранное';
 });
}
refreshFav();
function heart(k,id,long=false){
 return button(ico('Heart')+(long?'<span>В избранное</span>':''),`data-save="${k}" data-key="${esc(id)}" aria-pressed="false" aria-label="В избранное ${esc(id)}"`,long?'button--pale':'button--icon');
}
function toggleFav(el){
 const {save:k,key:v}=el.dataset;
 const a=fav[k],i=a.indexOf(v);
 if(i<0&&k==='district'&&a.length>=5){note('Уже выбраны пять районов. Сначала удалите один из них.');return;}
 if(i<0)a.push(v);else a.splice(i,1);
 try{localStorage.setItem('ms-'+k,JSON.stringify(a));note(i<0?'Добавлено в избранное':'Удалено из избранного');}
 catch{note('Хранилище недоступно. Изменение действует только на этой странице.');}
 refreshFav();document.dispatchEvent(new Event('favoriteschange'));
}
function districtCard(r,kind='',pic=''){
 const a=kind?r.types[kind]:r;
 return `<article class="card">${pic?photo(pic):''}<div class="card__body">
 <div class="card__line"><h3><a href="${profile(r.name)}">${esc(r.name)}</a></h3>${heart('district',r.name)}</div>
 <span class="card__region">${ico('MapPin')}${esc(regs[r.region])} · ${num(r.distance)} км</span>
 <div class="card__value">${money(a.median)}</div>
 <div class="card__line"><span class="small">${kind?types[kind]:'Все типы'}</span><span class="card__tag">Продаж · ${a.n}</span></div>
 <div class="section__actions">${button('Быстрый просмотр',`data-quick="${esc(r.name)}"`,'button--tiny button--pale')}<a href="${profile(r.name)}">Профиль →</a></div></div></article>`;
}
function saleCard(s,withMatch=false,selected=false){
 return `<article class="card card--sale"><div class="card__body"><div class="card__line"><h3>${esc(s.name)}</h3>${heart('sale',s.id)}</div>
 <div class="card__region">${ico('House')}${types[s.type]} · комнат ${s.rooms} · ${s.area?num(s.area)+' м²':'площадь неизвестна'}</div>
 <div class="card__value">${money(s.price)}</div>
 <small>№ ${s.id} · ${dateText(s.date)} · ${s.area?money(s.price/s.area)+'/м²':'нет цены за м²'}</small>
 <div class="section__actions">${button('Подробнее',`data-sale="${s.id}"`,'button--tiny button--pale')}${withMatch?button('Сравнить',`data-match="${s.id}" aria-pressed="${selected}"`,'button--tiny button--pale'):''}</div></div></article>`;
}
function openSale(s){
 const photos=names[s.type];
 showModal(types[s.type]+' · '+s.name,`<div id="illustration">${photo(photos[0],'modal__gallery')}</div>
 <small>Примеры застройки Мельбурна. Фотографий этой сделки в архиве нет.</small>
 <div class="section__actions">${photos.map((v,i)=>button('Фото '+(i+1),`data-photo="${v}" aria-pressed="${!i}"`,'button--pale button--tiny')).join('')}</div>
 ${table(['Запись № '+s.id,'Значение'],[['Цена',money(s.price)],['Комнаты',s.rooms],['Площадь',s.area?num(s.area)+' м²':'нет данных'],['Цена за м²',s.area?money(s.price/s.area):'нет данных'],['Продажа',dateText(s.date)+' · '+method[s.method]],['До центра',s.km==null?'нет данных':num(s.km)+' км']],'Сведения о продаже')}
 <div class="section__actions">${link('mortgage.html?id='+s.id,'Рассчитать ипотеку')}${heart('sale',s.id,true)}</div>`);refreshFav();
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const a=b.dataset;
 if(a.save)toggleFav(b);
 if(a.sale)openSale(data.sales.find(s=>s.id===Number(a.sale)));
 if(a.photo){
  $('illustration').innerHTML=photo(a.photo,'modal__gallery');
  document.querySelectorAll('[data-photo]').forEach(p=>p.setAttribute('aria-pressed',p===b));
 }
 if(a.quick){
  const d=visible.find(x=>x.name===a.quick);
  showModal(d.name,`<p>${esc(regs[d.region])} · ${num(d.distance)} км от центра · 2016–2018</p>${table(['Группа','Медиана','Продаж'],[['Все типы',money(d.median),d.n],...Object.keys(types).map(k=>[types[k],money(d.types[k]?.median),d.types[k]?.n||0])],'Сводные значения')}${link(profile(d.name),'Открыть профиль')}`);
 }
 if(a.help==='median')showModal('Медиана и среднее','<p>Медиана делит упорядоченный ряд пополам. Для цен 400, 500 и 900 тысяч AUD она равна 500 тысячам. Среднее арифметическое равно 600 тысячам AUD.</p><p>99-й процентиль рассчитан по всем известным ценам. Суммы выше 3 400 540 AUD исключены, чтобы единичные дорогие объекты слабее влияли на среднее. После проверки статуса осталось 21 131 подтверждённая продажа.</p>');
 if(a.help==='scatter')showModal('Как читать диаграмму','<p>По горизонтали отложено расстояние от центра в километрах, по вертикали — цена в AUD. Точка обозначает одну продажу. Наведите на неё указатель или коснитесь экрана. Таблица под графиком показывает медианы по полным группам.</p>');
});
function paginate(rows,page,build,change){
 const size=12,pages=Math.max(1,Math.ceil(rows.length/size));
 page=Math.min(page,pages);
 $('results').innerHTML=rows.slice((page-1)*size,page*size).map(build).join('')||'<p>Совпадений нет. Измените фильтры или нажмите «Сбросить».</p>';
 $('found').textContent='Найдено '+num(rows.length)+' · Страница '+page+' из '+pages;
 $('pagination').innerHTML=pages>1?button(ico('ChevronLeft'),'aria-label="Назад" '+(page===1?'disabled':'')+' data-step="-1"','button--icon')+`<span>${page} из ${pages}</span>`+button(ico('ChevronRight'),'aria-label="Вперёд" '+(page===pages?'disabled':'')+' data-step="1"','button--icon'):'';
 $('pagination').onclick=e=>{const b=e.target.closest('[data-step]');if(!b)return;change(page+Number(b.dataset.step));$('found').tabIndex=-1;$('found').focus();$('found').scrollIntoView({block:'center'});};
 refreshFav();
}
function plot(id,kind,labels,datasets,more={}){
 const canvas=$(id);
 function fallback(){canvas.parentElement.hidden=true;$(id+'Data').parentElement.open=true;note('График недоступен. Значения приведены в таблице.');}
 if(typeof window.Chart!=='function'){fallback();return;}
 try{
  window.Chart.getChart(canvas)?.destroy();
  const color='#345369';
  const x=kind==='scatter'?{type:'linear',title:{display:true,text:'Расстояние, км',color}}:{};
  return new window.Chart(canvas,{type:kind,data:{labels,datasets},options:{responsive:true,maintainAspectRatio:false,animation:false,locale:'ru-RU',
   scales:{y:{beginAtZero:kind!=='line',ticks:{color,callback:v=>num(v/1000)+' тыс.'},title:{display:true,text:'Цена, AUD',color},grid:{color:'#dde7ee'}},x:{...x,ticks:{color,maxTicksLimit:10},grid:{display:false}}},
   plugins:{legend:{display:datasets.length>1,labels:{color,usePointStyle:true}},tooltip:{callbacks:{label:ctx=>(ctx.raw?.name||ctx.dataset.label)+': '+money(ctx.parsed.y)}}},...more}});
 }catch(err){console.error(err);fallback();}
}

