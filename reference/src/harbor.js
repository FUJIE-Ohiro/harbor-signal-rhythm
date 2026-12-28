// 固定种子。星位、灯窗、水波以及两岸轮廓在重开时保持一致。
export function paintHarbor(svg) {
  let seed=757;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const rect=(x,y,w,h,c,o=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" opacity="${o}"/>`;
  function coast(x0,x1,base,color) {
    let x=x0, out='';
    while(x<x1) {
      const h=8+random()*(35+Math.abs(x-720)*.11), w=15+random()*56;
      const y=base-h;
      out+=rect(x,y,w,h,color)+rect(x+w*.22,y-7,w*.42,7,color);
      if(random()<.23) out+=rect(x+7,y-39,6,40,color)+rect(x+7,y-39,6,3,'#fc8e68');
      for(let a=6;a<w-4;a+=10) for(let b=7;b<h-3;b+=10)
        if(random()>.69) out+=rect(x+a,y+b,4,3,'#ffd28d',.4+random()*.55);
      x+=w-1;
    }
    return out;
  }
  function crane(x,y,k) {
    return `<g transform="translate(${x} ${y}) scale(${k} ${Math.abs(k)})" stroke="#162b43" fill="none">
      <path stroke-width="8" d="M-26 0L0-98L28 0M-42-91H28L124-133M-12-96L0-145L19-97"/>
      <path stroke-width="2" d="M-45-95L0-145L124-133M106-124V-69l-4 6 6 3M-19-26L11-51L-9-66L10-87M-14-49L21-26"/>
      ${rect(-22,-109,34,20,'#182c44')}${rect(-5,-105,10,7,'#ffc178')}${rect(-2,-152,4,5,'#ff926d')}</g>`;
  }
  function tower(x,side,color) {
    return `<g transform="translate(${x} 360)">
      <path d="M-56 67L-88 314H88L56 67Z" fill="#e4d5ae"/>
      <path d="M-61 101L57 76L65 133L-69 163ZM-74 197L70 165L78 225L-82 261Z" fill="${color}"/>
      <path d="M-56 67L-88 314H-36L-26 67Z" fill="#132738" opacity=".54"/>
      <path d="M56 67L88 314H53L40 67Z" fill="#101e37" opacity=".32"/>
      <path d="M-57 72L-60 102L59 118L56 72Z" fill="#0e1b39" opacity=".7"/>
      <path d="M-9 203v-26a9 9 0 0 1 18 0v26Z" fill="#152340" stroke="#324061" stroke-width="5"/>
      ${rect(-4,178,8,18,'#ffc275')}
      <path d="M-79 62H79L60 86H-60Z" fill="#10223e"/>
      <path d="M-84 61H84M-83 36H83M-81 36v27M81 36v27M-66 36v27M66 36v27" fill="none" stroke="#0a172d" stroke-width="5"/>
      <path d="M0-125V-72M-18-105H18" fill="none" stroke="#101c32" stroke-width="4"/>
      <path d="M1-121l39 9-39 8Z" fill="${color}"/>
      <path d="M-70-44L-17-83H17L70-44Z" fill="#101d36"/>
      <path d="M-55-49L-15-79H13L38-49Z" fill="${color}"/>
      <path d="M-29-49L-9-79H3L-5-49Z" fill="#ffedb9" opacity=".52"/>
      ${rect(-70,-50,140,11,'#09182e')}${rect(-60,-40,120,100,'#17243c')}
      <circle r="57" fill="#0c1830" stroke="#4e6372" stroke-width="3"/>
      <circle r="47" fill="#122039" stroke="${side==='L'?'#70ffe6':'#ffb862'}" stroke-width="3"/>
    </g>`;
  }
  svg.innerHTML=`<defs>
    <linearGradient id="sky" x2="0" y2="1">
      <stop stop-color="#08152e"/><stop offset=".43" stop-color="#184269"/>
      <stop offset=".73" stop-color="#7176a2"/><stop offset="1" stop-color="#ffac84"/>
    </linearGradient>
    <radialGradient id="halo"><stop stop-color="#ffd888" stop-opacity=".5"/><stop offset="1" stop-color="#ffbc92" stop-opacity="0"/></radialGradient>
    <linearGradient id="sea" x2="0" y2="1"><stop stop-color="#35587b"/><stop offset=".2" stop-color="#163755"/><stop offset=".8" stop-color="#07162a"/></linearGradient>
    <linearGradient id="left"><stop stop-color="#63ffe0" stop-opacity=".03"/><stop offset="1" stop-color="#68ffe4" stop-opacity=".37"/></linearGradient>
    <linearGradient id="right"><stop stop-color="#ffc369" stop-opacity=".42"/><stop offset="1" stop-color="#ffbc62" stop-opacity=".03"/></linearGradient>
    <linearGradient id="shade" x2="0" y2="1"><stop stop-color="#071629" stop-opacity="0"/><stop offset="1" stop-color="#071629"/></linearGradient>
    </defs>
    ${rect(0,0,1440,550,'url(#sky)')}
    ${repeat(155,()=>`<circle cx="${random()*1440}" cy="${random()*344}" r="${.4+random()*1.3}" fill="#fff8d5" opacity="${.2+random()*.7}"/>`)}
    <circle cx="720" cy="249" r="253" fill="url(#halo)"/>
    <circle cx="720" cy="249" r="75" fill="#ffe4a1"/>
    <g fill="#d6ab9a" opacity=".55">
      <path d="M450 295h306l-48-7h-52l-24-7h-49l-22 8h-73Z"/>
      <path d="M671 316h301l-80-8h-32l-23-9h-64l-20 9h-33Z"/>
    </g>
    <g fill="none" stroke="#162b4a" stroke-width="4" stroke-linecap="round">
      <path d="M810 214q11-2 19 7q5-13 21-15M855 234q9-2 14 3q4-9 14-10M568 322q10-1 16 5q6-8 15-9"/>
    </g>
    <path d="M0 373L84 398 159 387 252 443 332 415 511 465 573 450 694 501 892 447 953 453 1080 385 1214 425 1325 366 1440 391V550H0Z" fill="#605d81"/>
    <path d="M0 455L211 414 410 490 480 463 640 516 828 510 945 469 1007 482 1253 421 1440 437V550H0Z" fill="#374466"/>
    ${coast(-3,552,538,'#283955')}${coast(888,1440,538,'#283955')}
    ${crane(85,534,1.28)}${crane(1353,538,-1.09)}${crane(1264,540,-.7)}
    ${coast(-4,227,546,'#12283e')}${coast(1190,1440,546,'#12283e')}
    ${rect(0,542,1440,290,'url(#sea)')}
    ${repeat(380,()=>rect(random()*1440,543+random()*220,4+random()*68,1+random()*3,'#94bad6',random()*.37))}
    ${repeat(90,()=>{const t=random();return rect(697+(random()-.5)*(90+270*t),544+t*165,5+random()*61,1+random()*4,'#ffd68c',.79-t*.73)})}
    <path d="M337 356L0 144V308L337 373Z" fill="url(#left)"/>
    <path d="M1103 356L1440 144V308L1103 373Z" fill="url(#right)"/>
    ${tower(337,'L','#238582')}${tower(1103,'R','#c9573d')}
    <g fill="#0a1930"><path d="M0 614l83 18 61-14 30 13 105-29 53 17 53-11 63 33 66 19 27 43H0Z"/>
    <path d="M1440 610l-152 27-84-25-43 5-37-23-74 31-49 2-94 68h533Z"/></g>
    <g id="ship" fill="#101f35">
      <path d="M-82 0H44L86-12L65 17H-60Z"/>
      ${rect(-50,-32,65,32,'#ead4ae')}${rect(-57,-36,79,6,'#1c2d41')}
      ${repeat(4,i=>rect(-44+i*14,-26,10,12,'#e39651'))}
      ${rect(-36,-56,12,20,'#14233c')}${rect(-36,-55,12,7,'#ef7951')}
      <path d="M2-36V-83M-15-65H19M2-71L47-2M-72-1L1-71" fill="none" stroke="#12233c" stroke-width="3"/>
      <path d="M1-81L-29-74L1-68Z" fill="#f37449"/>
      <path d="M-74 7H71" stroke="#dc6040" stroke-width="5"/>
      <circle cx="2" cy="-84" r="4" fill="#fff0ad"/>
      <path d="M-109 19H83M-89 25H11" stroke="#fbd385" stroke-width="3" opacity=".7"/>
    </g>
    ${rect(0,585,1440,115,'url(#shade)')}${rect(0,700,1440,200,'#071629')}`;
}
