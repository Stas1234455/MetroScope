'use strict';
start(['suburbs','sales'],()=>{
 function render(){
  const a=fav.district.map(k=>visible.find(x=>x.name===k)).filter(Boolean);
  const s=fav.sale.map(k=>data.sales.find(x=>String(x.id)===k)).filter(Boolean);
  $('saved').innerHTML=a.map(d=>districtCard(d)).join('')||'<p>Пока нет районов. Нажмите на сердце в каталоге.</p>';
  $('savedSales').innerHTML=s.map(d=>saleCard(d)).join('')||'<p>Откройте каталог объектов и сохраните первую продажу.</p>';
  $('favActions').innerHTML=a.length>=2?link('compare.html?a='+encodeURIComponent(a[0].name)+'&b='+encodeURIComponent(a[1].name),'Сравнить первые два'):link('suburbs.html','Выбрать район');
  refreshFav();
 }
 document.addEventListener('favoriteschange',render);render();
});
