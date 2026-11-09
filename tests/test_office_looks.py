"""Original Palych/Stas drawings on proto; original Zinaida object through the engine."""
import json
import shutil
import subprocess
from pathlib import Path

import pytest

ROOT=Path(__file__).resolve().parent.parent
RIG=ROOT/'video/rigs/proto/0.1.0'


@pytest.mark.skipif(shutil.which('rsvg-convert') is None, reason='rsvg-convert not installed')
def test_office_art_matches_frozen_human_heads_and_object_frames(tmp_path):
    subprocess.run(['node',str(RIG/'golden/harness/office_qa.mjs'),str(tmp_path)],check=True)
    pairs=list(tmp_path.glob('*_actual.svg'))
    assert len(pairs)==162  # 108 human head cases and 54 object state/view/time cases
    for actual in pairs:
        expected=actual.with_name(actual.name.replace('_actual','_expected'))
        pngs=[]
        for svg in (actual,expected):
            png=svg.with_suffix('.png')
            subprocess.run(['rsvg-convert',str(svg),'-o',str(png)],check=True)
            pngs.append(png)
        assert pngs[0].read_bytes()==pngs[1].read_bytes(),actual.name


def test_office_looks_supply_their_original_expressions_poses_and_props():
    out=subprocess.run(['node','-e',"""
import('%s/golden/harness/load.mjs').then(({loadProto})=>{
 const H=loadProto('%s');
 for(const look of ['palych','stas']){
  const ch={look},l=H.LOOKS[look],ids=[];
  for(const pose of Object.keys(l.poses))for(const expr of Object.keys(l.expr))for(const mouth of [0,.6,1]){
    const st={uid:look,pose,expr,mouth,t:1.3,prop:{on:true,hand:'R'}},a=H.RIGS.proto(st,ch);
    if(a!==H.RIGS.proto(st,ch)||/NaN|undefined|Infinity/.test(a))throw Error('invalid '+look+' '+pose+' '+expr);
    const local=[...a.matchAll(/\\bid="([^"]+)"/g)].map(m=>m[1]);
    if(new Set(local).size!==local.length)throw Error('duplicate IDs');
    for(const m of a.matchAll(/url\\(#([^)]+)\\)/g))if(!local.includes(m[1]))throw Error('missing '+m[1]);
    if(pose==='stand'&&expr==='neutral'&&mouth===0)ids.push(...local);
  }
  const st={uid:look,pose:'hold_prop',expr:'neutral',t:0};
  if(H.RIGS.proto(st,ch)===H.RIGS.proto({...st,prop:{on:true}},ch))throw Error('prop not forwarded');
  const G=H.PROTO.geometry(ch,H.PROTO.resolvePose(ch,'stand'));
  for(const n of ['L','R'])if(Math.abs(G.A['wr_'+n][0]-G.A['sh_'+n][0])>2)throw Error('relaxed wrist held out');
  const M=H.PROTO.measure(ch,'stand');if(M.dim.floor<=M.dim.hipY)throw Error('bad placement');
 }
 console.log('ok');
});
"""%(RIG,RIG)],capture_output=True,text=True,check=True)
    assert out.stdout.strip()=='ok'


def test_scene_design_keeps_zinaida_on_the_state_channel():
    import importlib.util
    spec=importlib.util.spec_from_file_location('office_demo', ROOT/'video/engine/demo/build_office.py')
    demo=importlib.util.module_from_spec(spec);spec.loader.exec_module(demo)
    timeline,layout,design=demo.inputs()
    sheet=demo.videodesign.emit_sheet(timeline,layout,design)
    scene=sheet['scenes']['Office looks']
    assert {a['id']:a['rig'] for a in scene['actors']}=={'palych':'proto@0.1.0','stas':'proto@0.1.0','zinaida':'zinaida@1.0.0'}
    states=[c for c in scene['cues'] if c['actor']=='zinaida']
    assert all(c['channel']=='state' for c in states)
    assert {'idle','working','error','love'} <= {c['value'] for c in states}
    error=next(c for c in states if c['value']=='error')
    assert error['screen_text']=='ОШИБКА' and error['led']=='blink_red' and error['cable']==1.1
