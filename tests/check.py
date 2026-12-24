from playwright.sync_api import sync_playwright
import threading,os,json,sys,time,pathlib,http.server,functools
from pathlib import Path
Path('work').mkdir(exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,format,*args): pass
http.server.ThreadingHTTPServer.request_queue_size=128
Path('work').mkdir(exist_ok=True)
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=Path.cwd()))
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/'
chrome=os.getenv('CHROME_PATH')
out=Path('work/caps');out.mkdir(exist_ok=True)
screens=['index','suburbs','suburb','objects','map','factors','compare','mortgage','favorites','about']
def browser(p,key):
 if key=='chrome':return p.chromium.launch(executable_path=chrome,args=['--no-sandbox','--no-proxy-server'])
 return getattr(p,key).launch()
def opened(page,key,wait=200):
 page.goto(base+key+'.html',wait_until='load',timeout=20000)
 page.wait_for_function('document.getElementById("status").hidden || document.getElementById("status").classList.contains("page__status--error")',timeout=6200)
 page.evaluate('document.fonts.ready');page.wait_for_timeout(wait)
def check(engine):
 rows=[]
 with sync_playwright() as p:
  b=browser(p,engine);print(engine,b.version,flush=True)
  page=b.new_page(viewport={'width':1280,'height':840},reduced_motion="reduce")
  page.set_default_timeout(6000)
  errors=[]
  page.on('pageerror',lambda er:errors.append(str(er)[:170]))
  for key in screens:
   page.set_viewport_size({'width':1280,'height':840})
   errors.clear()
   try:
    opened(page,key)
    if engine=='chrome':
     page.screenshot(path=str(out/(key+'.jpg')),quality=91)
     page.add_script_tag(path=os.getenv('AXE_PATH','work/node_modules/axe-core/axe.min.js'))
     axe=page.evaluate('''async()=>{const result = await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}});return result.violations.map(x=>[x.id,x.nodes.length,x.nodes.slice(0,2).map(n=>[n.target,n.failureSummary])])}''')
     Path('work/axe-'+key+'.json').write_text(json.dumps(axe,ensure_ascii=False))
     if axe:print('axe',key,str(axe)[:380],flush=True)
    for w in [1280,769,768,767,320]:
     page.set_viewport_size({'width':w,'height':840});page.wait_for_timeout(100)
     if engine=='chrome' and w in [768,320]:page.screenshot(path=str(out/(key+str(w)+'.jpg')),quality=85)
     obj=page.evaluate('''()=>({extra:document.documentElement.scrollWidth-innerWidth,hs:Array.from(document.querySelectorAll('h1,h2,h3,h4')).map(x=>+x.tagName[1]),data:document.getElementById('status').hidden,charts:Array.from(document.querySelectorAll("canvas[id]")).every(e=>e.width>0&&!!window.Chart?.getChart(e)),hiddenMap:document.getElementById("map")?.hidden||false,sections:document.querySelectorAll("main section").length})''')
     h=obj.pop('hs');obj['headings']=h.count(1)==1 and h[0]==1 and max(v-u for u,v in zip(h,h[1:]))<=1
     ok=obj['extra']==0 and obj['data'] and obj['headings'] and obj['charts'] and not obj['hiddenMap'] and obj['sections']>=5 and not errors
     rows.append(dict(engine=engine,version=b.version,page=key,width=w,ok=ok,**obj,errors=list(errors)))
     if not ok:print(key,w,obj,errors[:2],flush=True)
    print('ready',key,flush=True)
   except Exception as e:print(key,'FAILED',str(e)[:390],errors[:2],flush=True)
  b.close()
 Path('work/check-'+engine+'.json').write_text(json.dumps(rows,ensure_ascii=False,indent=1))
 print(sum(row['ok'] for row in rows),len(rows))
if __name__=='__main__': check(sys.argv[1])
