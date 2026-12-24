'use strict';
start(['suburbs'],()=>{
 for(const key of ['first','second'])for(const d of visible)$(key).add(new Option(d.name,d.name));
 const isName=name=>visible.some(d=>d.name===name);
 $('first').value=isName(url.get('a'))?url.get('a'):'Richmond';
 $('second').value=isName(url.get('b'))?url.get('b'):($('first').value==='Brunswick'?'Carlton':'Brunswick');
 function draw(){
  const [a,b]=['first','second'].map(k=>visible.find(d=>d.name===$(k).value));
  const same=a===b;$('pairError').textContent=same?'Выберите два разных района.':'';
  $('second').setAttribute('aria-invalid',same);$('second').setAttribute('aria-describedby','pairError');
  ['pairSection','diffSection','pairNav'].forEach(k=>$(k).hidden=same);
  if(same)return;
  const metrics={'Медиана':x=>money(x.median),'Среднее':x=>money(x.mean),'Число продаж':x=>x.n,'До центра':x=>num(x.distance)+' км'};
  for(const k of Object.keys(types))metrics[types[k]]=d=>d.types[k]?money(d.types[k].median)+' · '+d.types[k].n+' шт.':'нет данных';
  const t=table(['Показатель',a.name,b.name],Object.entries(metrics).map(([k,get])=>[k,get(a),get(b)]),'Сравнение районов');
  $('pair').innerHTML=t;$('expandPair').onclick=()=>showModal('Сравнение районов',t,true);
  const key=$('measure').value,label=key==='median'?'Медиана':'Среднее';
  const delta=a[key]-b[key],ratio=Math.abs(delta)*100/b[key];
  $('diff').textContent=`Медианы районов ${a.name} и ${b.name} различаются на ${money(Math.abs(a.median-b.median))}. В первом районе учтено ${a.n} продаж, во втором — ${b.n}. Сравните также отдельные строки для квартир и домов. Разный состав продаж может изменить порядок районов, даже если у каждого типа жилья медианы близки. Для расчёта процентного различия за базу принята величина второго района.`;
  $('barsText').textContent=`${label} по району ${a.name} за 2016–2018 годы составляет ${money(a[key])}. В районе ${b.name} за тот же период показатель равен ${money(b[key])}. Значение первого района ${delta===0?'совпадает со вторым':(delta>0?'выше':'ниже')+' на '+num(ratio,2)+' %'}. Показатели рассчитаны по всем подтверждённым продажам в каждом районе после общего отсечения верхнего процента цен.`;
  $('barsData').innerHTML=table(['Район',label],[a,b].map(x=>[x.name,money(x[key])]),'Цены районов');
  plot('bars','bar',[a.name,b.name],[{label,data:[a[key],b[key]],backgroundColor:['#22577a','#37815b'],borderRadius:8,maxBarThickness:134}]);
  $('pairLinks').innerHTML=[a,b].map(d=>link(profile(d.name),esc(d.name))).join('');
 }
 for(const k of ['first','second','measure'])$(k).onchange=draw;
 draw();
});
