// 两个独立的短促按键声。无背景曲、音频文件或采样。
export function feedback() {
  let ctx, master;
  let muted=false;
  function unlock() {
    if (muted || !window.AudioContext) return;
    if (!ctx) {
      ctx=new AudioContext();
      master=ctx.createGain();
      master.connect(ctx.destination);
    }
    if (ctx.state==='suspended') ctx.resume().catch(()=>{});
  }
  function tap(side) {
    if (muted || !ctx) return;
    const osc=ctx.createOscillator(), env=ctx.createGain(), pan=ctx.createStereoPanner();
    const t=ctx.currentTime, left=side==='L';
    osc.type='sine';
    osc.frequency.setValueAtTime(left?660:990,t);
    osc.frequency.exponentialRampToValueAtTime(left?320:480,t+.085);
    env.gain.setValueAtTime(0,t);
    env.gain.linearRampToValueAtTime(.22,t+.004);
    env.gain.exponentialRampToValueAtTime(.0001,t+.14);
    pan.pan.value=left?-.46:.46;
    osc.connect(env).connect(pan).connect(master);
    osc.start(t);
    osc.stop(t+.15);
  }
  return {tap,unlock,toggle(){
    muted=!muted;
    unlock();
    if(master) master.gain.value=muted?0:1;
    return muted;
  },close:()=>ctx?.close()};
}
