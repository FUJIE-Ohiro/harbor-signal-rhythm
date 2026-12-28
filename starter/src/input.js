export function bind(control) {
  const abort=new AbortController();
  const on=(target,name,f)=>target.addEventListener(name,f,{signal:abort.signal});
  const fire=(kind,side='',repeat=false)=>control.fire('action',kind,performance.now(),side,repeat);
  const sides={ArrowLeft:'L',ArrowRight:'R'};
  on(window,'keydown',e=>{
    if (e.altKey || e.metaKey || e.ctrlKey) return;
    if (sides[e.code]) {
      e.preventDefault();
      fire('down',sides[e.code],e.repeat);
    } else if (['Space','KeyR'].includes(e.code)) {
      e.preventDefault();
      if (!e.repeat) fire(e.code==='Space'?'toggle':'reset');
    }
  });
  on(window,'keyup',e=>{if (sides[e.code]) fire('up',sides[e.code])});
  on(document,'visibilitychange',()=>{if(document.hidden) fire('hide')});
  on(window,'blur',()=>fire('hide'));
  for (const id of ['go','pause','sound']) {
    on(document.getElementById(id),'click',()=>fire(id==='sound'?'mute':'toggle'));
  }
  return ()=>abort.abort();
}
