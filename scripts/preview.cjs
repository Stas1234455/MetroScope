// Только локальная раздача статических файлов для проверки fetch().
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const formats={'.js':'text/javascript','.html':'text/html','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.json':'application/json','.jpg':'image/jpeg'};
const server=http.createServer((req,res)=>{
 let url;
 try{url=decodeURIComponent(new URL(req.url,'http://localhost').pathname);}
 catch{res.writeHead(400);res.end();return;}
 const file=path.resolve(root,'.'+(url==='/'?'/index.html':url));
 const kind=formats[path.extname(file)];
 if(!kind||!file.startsWith(root+path.sep)||url.includes('..')||url.includes('\\')||url.includes('\0')){res.writeHead(404);res.end();return;}
 fs.readFile(file,(err,buf)=>{
  if(err){res.writeHead(404);res.end();return;}
  res.writeHead(200,{'Content-Type':kind,'Cache-Control':'no-cache'});res.end(buf);
 });
});
server.on('error',err=>{if(err.code==='EADDRINUSE'){server.listen(0,'127.0.0.1');return;}throw err;});
server.on('listening',()=>{
 const address='http://127.0.0.1:'+server.address().port+'/';
 console.log(address,'\nCtrl+C to stop');
 if(process.platform==='win32')require('node:child_process').spawn('explorer.exe',[address],{stdio:'ignore'});
});
server.listen(8173,'127.0.0.1');
