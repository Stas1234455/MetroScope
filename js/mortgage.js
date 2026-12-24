'use strict';
start(['sales'],()=>{
 const f=$('loan'),sale=data.sales.find(x=>x.id===Number(url.get('id')));
 if(sale){$('price').value=sale.price;$('deposit').value=Math.round(.2*sale.price);$('meters').value=sale.area||'';$('lead').textContent='Продажа № '+sale.id+' · '+sale.name+' · '+money(sale.price)+'. Для примера взнос равен 20 % цены.';}
 function clear(){
  f.classList.remove('form--checked');f.querySelectorAll('input').forEach(x=>x.removeAttribute('aria-invalid'));
  $('loanError').textContent='';$('answer').innerHTML='';
 }
 f.oninput=clear;f.onreset=()=>{clear();$('lead').textContent='Установлены исходные параметры учебного примера.';};
 f.onsubmit=e=>{
  e.preventDefault();clear();f.classList.add('form--checked');
  const [price,deposit,rate,years,meters]=['price','deposit','rate','years','meters'].map(k=>$(k).valueAsNumber);
  function invalid(input,message){input.setAttribute('aria-invalid','true');$('loanError').textContent=message;input.focus();}
  const bad=f.querySelector('input:invalid');
  if(bad)return invalid(bad,'Проверьте поле. Цена, площадь и срок должны быть положительными. Срок задаётся целым числом лет, взнос и ставка не могут быть отрицательными.');
  if(deposit>=price)return invalid($('deposit'),'Первоначальный взнос должен быть меньше цены.');
  const S=price-deposit,r=rate/1200,n=years*12;
  const pay=r===0?S/n:S*r/(-Math.expm1(-n*Math.log1p(r)));
  const total=r===0?S:pay*n;
  if(!Number.isSafeInteger(n)||![S,pay,total].every(Number.isFinite))return invalid($('years'),'Указанные числа превышают допустимый диапазон расчёта.');
  const html=`<strong>${money(pay)} в месяц</strong><span>Сумма кредита — ${money(S)}</span><span>Платежей — ${n}</span><span>Банку за весь срок — ${money(total)}</span><span>Переплата — ${money(total-S)}</span><span>Цена за м² — ${meters?money(price/meters):'нет данных'}</span>`;
  $('answer').innerHTML=html;showModal('Ипотечный расчёт','<div class="form__result">'+html+'</div><p>Суммы округлены при выводе. Расчёт не учитывает комиссии, страхование и налоги.</p>');
 };
});
