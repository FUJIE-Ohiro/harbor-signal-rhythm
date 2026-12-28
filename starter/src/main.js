import {Game,view} from './game.js';
import {createScene} from './scene.js';
import {bind} from './input.js';

const $=id=>document.getElementById(id);
const level=await (await fetch('/level.json')).json();
const game=new Game(level);
const {app,control,hud,render}=createScene($('world'));
const resize=()=>{ $('stage').style.transform='translate(-50%,-50%) scale('+Math.min(innerWidth/1440,innerHeight/900)+')' };
resize();
window.addEventListener('resize',resize);
$('ship').setAttribute('transform','translate(623 544)');
$('progress').textContent='0 / '+level.notes.length;
$('goal').textContent='场景预览 · 待实现玩法';
$('go').textContent='起始工程';
$('help').textContent='按 ← 或 → 检查输入接口。请实现计时、判定、声音及结算。';
for (const note of level.notes) {
  const el=document.createElement('span');
  el.textContent=note.side==='L'?'←':'→';
  $('marks').append(el);
}
control.on('action',(kind,wall,side,repeat)=>{
  $('next').textContent=kind+' '+side+' '+Math.floor(wall)+' ms';
  game.input(kind,wall,side,repeat);
});
hud.on('draw',v=>{
  $('score').textContent=String(v.score).padStart(4,'0');
  // TODO 将视图接至灯环、逐拍结果与结算面板。
});
const unbind=bind(control);
app.on('update',()=>{
  game.tick(performance.now());
  render(view(game));
});
app.on('destroy',()=>{
  unbind();
  window.removeEventListener('resize',resize);
  control.off('action');
  hud.off('draw');
  delete window.readSignal;
});
window.addEventListener('pagehide',()=>app.destroy(),{once:true});
window.readSignal=()=>structuredClone({state:view(game),inputs:game.log,results:game.results});
app.start();
