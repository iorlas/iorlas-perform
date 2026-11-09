import {objs,C} from './setdef.mjs';import fs from 'fs';
const zb={bg:0,mid:100,mid_front:300,fg:400};
const out={set:'setA_kitchen',version:'0.1.0',look:'Вырезка (flat cut paper)',canvas:[1280,720],
 layer_order:['bg','mid','cast','mid_front','fg'],
 layers:{bg:'wall, floor, window, light shapes, wall decor',mid:'behind cast: fridge, back counter, chairs, shelf, lamp',cast:'actors slots between mid and mid_front',mid_front:'in front of cast: island (hides rig counter slab), table + cloth + dishes',fg:'foreground framing, parallax 1.15'},
 floor_y:575,palette:C,
 light:{source:'window',window_bbox:[620,95,240,195],color:'#fdeab4',dir:'from upper-left-back to floor-right-front',time:process.env.NOON==='1'?'noon':'morning'},
 slots:{
  setA_slot_mama:{rig:'mama@1.0.0',pos:[403,285],scale:0.62,pose:'stir_hold',expr:'warm_default',prop:{on:'ladle',rot:190,at:[-2,0]},shoes:'slipper',between:['setA_kitchen_backcounter','setA_kitchen_island'],note:'pos = rig neck base. Island top edge y=417 must equal neck_y+132 to hide rig counter slab; legs hidden by island.'},
  setA_slot_vadik:{rig:'vadik@1.2.0',pos:[975,352],scale:0.62,pose:'stand_still',expr:'pretend',clip_y_max:640,between:['setA_kitchen_chair_vadik','setA_kitchen_table'],note:'no seated pose: stand_still lowered so hips sit at chair; legs hidden by floor-length cloth; clip y<=640'}},
 inset_anchor:{crop_viewBox:'205 160 440 330',note:'crop avoids the sign; Mama phone_ear, prop phone rot -10'},
 rig_gaps:['vadik has no sit pose; no pose facing the table (always front view); hands hang, cannot rest on table','vadik has no hands-on-cutlery or eating pose','vadik hold_receiver is a corded handset, not a mobile','mama stir_hold bakes in a counter slab + pot (needs island cover)','mama sit uses women chair, unused'],
 objects:objs.map((o,i)=>({id:o.id,layer:o.layer,z:zb[o.layer]+i,bbox:o.bbox,desc:o.desc,...(o.light?{light:o.light}:{}),...(o.parallax?{parallax:o.parallax}:{}),...(o.clip_note?{note:o.clip_note}:{}),svg:o.svg}))};
fs.writeFileSync('/Users/iorlas/Workspaces/ru-voice-clone/art/set_a/set_a.json',JSON.stringify(out,null,1));console.log(out.objects.length);
