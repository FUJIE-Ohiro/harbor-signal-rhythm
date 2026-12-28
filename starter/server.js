import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname} from 'node:path';
const files = new Map([
  ['/','public/index.html'], ['/style.css','public/style.css'], ['/level.json','public/level.json'],
  ['/engine.js','node_modules/playcanvas/build/playcanvas.min.js'],
  ...['main','scene','game','harbor','input','sound'].map(n=>['/'+n+'.js','src/'+n+'.js'])
]);
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8','.json':'application/json'};
const server = http.createServer(async (req,res)=>{
  const name = files.get(req.url.split('?')[0]);
  if (!name) { res.writeHead(404).end(); return; }
  try {
    const bytes = await readFile(new URL(name,import.meta.url));
    res.writeHead(200,{'Content-Type':types[extname(name)],'Cache-Control':'no-store'});
    res.end(bytes);
  } catch {
    res.writeHead(500).end('Missing file. Run npm ci first.');
  }
});
server.listen(Number(process.env.PORT || 4173),'127.0.0.1',()=>{
  console.log('信号灯校拍  http://127.0.0.1:'+server.address().port+'/');
});
