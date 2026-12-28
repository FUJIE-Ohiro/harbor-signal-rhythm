import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {resolve,join,isAbsolute} from 'node:path';
import {writeFileSync,readFileSync,mkdirSync} from 'node:fs';
import {setTimeout as wait} from 'node:timers/promises';
import assert from 'node:assert/strict';
// 可选本机 Chrome 验收。只访问本工程临时回环服务，不附加用户浏览器。
import {mkdtempSync} from 'node:fs';
const mode=process.argv[2] || 'repeat';
assert.ok(['live','repeat'].includes(mode),'node test/browser.js live 或 repeat');
const exe=process.env.CHROME_BIN;
assert.ok(exe,'请把 CHROME_BIN 设置为本机 Chrome 可执行文件的完整路径');
assert.ok(isAbsolute(exe),'请使用绝对路径');
const dir=resolve('.');
mkdirSync('.qa',{recursive:true});
const output=mkdtempSync(resolve('.qa',mode+'-'));
const profile=join(output,'profile');
console.log('本机临时结果',output.slice(dir.length+1));
const server=spawn(process.execPath,['server.js'],{cwd:dir,env:{...process.env,PORT:'0'},windowsHide:true,stdio:['ignore','pipe','inherit']});
const [line]=await once(server.stdout,'data');
const address=line.toString().trim().split(' ').at(-1);
const chrome=spawn(exe,[
  '--headless=new','--no-first-run','--no-default-browser-check','--disable-background-networking','--disable-sync',
  '--disable-component-update','--disable-extensions','--disable-default-apps','--disable-breakpad',
  '--user-data-dir='+profile,'--remote-debugging-port=0','--use-angle=swiftshader','about:blank'
],{cwd:dir,stdio:['ignore','ignore','pipe'],windowsHide:true});
let diagnostic='';
chrome.on('error',err=>{console.error(err.message);server.kill()});
chrome.stderr.on('data',b=>diagnostic+=b);
let endpoint;
for(let i=0;i<120;i++) {
  try { endpoint=readFileSync(join(profile,'DevToolsActivePort'),'utf8').trim().split(/\r?\n/);break } catch {}
  if (chrome.exitCode!==null) break;
  await wait(100);
}
if(!endpoint) {server.kill();chrome.kill();throw Error('Chrome launch: '+chrome.exitCode+' '+diagnostic.slice(-800))}
await wait(1400);
const ws=new WebSocket('ws://127.0.0.1:'+endpoint.join(''));
const deadline=setTimeout(()=>{console.error('Open timeout');chrome.kill();server.kill();process.exit(1)},5000);
await new Promise((ok,bad)=>{ws.onopen=ok;ws.onerror=e=>{chrome.kill();server.kill();bad(Error(e.message))}});
clearTimeout(deadline);

