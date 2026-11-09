import json
from pathlib import Path
import shutil
import subprocess
import sys
import numpy as np
import pytest
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'scripts'))
import videolighting
import videodesign
import videoscene
from test_scene_geometry import scene_inputs


def test_shell_dimensions_slots_and_lighting_are_reusable_data():
    st=videolighting.shell({'shell':'corridor'},{'floor':620})
    assert st['m_px']==200 and set(st['slots'])=={'left','right','near'}
    objects=videoscene.solve_objects(st['objects'],{'H':500,'floor':620,'m_px':200})
    assert objects['door']['h']==400 and objects['console']['h']==150
    assert objects['candle']['bottom']==objects['console']['top']
    assert videolighting.compile_light('night',{'m_px':200},objects)['gains']['cast']==[.7,.7,.7]
    assert videolighting.compile_light({'state':'day','palette':'dusk'},{},objects)['gains']['cast']!=[1,1,1]
    with pytest.raises(ValueError,match='unknown light'):
        videolighting.compile_light('typo',{},objects)


def test_compiler_resolves_shell_slots_without_world_specific_character_ids():
    tl,layout,design=scene_inputs();design['sets']={'room':{'shell':'corridor','characters':{'kristina':{'slot':'left'},'friend':{'slot':'right'}}}}
    design['scenes']['Proto looks']['set']='room'
    shot=design['scenes']['Proto looks']['shots'][0];shot['light']={'state':'point_source','source':{'prop':'candle'}}
    sheet=videodesign.emit_sheet(tl,layout,design);out=sheet['scenes']['Proto looks']['shots'][0]
    assert out['cast'][0]['offset'][0]==420 and out['cast'][1]['offset'][0]==620
    assert out['light']['source']['radius']==300
    assert 'svg' in sheet['sets']['room']


@pytest.mark.skipif(not shutil.which('rsvg-convert'),reason='rsvg-convert unavailable')
def test_night_cast_luminance_is_thirty_percent_lower_in_rendered_linear_rgb(tmp_path):
    light=videolighting.compile_light('night',{},{});source="""import fs from 'node:fs';import vm from 'node:vm';
const light=LIGHT,core=fs.readFileSync('video/engine/src/core.js','utf8'),results=[];
for(const spec of [null,light]){
const window={HF:{RIGS:{probe:()=>'<rect x="20" y="20" width="40" height="40" fill="#a08060"/>'},RIG:{probe:{expr:{neutral:{}},poses:{stand:{head:{yaw:0}}}}}},__SHOTS:{actors:[{id:'test',rig:'probe@1',pose:'stand',expr:'neutral'}],tracks:[],duration:1,sets:{s:{svg:'<rect width="100" height="100" fill="#fff"/>'}},shots:[{t0:0,id:'a',set:'s',cast:['test'],camera:{viewBox:[0,0,100,100]},light:spec}]}};
vm.runInNewContext(core,{window});results.push('<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100">'+window.SpikeCore.frame(0)+'</svg>');}console.log(JSON.stringify(results));""".replace('LIGHT',json.dumps(light))
    svgs=json.loads(subprocess.check_output(['node','--input-type=module','-e',source],cwd=ROOT,text=True));values=[]
    for i,svg in enumerate(svgs):
        src=tmp_path/f'{i}.svg';img=tmp_path/f'{i}.png';src.write_text(svg)
        subprocess.run(['rsvg-convert','-o',str(img),str(src)],check=True)
        raw=subprocess.check_output(['ffmpeg','-v','error','-i',str(img),'-f','rawvideo','-pix_fmt','rgba','-'])
        rgb=np.frombuffer(raw,dtype=np.uint8).reshape(100,100,4)[40,40,:3]/255
        linear=np.where(rgb<=.04045,rgb/12.92,((rgb+.055)/1.055)**2.4)
        values.append(float(linear@np.array([.2126,.7152,.0722])))
    assert values[1]/values[0]==pytest.approx(.7,abs=.02)
