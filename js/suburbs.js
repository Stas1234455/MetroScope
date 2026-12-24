'use strict';
start(['suburbs','regions'],()=>{
 for(const [k,v] of Object.entries(data.regions.regions)){
  if(visible.some(r=>r.region===k))$('region').add(new Option(regs[k]+' · '+v.n,k));
 }
 function render(page=1){
  const q=$('query').value.trim().toLowerCase(),t=$('kind').value,r=$('region').value;
  const rows=visible.filter(d=>d.name.toLowerCase().includes(q)&&(!t||d.types[t])&&(!r||d.region===r));
  const summary=a=>t?a.types[t]:a;
  rows.sort((a,b)=>({asc:summary(a).median-summary(b).median,desc:summary(b).median-summary(a).median,count:summary(b).n-summary(a).n,name:a.name.localeCompare(b.name)})[$('sort').value]||a.name.localeCompare(b.name));
  paginate(rows,page,d=>districtCard(d,t),render);
 }
 $('query').oninput=()=>render();
 for(const k of ['region','kind','sort'])$(k).onchange=()=>render();
 $('reset').onclick=()=>{$('query').value='';for(const k of ['region','kind','sort'])$(k).selectedIndex=0;render();};
 render();
});