let serial=0,calls=new Map(),errors=[];
ws.onmessage=evt=>{
    const data=JSON.parse(evt.data);
    if (data.id) {
      const [ok,bad]=calls.get(data.id);
      calls.delete(data.id);
      if (data.error) bad(Error(data.error.message));else ok(data.result);
    } else if (data.method==='Runtime.exceptionThrown' || (data.method==='Runtime.consoleAPICalled' && data.params.type==='error')) {
      errors.push(JSON.stringify(data.params));console.error(errors.at(-1));
    }
};
function send(method,params={},sessionId) {
  return new Promise((ok,bad)=>{
    const id=++serial;
    calls.set(id,[ok,bad]);
    ws.send(JSON.stringify({id,method,params,sessionId}));
  });
}
ws.onclose=()=>{for (const [,bad] of calls.values()) bad(Error('closed'))};
const timer=setTimeout(()=>{console.error('timeout',diagnostic.slice(-900));server.kill();chrome.kill();process.exit(1)},105000);
try {
  const {product}=await send('Browser.getVersion');console.log(product,mode,'WebGL2 / SwiftShader');
  const {targetId}=await send('Target.createTarget',{url:'about:blank'});
  const {sessionId}=await send('Target.attachToTarget',{targetId,flatten:true});
  const call=(m,p)=>send(m,p,sessionId);
  const evalPage=async expression=>{
    const data=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
    if(data.exceptionDetails) throw Error(data.exceptionDetails.exception?.description||data.exceptionDetails.text);
    return data.result.value;
  };
  const shot=async name=>{
    const {data}=await call('Page.captureScreenshot',{format:'png'});
    writeFileSync(join(output,name+'.png'),Buffer.from(data,'base64'));
    return data;
  };
  const key=async(code,down=true,autoRepeat=false)=>call('Input.dispatchKeyEvent',{
    type:down?'keyDown':'keyUp',code,key:code==='Space'?' ':code,
    windowsVirtualKeyCode:({Space:32,ArrowLeft:37,ArrowRight:39,KeyR:82})[code],autoRepeat});
  async function tap(code) {await key(code);await key(code,false)}
  await call('Emulation.setDeviceMetricsOverride',{width:1152,height:720,deviceScaleFactor:1,mobile:false});
  await call('Page.enable');await call('Runtime.enable');
  await call('Page.bringToFront');
  await call('Page.navigate',{url:address});
  for(let i=0;i<100&&!await evalPage('!!window.readSignal');i++) await wait(100);
  await wait(600);
  const state=()=>evalPage('readSignal().state');
  console.log('initial',(await state()).phase,await evalPage('pc.version'),await evalPage('document.visibilityState'));
  await shot('01-ready');
  const notes=JSON.parse(readFileSync(join(dir,'public/level.json'),'utf8')).notes;
  const code=s=>s==='L'?'ArrowLeft':'ArrowRight';
  if (mode==='live') {
    // 并联分析器，读取音量控制之后的实际输出，不改原连接。
    await evalPage(`(()=>{
      const connect=AudioNode.prototype.connect;
      AudioNode.prototype.connect=function(to,...rest){
        if(to instanceof AudioDestinationNode && this instanceof GainNode) {
          const a=this.context.createAnalyser();a.fftSize=32768;
          connect.call(this,a);window.probe=a;
        }
        return connect.call(this,to,...rest)
      }
    })()`);
    await tap('Space');
    const status=await state();
    assert.equal(status.phase,'play');
    const origin=await evalPage('readSignal().inputs[0].wall');
    async function at(t) {
      const delay=origin+t-await evalPage('performance.now()');
      if(delay>0) await wait(delay);
    }

    for(const [i,note] of notes.entries()) {
      await at(note.at-8);
      await tap(code(note.side));
      if (i<2) {
        await wait(245);
        const {pcm,rate,status}=await evalPage(`(()=>{
          const a=new Float32Array(probe.fftSize);probe.getFloatTimeDomainData(a);
          return {pcm:Array.from(a),rate:probe.context.sampleRate,status:probe.context.state}
        })()`);
        const peak=Math.max(...pcm.map(Math.abs));
        console.log('WebAudio',note.side,status,rate,'Hz peak',peak.toFixed(4));
        assert.equal(status,'running');assert.ok(peak>0.02);

      }
    }
    await at(17500);
    const v=await state();
    console.log('live',v.phase,v.hits,v.score,v.counts,'best',v.best);
    console.log('delta ms',await evalPage('readSignal().results.map(r=>r.delta).join(",")'));
    await shot('03-live');
    assert.equal(v.phase,'win');
    await tap('Space');
    const restart=await state();
    assert.deepEqual([restart.phase,restart.hits,restart.done,restart.score],['play',0,0,0]);
    console.log('live restart',restart.phase,restart.done,restart.score);
    await wait(520);
    const other=await send('Target.createTarget',{url:'about:blank'});
    await send('Target.activateTarget',other);
    await wait(520);
    const paused=await state();
    const hidden=await evalPage('document.visibilityState');
    await wait(1800);
    const later=await state();
    await call('Page.bringToFront');
    await wait(300);
    console.log('tab',hidden,'frozen',paused.ms,later.ms,'returned',(await state()).phase);
    assert.equal(hidden,'hidden');
    assert.equal(paused.phase,'pause');
    assert.deepEqual(later,paused);assert.deepEqual(await state(),paused);
    await shot('04-pause');
    await tap('Space');await wait(420);
    const resumed=await state();
    console.log('resume',resumed.ms,'elapsed',resumed.ms-paused.ms);
    assert.ok(resumed.ms>paused.ms && resumed.ms<paused.ms+1200);
    await wait(17800);
    const failed=await state();
    console.log('live no input',failed.phase,failed.hits,failed.counts);
    assert.equal(failed.phase,'lose');
    await shot('05-lose');
    await tap('KeyR');
    assert.equal((await state()).done,0);
    
  }
  if (mode==='repeat') {
    await evalPage('window.clock=1000; performance.now=()=>window.clock; true');
    const set=t=>evalPage('window.clock='+t);
    const replay=async (base,pass)=>{
      await set(base);
      await tap(pass===1?'Space':'KeyR');
      await wait(200);
      const init=await state();
      assert.equal(init.ms,0);
      const pics=[];
      async function snap(tag) {
        await wait(220);
        const v=await state();
        const data=await shot(tag+'-'+pass);
        const html=await evalPage('document.querySelector("main").innerHTML');
        pics.push({v,data,html});
      }
      await snap('06-reset');
      await set(base+1750);
      await snap('07-ring');
      const shifts=[-91,-90,-46,-45,0,45,46,90,91];
      for(const [i,n] of notes.entries()){
        if(i===4){
          await set(base+5110);
          await snap('09-double');
        }
        await set(base+n.at+(shifts[i]??0));
        await tap(code(n.side));
        if(i===1) await snap('08-near');
      }
      await set(base+17250);
      await snap('10-end');
      const {state:v,results}=await evalPage('readSignal()');
      console.log('T3',pass,v.phase,v.score,v.counts,'best',v.best);
      assert.deepEqual(v.marks.slice(0,9),['漏','近','近','准','准','准','近','近','漏']);
      assert.deepEqual([v.done,v.hits,v.score,v.phase],[24,22,2040,'win']);
      return {pics,results};
    };
    const a=await replay(2000,1),b=await replay(21000,2);
    assert.deepEqual(a.results,b.results);
    for(let i=0;i<a.pics.length;i++){
      const pic=a.pics[i], other=b.pics[i];
      console.log('T3 ms',pic.v.ms,'HTML',pic.html===other.html,'PNG',pic.data===other.data);
      assert.deepEqual(pic.v,other.v);
      assert.ok(pic.html===other.html,'DOM mismatch '+i);
      assert.ok(pic.data===other.data,'PNG mismatch '+i);
    }
  }
  assert.equal(errors.length,0);console.log('PASS exceptions=0');
} finally {
  clearTimeout(timer);server.kill();
  if(ws.readyState===1) await send('Browser.close').catch(()=>{});
}
