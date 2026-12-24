'use strict';
start(['regions'],()=>{
 const {total:t,audit:a}=data.regions;
 $('audit').innerHTML=`<b>После очистки · ${num(t.all.n)} ценовых наблюдения</b><span>Все результаты торгов с ценой — медиана ${money(t.all.median)}. В том числе ${num(a.kept-a.sales)} записей PI и VB.</span><span>Подтверждённые продажи — ${num(t.n)}. Их медиана составляет ${money(t.median)}.</span>`;
});
