'use strict';
start(['suburbs','regions'],()=>{
 const t=data.regions.total;
 $('saleTotal').textContent=num(t.n);$('median').textContent=money(t.median);
 $('areaTotal').textContent=visible.length;$('period').textContent='2016–2018';
 const pics=['terrace','skyline','brick'];
 $('top').innerHTML=visible.sort((a,b)=>b.median-a.median).slice(0,3).map((r,i)=>districtCard(r,'',pics[i])).join('');
 $('regions').innerHTML=table(['Регион','Число продаж','Медиана'],Object.entries(data.regions.regions).map(([k,v])=>[regs[k],num(v.n),money(v.median)]),'Статистика регионов');
 refreshFav();
});
