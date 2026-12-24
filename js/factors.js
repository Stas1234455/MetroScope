'use strict';
start(['sales','factors'],()=>{
 const c={h:'#22577a',u:'#347651',t:'#b75c12'},f=data.factors,ts=Object.keys(types);
 const sets=ts.map(k=>({label:types[k],pointRadius:3,backgroundColor:c[k]+'a8',pointStyle:{h:'circle',t:'triangle',u:'rect'}[k],data:data.sales.filter(d=>d.type===k&&d.km!=null).map(d=>({x:d.km,y:d.price,name:d.name+' · '+num(d.km)+' км'}))}));
 const [a,b]=[f.bands['0–<5'],f.bands['30+']];
 $('scatterText').textContent=`За 2016–2018 годы в пределах пяти километров от центра медиана составила ${money(a.median)} по ${num(a.n)} продажам. На расстоянии от 30 км она равна ${money(b.median)} по ${b.n} продажам. Вторая величина ниже на ${num(100*(1-b.median/a.median))} %. Точки представляют выборку, а интервалы в таблице рассчитаны по всем продажам с известной дистанцией.`;
 $('scatterData').innerHTML=table(['Расстояние, км','Медиана','Продаж'],Object.entries(f.bands).map(([k,d])=>[k,money(d.median),d.n]),'Интервалы расстояний');
 plot('scatter','scatter',[],sets);
 const labels=Object.keys(f.rooms);
 const series=ts.map(k=>({label:types[k],data:labels.map(m=>f.rooms[m][k]?.median??null),backgroundColor:c[k],borderRadius:5,maxBarThickness:62}));
 const g=f.rooms['3'];
 $('roomsText').textContent=`Среди объектов с тремя комнатами за 2016–2018 годы медиана домов составила ${money(g.h.median)}, таунхаусов — ${money(g.t.median)}, квартир — ${money(g.u.median)}. Разница между домами и квартирами равна ${money(g.h.median-g.u.median)}. В расчёте представлены ${num(g.h.n)} домов и ${g.u.n} квартир. Число комнат одинаково, но площадь помещений и участка может различаться.`;
 $('roomsData').innerHTML=table(['Комнат',...ts.map(k=>types[k]+' · цена и число')],labels.map(l=>[l,...ts.map(k=>{const x=f.rooms[l][k];return x?money(x.median)+' · '+num(x.n):'нет данных';})]),'Цены по числу комнат');
 plot('rooms','bar',labels.map(l=>l+' комн.'),series);
});
