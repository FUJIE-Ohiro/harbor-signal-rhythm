import {paintHarbor} from './harbor.js';

export function createScene(canvas) {
  paintHarbor(document.querySelector('#seaArt'));
  const app = new pc.Application(canvas, {
    graphicsDeviceOptions:{alpha:true, antialias:true, premultipliedAlpha:false}
  });
  function entity(name,parent=app.root) {
    const e=new pc.Entity(name);
    parent.addChild(e);
    return e;
  }
  const camera=entity('正交相机');
  camera.addComponent('camera',{projection:pc.PROJECTION_ORTHOGRAPHIC, orthoHeight:450,
    nearClip:1,farClip:2000,clearColor:new pc.Color(0,0,0,0)});
  camera.setPosition(0,0,900);
  const signal=entity('航标');
  const control=entity('交互');
  const hud=entity('计分表现');
  const end=entity('结算',hud);
  const lamps = {};
  for (const side of ['L','R']) {
    const e=entity(side,signal);
    const m=new pc.StandardMaterial();
    m.useLighting=false;
    m.diffuse.set(0,0,0);
    m.emissive.set(...(side==='L'?[.23,1,.83]:[1,.54,.14]));
    m.update();
    e.addComponent('render',{type:'cylinder',material:m});
    e.setPosition(side==='L'?-383:383,90,0);
    e.setEulerAngles(90,0,0);
    e.setLocalScale(82,5,82);
    lamps[side]={e,m};
  }
  function render(v) {
    end.enabled=['win','lose'].includes(v.phase);
    for (const side of ['L','R']) {
      const {e,m}=lamps[side], {pulse,approach}=v.lamps[side];
      const intensity=(approach===null ? .78 : 1.1+(1-approach)*.72)+pulse*2.2;
      if (m.emissiveIntensity!==intensity) {
        m.emissiveIntensity=intensity;
        m.update();
      }
      const width=82+pulse*10;
      e.setLocalScale(width,5,width);
    }
    hud.fire('draw',v,end.enabled);
  }
  return {app,control,hud,render};
}
