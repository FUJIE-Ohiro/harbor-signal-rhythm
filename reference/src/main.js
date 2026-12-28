import {Game,view} from './game.js';
import {createScene} from './scene.js';
import {feedback} from './sound.js';
import {bind} from './input.js';

const $=id=>document.getElementById(id);
const level=await (await fetch('/level.json')).json();
const game=new Game(level);
const {app,control,hud,render}=createScene($('world'));
const audio=feedback();
const resize=()=>{ $('stage').style.transform='translate(-50%,-50%) scale('+Math.min(innerWidth/1440,innerHeight/900)+')' };
resize();
window.addEventListener('resize',resize);
const arrows={L:'←',R:'→'};
const cells=level.notes.map(n=>{
  const cell=document.createElement('span');
  cell.className='';
  cell.style.setProperty('--lane',n.side==='L'?'#65ffe3':'#ffb45f');
  $('marks').append(cell);
  return cell;
});
function set(id,value) {
  if ($(id).textContent!==value) $(id).textContent=value;
}
let prevPhase;
hud.on('draw',(v,ended)=>{
  const playing=v.phase==='play', paused=v.phase==='pause';
  const next=level.notes[v.done];
  set('score',String(v.score).padStart(4,'0'));
  set('combo',String(v.combo).padStart(2,'0'));
  set('progress',v.hits+' / '+v.total);
  set('goal','收到 '+v.need+' 拍即可进港');
  set('next',ended?'航程结束':next?'第 '+(v.done+1)+' 拍   '+arrows[next.side]+' '+(next.side==='L'?'左灯':'右灯'):'等待靠岸');
  $('ship').setAttribute('transform','translate('+(623+v.hits*8)+' 544)');
  for (const side of ['L','R']) {
    const {pulse,approach,held}=v.lamps[side];
    const lamp=$(side), ring=lamp.querySelector('em');
    lamp.classList.toggle('held',held);
    ring.style.display=approach===null?'none':'block';
    ring.style.transform='translate(-50%,-50%) scale('+(1+approach*1.36)+')';
    lamp.querySelector('i').style.opacity=.45+pulse*.55+(approach===null?0:.24);
  }
  cells.forEach((el,i)=>{
    const label=v.marks[i];
    const text=label || arrows[level.notes[i].side];
    const style=label || (i===v.done?'current':'');
    if (el.textContent!==text) el.textContent=text;
    if (el.className!==style) el.className=style;
  });
  const r=v.last;
  let message='';
  if(playing) {
    if (r && v.ms-r.ms<550) {
      const timing=r.why==='超时'?'超时':(r.why==='错侧'?'错侧 ':'')+(r.delta>0?'+':'')+r.delta+' ms';
      message=r.label+'<small>'+timing+'</small>';
    } else if (v.ms<level.notes[0].at) {
      message=Math.ceil((level.notes[0].at-v.ms)/level.beat)+'<small>准备  ←</small>';
    }
  }
  if ($('judge').innerHTML!==message) $('judge').innerHTML=message;
  if (prevPhase!==v.phase) {
    prevPhase=v.phase;
    $('panel').hidden=!(paused || ended);
    $('pause').disabled=!(playing || paused);
    $('go').disabled=false;
    const label=playing?'暂停':paused?'继续校拍':ended?'再来一局':'开始校拍';
    $('go').innerHTML=label+'<small>空格</small>';
    set('help',ended?'上方逐拍显示判定。按 R 或空格重新出航。':paused?'计时已停。按空格从刚才的信号继续。':
      '光圈与灯沿重合时，按下对应的 ← 或 → 键。每拍松开再按。');
    set('kicker',paused?'已暂停':ended?'本航次结算':'');
    set('headline',paused?'等待续航':v.phase==='win'?'顺利进港':ended?'信号不足 · 失航':'');
    $('detail').innerHTML=paused?'已判 '+v.done+' 拍　·　收到 '+v.hits+' 拍':ended?
      '收到 '+v.hits+' / '+v.total+'　·　得分 '+v.score+'<br>准 '+v.counts.准+'　近 '+v.counts.近+'　漏 '+v.counts.漏+'<br>最高连击 '+v.best:'';
  }
});
const draw=()=>render(view(game));
control.on('action',(kind,wall,side,repeat)=>{
  if (kind==='mute') {
    const silent=audio.toggle();
    $('sound').setAttribute('aria-pressed',String(silent));
    $('speaker').setAttribute('d',silent?'M21 12l8 8M29 12l-8 8':'M21 11q5 5 0 10M25 7q9 9 0 18');
    return;
  }
  if(kind!=='hide' && kind!=='up') audio.unlock();
  const action=game.input(kind,wall,side,repeat);
  if(kind==='down' && ['准','近','漏','空按'].includes(action)) audio.tap(side);
  draw();
});
const unbind=bind(control);
app.on('update',()=>{
  if(game.phase==='play') {
    game.tick(performance.now());
    draw();
  }
});
app.on('destroy',()=>{
  unbind();
  window.removeEventListener('resize',resize);
  control.off('action');
  hud.off('draw');
  audio.close();
  delete window.readSignal;
});
window.addEventListener('pagehide',e=>{if (!e.persisted) app.destroy()},{once:true});
// 只读验收快照。记录仅驻留内存，不上传。
window.readSignal=()=>structuredClone({state:view(game),inputs:game.log,results:game.results});
draw();
app.start();
