// Local development server for LINNY RUK TIM.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { createStore } = require('./storage.cjs');
const { buildPublic } = require('./public-export.cjs');
let store;
const files = new Set(['index.html','admin.html','admin.js','app.js','style.css','lin-profile.gif','lin-home.png','chibi-sheet.png','lin-payment-qr.png','personal-sticker.gif','linny-music.mp3']);
const mime = {html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',gif:'image/gif',png:'image/png',mp3:'audio/mpeg'};
function json(res, value, code=200) {
 res.writeHead(code, {'Content-Type':'application/json; charset=utf-8'});
 res.end(JSON.stringify(value));
}
async function body(req) {
 let chunks=[], size=0;
 for await (const chunk of req) {
  size+=chunk.length;
  if(size>30*1024*1024)throw Error('Too large');
  chunks.push(chunk);
 }
 return Buffer.concat(chunks).toString('utf8');
}
const server=http.createServer(async(req,res)=>{
 try {
  const url=new URL(req.url,'http://localhost');
  if(url.pathname==='/public-export' && req.method==='GET'){
   const html=buildPublic(await store.getContent());
   res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Disposition':'attachment; filename="index.html"'});
   return res.end(html);
  }
  if(url.pathname==='/content' && req.method==='GET'){ 
   const payload=JSON.stringify(await store.getContent());
   const tag='"'+createHash('sha256').update(payload).digest('hex')+'"';
   if(req.headers['if-none-match']===tag){res.writeHead(304,{'ETag':tag});return res.end()}
   res.writeHead(200,{'Content-Type':'application/json; charset=utf-8','ETag':tag,'Cache-Control':'no-cache'});
   return res.end(payload);
  }
  if(url.pathname==='/content' && req.method==='POST'){
   const value=JSON.parse(await body(req));
   if(!value || Array.isArray(value) || typeof value!=='object')return json(res,{error:'Invalid content'},400);
   await store.saveContent(value);
   return json(res,{ok:true});
  }
  if(url.pathname==='/hearts' && (req.method==='GET'||req.method==='POST')){
   const total=req.method==='POST'?await store.addHeart():await store.getHearts();
   return json(res,{total});
  }
  const file=url.pathname==='/'?'index.html':url.pathname.slice(1);
  if(req.method==='GET' && files.has(file)){
   res.writeHead(200,{'Content-Type':mime[file.split('.').pop()]||'application/octet-stream'});
   return fs.createReadStream(path.join(__dirname,file)).pipe(res);
  }
  json(res,{error:'Not found'},404);
 }catch(error){
  if(!res.headersSent)json(res,{error:'Request failed'},400);else res.end();
 }
});
createStore().then(s=>{
 store=s;
 const port = Number(process.env.PORT || 8000);
  server.listen(port,'0.0.0.0',()=>console.log('LINNY RUK TIM is running on port '+port));
}).catch(()=>{console.error('Unable to connect to application storage');process.exitCode=1});
