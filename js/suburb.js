'use strict';
start(['suburbs','regions'],()=>{
 const name=url.get('name')||'Richmond';
 const d=visible.find(r=>r.name===name);
 if(!d){fail('Район не найден или в нём меньше десяти продаж.',false);$('districtHero').innerHTML=link('suburbs.html','Вернуться к каталогу');document.querySelectorAll('main>.section').forEach(s=>s.hidden=true);return;}
 document.title=d.name+' — MetroScope';$('heading').textContent=d.name;
 $('lead').textContent=regs[d.region]+' · '+num(d.distance)+' км до центра. Медианная цена — '+money(d.median)+'. Продаж — '+d.n+'.';
 const actions=heart('district',d.name,true)+link('compare.html?a='+encodeURIComponent(d.name),'Сравнить','button--orange');
 $('districtHero').innerHTML=actions;$('districtActions').innerHTML=actions;
 const lab=data.suburbs.periods.map(p=>p.slice(2,4)+' · '+p.at(-1)+' кв.');
 const valid=d.quarters.map((m,i)=>({m,i})).filter(x=>x.m!=null),f=valid[0],l=valid.at(-1);
 const point=x=>data.suburbs.periods[x.i].at(-1)+' кв. '+data.suburbs.periods[x.i].slice(0,4);
 $('quarterData').innerHTML=table(['Квартал','Медиана','Продаж'],d.quarters.map((m,i)=>[point({i}),money(m),d.counts[i]]),'Квартальные значения');
 $('quarterText').textContent=`В районе ${d.name} за 2016–2018 годы представлены ${valid.length} из ${lab.length} кварталов. Первая доступная медиана за ${point(f)} составила ${money(f.m)} при числе продаж ${d.counts[f.i]}. Последнее значение за ${point(l)} равно ${money(l.m)}. Разница между крайними точками составляет ${num(l.m-f.m)} AUD. Состав проданных объектов в этих периодах мог различаться.`;
 plot('quarter','line',lab,[{data:d.quarters,label:'Медиана',borderColor:'#22577a',backgroundColor:'#22577a18',borderWidth:3,pointBackgroundColor:'#22577a',pointRadius:4,tension:0,fill:true,spanGaps:false}]);
 const delta=100*(d.median/data.regions.total.median-1);
 $('insight').innerHTML=`<p>Медиана района ${esc(d.name)} за 2016–2018 годы ${delta===0?'совпала с медианой':(delta>0?'выше':'ниже')+' медианы'} по всем продажам${delta===0?'':' на '+num(Math.abs(delta),1)+' %'}. Самая многочисленная группа — «${types[Object.keys(d.types).sort((a,b)=>d.types[b].n-d.types[a].n)[0]]}». В ней зарегистрировано ${Math.max(...Object.values(d.types).map(v=>v.n))} продаж.</p>`;
 $('types').innerHTML=table(['Тип','Медиана','Продажи'],Object.keys(types).map(k=>[types[k],money(d.types[k]?.median),d.types[k]?.n||0]),'Структура продаж');
 const span=k=>Math.max(...visible.map(x=>x[k]))-Math.min(...visible.map(x=>x[k]));
 const a=span('median'),b=span('distance');
 const score=v=>Math.abs(v.median-d.median)/a+Math.abs(v.distance-d.distance)/b;
 $('similar').innerHTML=visible.filter(v=>v!==d).sort((x,y)=>score(x)-score(y)).slice(0,3).map(x=>districtCard(x)).join('');
 refreshFav();
});
