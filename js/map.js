'use strict';
start(['sales'],()=>{
 const geo=data.sales.filter(s=>s.lat!=null&&s.lon!=null);
 const available=typeof window.L!=='undefined'&&typeof L.markerClusterGroup==='function'&&Array.isArray(window.districtLines);
 let map,group;
 if(available){
  map=L.map('map',{zoomControl:false,minZoom:9,maxZoom:17,scrollWheelZoom:false,maxBounds:[[-38.5,144.2],[-37,145.8]]}).setView([-37.84,144.99],innerWidth>=768?11:10);
  const controls=L.control.zoom({zoomInTitle:'Приблизить',zoomOutTitle:'Отдалить'}).addTo(map);
  const toolbar=document.createElement('div');
  toolbar.className='report__toolbar';toolbar.append(controls.getContainer());
  $('map').before(toolbar);
  map.attributionControl.setPrefix('<a href="https://leafletjs.com/">Leaflet</a>');
  map.attributionControl.addAttribution('Схема Виктории · <a href="https://github.com/tonywr71/GeoJson-Data">GeoJson-Data</a>');
  const renderer=L.canvas({padding:.2});
  window.districtLines.forEach((coords,i)=>L.polygon(coords,{renderer,weight:.9,color:'#acbec1',fillColor:['#eef2e9','#e5eee7','#f3f5ed'][i%3],fillOpacity:1,interactive:false}).addTo(map));
  for(const [t,y,x] of [['Мельбурн',-37.8136,144.9631],['Сент-Килда',-37.868,144.982],['Брансуик',-37.766,144.96],['Хоторн',-37.822,145.04],['Футскрей',-37.80,144.89],['Бокс-Хилл',-37.82,145.125],['Залив Порт-Филлип',-37.95,144.86]]){
   L.marker([y,x],{keyboard:false,interactive:false,icon:L.divIcon({className:'report__area',html:t,iconSize:[88,14]}),zIndexOffset:-1000}).addTo(map);
  }
  group=L.markerClusterGroup({maxClusterRadius:46,showCoverageOnHover:false,iconCreateFunction:g=>L.divIcon({className:'report__cluster',html:String(g.getChildCount()),iconSize:[37,37]})});
  map.addLayer(group);
 }else{$('map').hidden=true;fail('Схема не загружена. Доступен список продаж с координатами.');}
 $('mapAlt').innerHTML='<label class="form__field">Продажа на карте<select id="pick"></select></label>';
 function choose(s,open=false){
  $('pick').value=s.id;
  $('selected').innerHTML=`<h3>${esc(s.name)} · ${types[s.type]} · ${money(s.price)}</h3><p>Комнат — ${s.rooms}. Дата — ${dateText(s.date)}. Координаты — ${num(s.lat,3)}, ${num(s.lon,3)}.</p><div class="section__actions">${button('Карточка продажи',`data-sale="${s.id}"`)}${link('mortgage.html?id='+s.id,'Рассчитать ипотеку')}</div>`;
  if(open)openSale(s);
 }
 function draw(){
  const rows=geo.filter(d=>!$('kind').value||d.type===$('kind').value);
  $('mapCount').textContent='Показано '+num(rows.length)+' из '+num(geo.length)+' точек. В выборке '+num(data.sales.length-geo.length)+' продаж без координат.';
  $('pick').replaceChildren();const markers=[],byId=new Map();
  for(const s of rows){
   const label='№ '+s.id+' · '+s.name+' · '+types[s.type]+' · '+money(s.price);
   $('pick').add(new Option(label,s.id));
   if(available){
    const m=L.marker([s.lat,s.lon],{title:label,alt:label,icon:L.divIcon({className:'report__pin report__pin--'+s.type,iconSize:[26,26]})});
    m.on('click',()=>choose(s,true));markers.push(m);byId.set(s.id,m);
   }
  }
  if(available){group.clearLayers();group.addLayers(markers);}
  $('pick').onchange=()=>{
   const s=rows.find(v=>v.id===+$('pick').value);choose(s);
   if(available)group.zoomToShowLayer(byId.get(s.id),()=>map.panTo([s.lat,s.lon]));
  };
  choose(rows[0]);
 }
 $('kind').onchange=draw;draw();
});
