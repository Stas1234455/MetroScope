'use strict';
start(['sales'],()=>{
 const choice=new Set();
 Array.from(new Set(data.sales.map(s=>s.name))).sort().forEach(k=>$('location').add(new Option(k,k)));
 let rows=data.sales.slice();
 function render(page=1){paginate(rows,page,s=>saleCard(s,true,choice.has(s.id)),render);}
 function filter(){
  const val=(k,def)=>$(k).value===''?def:$(k).valueAsNumber;
  const low=val('low',0),high=val('high',Infinity),min=val('minArea',0),max=val('maxArea',Infinity);
  const size=$('minArea').value!==''||$('maxArea').value!=='';
  const rooms=$('roomsNum').value;
  let bad=[...$('filter').querySelectorAll('input')].find(el=>!el.validity.valid);
  $('filter').classList.add('form--checked');$('filter').querySelectorAll('input').forEach(e=>e.removeAttribute('aria-invalid'));
  if(bad||low>high||min>max){
   bad=bad||$(low>high?'low':'minArea');bad.setAttribute('aria-invalid','true');
   $('formError').textContent='Укажите неотрицательные числа. Нижняя граница не должна превышать верхнюю.';bad.focus();return;
  }
  $('formError').textContent='';
  rows=data.sales.filter(s=>(!$('location').value||s.name===$('location').value)&&(!$('kind').value||s.type===$('kind').value)&&(!rooms||(rooms==='5'?s.rooms>=5:s.rooms===+rooms))&&s.price>=low&&s.price<=high&&(!size||(s.area!=null&&s.area>=min&&s.area<=max)));
  const cmp={new:(a,b)=>b.date.localeCompare(a.date),cheap:(a,b)=>a.price-b.price,dear:(a,b)=>b.price-a.price,size:(a,b)=>(b.area||0)-(a.area||0)};
  rows.sort(cmp[$('sort').value]);render();
 }
 $('filter').onsubmit=e=>{e.preventDefault();filter();};
 $('reset').onclick=()=>{HTMLFormElement.prototype.reset.call($('filter'));filter();};
 $('results').onclick=e=>{
  const b=e.target.closest('[data-match]');if(!b)return;
  const id=+b.dataset.match;
  if(choice.has(id))choice.delete(id);
  else if(choice.size<3)choice.add(id);else{note('Допускается сравнение максимум трёх объектов.');return;}
  b.setAttribute('aria-pressed',choice.has(id));$('match').disabled=choice.size<2;
  $('match').textContent='Сравнить объекты · '+choice.size+'/3';
 };
 $('match').onclick=()=>{
  const a=[...choice].map(k=>data.sales.find(s=>s.id===k));
  const metrics={'Район':s=>s.name,'Тип':s=>types[s.type],'Дата':s=>dateText(s.date),'Комнат':s=>s.rooms,'Цена':s=>money(s.price),'Площадь':s=>s.area?num(s.area)+' м²':'нет данных','Цена за м²':s=>s.area?money(s.price/s.area):'нет данных'};
  showModal('Сравнение объектов',table(['Показатель',...a.map(s=>'№ '+s.id)],Object.entries(metrics).map(([k,get])=>[k,...a.map(get)]),'Продажи')+button('Очистить выбор','id="clearSelection"'),true);
  $('clearSelection').onclick=()=>{choice.clear();$('match').disabled=true;$('match').textContent='Сравнить объекты';document.querySelectorAll('[data-match]').forEach(b=>b.setAttribute('aria-pressed',false));$('modal').close();};
 };
 filter();
});
