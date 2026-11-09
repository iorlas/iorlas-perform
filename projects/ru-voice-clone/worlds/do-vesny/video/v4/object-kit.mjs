// World-owned experiment. Metres and semantic contacts, not arbitrary decorative boxes.
export const palettes = {
  cold: {wall:'#a7b5b4',floor:'#65777b',wood:'#71877c',edge:'#405652',paper:'#ddd5c2',metal:'#8d9e97',shade:'#42535a'},
  warm: {wall:'#c0b493',floor:'#8b7b65',wood:'#8b9279',edge:'#555e51',paper:'#eee0bb',metal:'#aaa68d',shade:'#655b51'},
};
const rect=(x,y,w,h,c,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" ${extra}/>`;
export function object(type, options={}) {
  const p=palettes[options.palette||'cold'];
  const defaults={cupboard:[.7,2],table:[.9,.74],chair:[.44,.86],window:[.85,1.05],radiator:[.75,.46]};
  if(!defaults[type])throw Error('unknown object '+type);
  const [w,h]=[options.w_m??defaults[type][0],options.h_m??defaults[type][1]];
  if(!Number.isFinite(w)||!Number.isFinite(h)||w<=0||h<=0)throw Error('positive finite object dimensions required');
  let svg='',contacts={floor:[w/2,h]};
  if(type==='cupboard') {
    const a=Math.max(0,Math.min(1,options.open||0)),dw=w*(1-a*.84),left=w-dw;
    svg=rect(0,0,w,h,p.edge)+rect(.025,.025,w-.05,h-.025,'#b6a071');
    if(a>0)svg+=rect(.04,.04,w-.08,h-.04,'#b9aa82')+rect(.11,.16,w-.2,h-.16,'#d6c09a')+rect(.12,h-.19,w-.22,.19,'#a39876');
    svg+=rect(left+.015,.02,dw-.035,h-.03,p.wood);
    if(dw>.12)svg+=rect(left+.055,.08,dw-.11,.68,p.edge)+rect(left+.068,.096,dw-.136,.65,p.wood)+rect(left+.055,.82,dw-.11,h-.92,p.edge)+rect(left+.068,.837,dw-.136,h-.955,p.wood);
    const knob=[left+.08,h*.5];
    svg+=rect(knob[0]-.014,knob[1]-.055,.028,.11,p.metal,'rx=".009"');
    if(options.wear)svg+=`<path d="M${left+.028},${h-.06} l.055,-.015 -.025,.035 -.03,.006Z" fill="${p.paper}"/>`;
    contacts={...contacts,handle:knob,hinge:[w,h*.5],threshold:[w*.5,h]};
  } else if(type==='table') {
    svg=rect(.06,.045,.065,h-.045,p.edge)+rect(w-.125,.045,.065,h-.045,p.edge)+rect(.04,.10,w-.08,.12,p.wood)+rect(0,0,w,.065,p.paper)+rect(0,.048,w,.017,p.edge);
    if(options.wear)svg+=`<path d="M.07,.013 h.12 v.009 h-.12Z" fill="${p.wood}"/>`;
    contacts={...contacts,top:[w/2,0],under:[w/2,.24],leg_left:[.09,h]};
  } else if(type==='chair') {
    svg=rect(.04,0,.04,h,p.edge)+rect(w-.08,0,.04,h,p.edge)+rect(.04,.05,w-.08,.18,p.wood)+rect(.015,h-.46,w-.03,.045,p.paper)+rect(.06,h-.42,.045,.42,p.wood)+rect(w-.105,h-.42,.045,.42,p.wood);
    contacts={...contacts,seat:[w/2,h-.46],back:[w/2,.12]};
  } else if(type==='window') {
    svg=rect(0,0,w,h,p.edge)+rect(.025,.025,w-.05,h-.05,p.paper)+rect(.055,.055,w-.11,h-.11,'#758f9d')+`<path d="M.055,${h*.72} Q${w*.35},${h*.42} ${w-.055},${h*.66} V${h-.055} H.055Z" fill="#d4e0db"/>`+rect(w*.49,.035,.035,h-.07,p.paper)+rect(.035,h*.47,w-.07,.032,p.paper)+rect(-.025,h,w+.05,.05,p.paper);
    contacts={...contacts,sill:[w/2,h],glass:[w*.25,h*.35]};
  } else {
    svg=rect(.025,.025,w-.05,h-.05,p.edge);
    for(let x=.04;x<w-.04;x+=.095)svg+=rect(x,0,.075,h,p.metal,'rx=".022"');
    svg+=rect(-.025,.06,.05,.04,p.edge)+rect(w-.025,.06,.05,.04,p.edge);
    contacts={...contacts,valve:[w+.025,.08],touch:[w*.6,h*.3]};
  }
  return {type,palette:options.palette||'cold',size_m:[w,h],...(type==='cupboard'?{depth_m:.45}:{}),anchors_m:contacts,svg:`<g data-object="${type}">${svg}</g>`};
}
export function place(item,x,y,ppm=240) {
  return `<g transform="translate(${x} ${y}) scale(${ppm})">${item.svg}</g>`;
}
export function paperSurface(svg,id='paper',strength=.055) {
  return `<defs><filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".62" numOctaves="2" seed="11" result="fibre"/><feColorMatrix in="fibre" type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope="${strength}"/></feComponentTransfer><feBlend in="SourceGraphic" mode="multiply"/></filter></defs><g filter="url(#${id})">${svg}</g>`;
}
export function room({open=0,warm=false,texture=true,wear=true}={}) {
  const pal=warm?'warm':'cold',p=palettes[pal];
  let svg=rect(-600,-600,1800,2400,p.wall)+rect(-600,805,1800,900,p.floor)+rect(-600,789,1800,16,p.edge);
  svg+=`<path d="M0,140 H540 M12,140 V789 M528,140 V789" fill="none" stroke="${p.paper}" stroke-width="2" opacity=".3"/>`;
  svg+=place(object('window',{palette:pal}),33,320)+place(object('radiator',{palette:pal}),45,590);
  svg+=place(object('cupboard',{palette:pal,wear,open}),350,340);
  // Legs meet the same support plane as the person. Table remains out of the walking lane.
  svg+=place(object('table',{palette:pal,w_m:.7,wear}),18,642.4);
  svg+=`<path d="M0,820 H540 M0,875 H540 M80,805 L25,960 M300,805 L325,960 M470,805 L535,960" fill="none" stroke="${p.edge}" stroke-width="1" opacity=".25"/>`;
  svg+=`<path d="M37,560 l15,-38 8,22 12,-34 9,50 M194,563 l-10,-34 -9,17 -9,-19 -12,36" fill="#d8e4df"/>`;
  return texture?paperSurface(svg):svg;
}
