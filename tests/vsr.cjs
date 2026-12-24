const {JSDOM}=require('jsdom');
const fs=require('fs');
const dom=new JSDOM(fs.readFileSync('work/dom.html','utf8'),{url:"http://localhost:8000/mortgage.html",pretendToBeVisual:true});
for(const k of Object.getOwnPropertyNames(dom.window))if(!(k in global)){try{global[k]=dom.window[k]}catch{}}
global.getComputedStyle=dom.window.getComputedStyle.bind(dom.window);
const {virtual}=require('@guidepup/virtual-screen-reader');
(async()=>{
 await virtual.start({container:dom.window.document.body});
 let n=0;
 while((await virtual.lastSpokenPhrase())!=='end of document'&&n++<230)await virtual.next();
 let res=await virtual.spokenPhraseLog();
 fs.writeFileSync('work/vsr.json',JSON.stringify(res,null,2));console.log(res.filter(s=>/Цена объекта|ставка|взнос|Рассчитать|Срок|Площадь здания|Ипотечный/.test(s)).slice(0,12));
 await virtual.stop();
})();
