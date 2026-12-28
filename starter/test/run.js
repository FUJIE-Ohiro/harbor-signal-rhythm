import {readFileSync} from 'node:fs';
import {isDeepStrictEqual} from 'node:util';
import {Game, grade, view} from '../src/game.js';
import * as pc from 'playcanvas';
const load = p => JSON.parse(readFileSync(new URL(p, import.meta.url),'utf8'));
const level = load('../public/level.json');
const cases = load('./cases.json');
let checks = 0;
function check(step, actual, expected) {
  if (!isDeepStrictEqual(actual, expected)) {
    console.error('FAIL ' + step + '\n预期 ' + JSON.stringify(expected) + '\n实际 ' + JSON.stringify(actual));
    process.exit(1);
  }
  checks++;
}
check('E 引擎版本',pc.version,'2.8.0');
check('E 关卡',[level.notes.length,level.need,level.duration],[24,18,17250]);
console.log('E', process.version, 'PlayCanvas',pc.version, '24 拍');
const fresh = () => {const g=new Game(level);g.input('toggle',0);return g};
function press(g, t, side) {
  g.input('down', t, side);
  g.input('up', t+10, side);
}
for (const [d,label,points] of cases) {
  const id = 'T1 Δ=' + d;
  let value;
  try { value=grade(d) } catch(error) { value='异常 '+error.message }
  check(id + ' grade',value,label);
  for (const [i,side] of [[0,'L'],[1,'R']]) {
    const g = fresh();
    press(g,level.notes[i].at+d,side);
    g.tick(level.notes[i].at+200);
    check(id+' '+side,[g.results[i]?.label,g.score,g.results.length],[label,points,i+1]);
    check(id+' 原因',g.results[i].why,d===91?'超时':'同侧');
  }
  console.log(id,'L/R',label,points);
}
const light=fresh();
light.tick(5110);
const both=view(light).lamps;
check('T2 5110 双环并存及先后',both.R.approach!==null && both.L.approach!==null &&
  both.R.approach<both.L.approach,true);
light.tick(5250);
check('T2 正点重合',view(light).lamps.R.approach,0);
const h=fresh();
h.input('down',2250,'L');
press(h,3000,'R');
h.input('down',3750,'L',true);
h.input('down',3751,'L');
h.tick(3841);
check('T1 保持与漏判',[h.score,h.combo,h.best,h.results.length,h.results[2].why],[200,0,2,3,'超时']);
h.input('up',3900,'L');
press(h,4500,'L');
check('T1 松开再按',h.score,300);
const w=fresh();
press(w,2069,'R');
check('T1 -181 杂键',w.results.length,0);
press(w,2250,'R');
press(w,2261,'L');
check('T1 错键不补',[w.results.length,w.results[0].why,w.hits],[1,'错侧',0]);
const e=fresh();
press(e,2070,'L');
check('T1 -180 消耗',e.results[0].label,'漏');
console.log('T1 长按、重复、漏按、错侧、杂键 OK');
function play(g,n,d=0,start=0) {
  for (const note of level.notes.slice(0,n)) press(g,start+note.at+d,note.side);
  g.tick(start+level.duration);
  return view(g);
}
for (const [n,d,phase,score] of [[24,0,'win',2400],[18,90,'win',1080],[17,0,'lose',1700],[0,0,'lose',0]]) {
  const g=fresh(),v=play(g,n,d);
  check('T2 '+n,[v.phase,v.score,v.hits,v.best,v.counts.漏,v.done],[phase,score,n,n,24-n,24]);
  press(g,18000,'L');
  check('T2 结算冻结',view(g),v);
  console.log('T2',n,phase,score,'漏',v.counts.漏);
}
const p=fresh();
p.input('down',1000,'L');
p.input('hide',2000.75);
const frozen=view(p);
p.input('hide',4000);
p.input('down',6000,'R');
p.tick(12000);
check('T2 后台冻结',view(p),frozen);
p.input('toggle',12000.75);
p.input('down',12250,'L');
check('T2 偏移与按住清理',[p.ms,p.score,p.results[0].delta],[2250,100,0]);
check('T2 脉冲分侧',[view(p).lamps.L.pulse,view(p).lamps.R.pulse],[1,0]);
console.log('T2 失焦冻结、恢复小数偏移、分侧脉冲 OK');
const g=fresh(),start=view(g);
const final=play(g,18,46),results=structuredClone(g.results);
g.input('toggle',20000);
check('T3 重开快照',view(g),start);
check('T3 输入清空',[g.log.length,g.held.size],[1,0]);
check('T3 可见状态',play(g,18,46,20000),final);
check('T3 判定序列',g.results,results);
g.input('reset',40000);
g.input('down',42250,'L');
g.input('reset',42251);
check('T3 中途 R',view(g),start);
console.log('T3 重开、相同输入、表现快照与判定序列 OK');
console.log('PASS',checks,'assertions');
