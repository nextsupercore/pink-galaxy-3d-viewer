import http from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';
const root=path.dirname(fileURLToPath(import.meta.url));
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.png':'image/png','.fbx':'application/octet-stream','.zip':'application/zip'};
const server=http.createServer(async(req,res)=>{
 try{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  const file=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
  const relative=path.relative(root,file);
  if(relative.startsWith('..')||path.isAbsolute(relative)||!['index.html','app.js','style.css'].includes(relative)&&!relative.startsWith('vendor'+path.sep)&&!relative.startsWith('assets'+path.sep)&&!relative.startsWith('downloads'+path.sep)){res.writeHead(403).end('Forbidden');return;}
  const info=await stat(file);if(!info.isFile())throw Error('Not a file');
  res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});
  res.end(await readFile(file));
 }catch{res.writeHead(404).end('Not found');}
});
let port=Number(process.env.PORT||8765);
server.on('error',error=>{if(error.code==='EADDRINUSE'&&port<8785){server.listen(++port,'127.0.0.1');}else{console.error(error);process.exitCode=1;}});
server.on('listening',()=>{const url='http://127.0.0.1:'+port;console.log('Pink Galaxy viewer: '+url);if(process.argv.includes('--open')){const child=spawn('rundll32.exe',['url.dll,FileProtocolHandler',url],{windowsHide:true,stdio:'ignore'});child.on('error',()=>console.log('Open this URL in your browser: '+url));}});
server.listen(port,'127.0.0.1');
